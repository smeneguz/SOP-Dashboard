package compute

import (
	"errors"
	"time"

	"github.com/silviomeneguzzo/dashboard/internal/config"
)

type Scope string // "absolute" | "per_head"

type PeriodResult struct {
	PeriodStart    time.Time `json:"period_start"`
	CO2Kg          float64   `json:"co2_kg"`
	NH3Kg          float64   `json:"nh3_kg"` // TODO: real NH3 requires extra params; currently 0
	SavedTotalKg   float64   `json:"saved_total_kg"`
	EntericSavedKg float64   `json:"enteric_saved_kg"`
	ManureSavedKg  float64   `json:"manure_saved_kg"`
	FieldsSavedKg  float64   `json:"fields_saved_kg"`
}

type KPI struct {
	ReductionPct float64      `json:"reduction_pct"`
	SavedYTDKg   float64      `json:"saved_ytd_kg"`
	LastPeriod   PeriodResult `json:"last_period"`
}

type Summary struct {
	KPI           KPI            `json:"kpi"`
	Series        []PeriodResult `json:"series"`
	AdoptionMonth time.Time      `json:"adoption_month"`
}

type Engine interface {
	Summary(from, to time.Time, scope Scope, cfg config.FarmConfig) (Summary, error)
}

type engine struct{}

func NewEngine() Engine { return &engine{} }

// ---- helpers

func parseAdoptionMonth(s string) (time.Time, error) {
	// Expect "YYYY-MM", normalize to first day UTC midnight
	if s == "" {
		return time.Time{}, errors.New("adoption_month empty")
	}
	t, err := time.Parse("2006-01", s)
	if err != nil {
		return time.Time{}, err
	}
	return time.Date(t.Year(), t.Month(), 1, 0, 0, 0, 0, time.UTC), nil
}

func seasonalFactor(t time.Time, sea config.Seasonality) float64 {
	var v float64
	switch t.Month() {
	case time.December, time.January, time.February:
		v = sea.Winter
	case time.March, time.April, time.May:
		v = sea.Spring
	case time.June, time.July, time.August:
		v = sea.Summer
	// September, October, November
	default:
		v = sea.Autumn
	}
	if v <= 0 { // safety fallback if not set in config
		return 1.0
	}
	return v
}

func tickStep(cfg config.FarmConfig) time.Duration {
	if cfg.Tick.Mode == "days" {
		return 24 * time.Hour
	}
	// default minutes
	if cfg.Tick.Every <= 0 {
		return 15 * time.Minute
	}
	return time.Duration(cfg.Tick.Every) * time.Minute
}

func clampNonNeg(x float64) float64 {
	if x < 0 {
		return 0
	}
	return x
}

// ---- main engine

func (e *engine) Summary(from, to time.Time, scope Scope, cfg config.FarmConfig) (Summary, error) {
	if to.Before(from) {
		return Summary{}, errors.New("to < from")
	}
	adopt, err := parseAdoptionMonth(cfg.AdoptionMonth)
	if err != nil {
		return Summary{}, err
	}
	step := tickStep(cfg)

	// Build time series
	series := make([]PeriodResult, 0, 32)
	for t := from; !t.After(to); t = t.Add(step) {
		sf := seasonalFactor(t, cfg.ModelParams.Seasonality)

		// ---- Baselines per category (CO2e/day or per tick)
		entericBase := float64(cfg.Inputs.LactatingCows) *
			cfg.ModelParams.BaselineEntericPerCowPerDay * sf

		manureBase := float64(cfg.Inputs.AnimalsProducingManure) *
			cfg.ModelParams.BaselineManurePerHeadPerDay * sf

		fieldsBase := cfg.Inputs.HectaresChemFertilized *
			cfg.ModelParams.BaselineFieldsPerHectPerDay * sf

		// scale for minute ticks (if any): baseline defined per DAY
		dayScale := 1.0
		if step < 24*time.Hour {
			dayScale = float64(step) / float64(24*time.Hour)
		}
		entericBase *= dayScale
		manureBase *= dayScale
		fieldsBase *= dayScale

		// ---- Reductions due to SOP
		entericSaved := float64(cfg.Inputs.HeadsWithSOPStarCow) *
			cfg.ModelParams.BaselineEntericPerCowPerDay * sf *
			cfg.ModelParams.SOPEntericReductionPerHead * dayScale

		manureSaved := 0.0
		if cfg.Inputs.SlurryTreatmentSOP {
			manureSaved = manureBase * cfg.ModelParams.SOPManureReduction
		}

		fieldsSaved := cfg.Inputs.HectaresReducedChemWithSOP *
			cfg.ModelParams.BaselineFieldsPerHectPerDay * sf *
			cfg.ModelParams.SOPFieldsReductionPerHect * dayScale

		// ---- Current emissions after SOP
		entericNow := clampNonNeg(entericBase - entericSaved)
		manureNow := clampNonNeg(manureBase - manureSaved)
		fieldsNow := clampNonNeg(fieldsBase - fieldsSaved)

		biogas := 0.0
		if cfg.Inputs.Biogas {
			// can be 0 or negative (credit). Scale for tick length.
			biogas = cfg.ModelParams.BiogasOffsetPerDay * dayScale
		}

		totalNow := clampNonNeg(entericNow + manureNow + fieldsNow + biogas)
		savedTotal := clampNonNeg(entericSaved + manureSaved + fieldsSaved)

		pr := PeriodResult{
			PeriodStart:    t,
			CO2Kg:          totalNow,
			NH3Kg:          0, // TODO: requires explicit NH3 model/params; keep 0 for now
			SavedTotalKg:   savedTotal,
			EntericSavedKg: entericSaved,
			ManureSavedKg:  manureSaved,
			FieldsSavedKg:  fieldsSaved,
		}

		// per_head normalization (UI convenience)
		if scope == "per_head" && cfg.HeadsCount > 0 {
			div := float64(cfg.HeadsCount)
			pr.CO2Kg /= div
			// NH3Kg stays 0 unless modeled
			pr.SavedTotalKg /= div
			pr.EntericSavedKg /= div
			pr.ManureSavedKg /= div
			pr.FieldsSavedKg /= div
		}

		series = append(series, pr)
	}

	// ---- KPI computation

	// Baseline mean over window before adoption (same tick granularity)
	baseFrom := adopt.AddDate(0, -cfg.Baseline.WindowMonths, 0)
	baseTo := adopt.Add(-time.Nanosecond)

	var baseSum float64
	var baseN int
	for t := baseFrom; !t.After(baseTo); t = t.Add(step) {
		sf := seasonalFactor(t, cfg.ModelParams.Seasonality)
		entericBase := float64(cfg.Inputs.LactatingCows) * cfg.ModelParams.BaselineEntericPerCowPerDay * sf
		manureBase := float64(cfg.Inputs.AnimalsProducingManure) * cfg.ModelParams.BaselineManurePerHeadPerDay * sf
		fieldsBase := cfg.Inputs.HectaresChemFertilized * cfg.ModelParams.BaselineFieldsPerHectPerDay * sf
		dayScale := 1.0
		if step < 24*time.Hour {
			dayScale = float64(step) / float64(24*time.Hour)
		}
		baseSum += (entericBase + manureBase + fieldsBase) * dayScale
		baseN++
	}
	baseMean := 0.0
	if baseN > 0 {
		baseMean = baseSum / float64(baseN)
	}

	// After mean: same count of periods after adoption (or as many as available in series)
	afterN := baseN
	if afterN == 0 {
		afterN = len(series) // fallback
	}
	var afterSum float64
	var cnt int
	for i := range series {
		if !series[i].PeriodStart.Before(adopt) {
			afterSum += series[i].CO2Kg
			cnt++
			if cnt == afterN {
				break
			}
		}
	}
	afterMean := 0.0
	if cnt > 0 {
		afterMean = afterSum / float64(cnt)
	}

	reductionPct := 0.0
	if baseMean > 0 {
		reductionPct = 100 * (1 - (afterMean / baseMean))
	}

	// Saved YTD (sum of savedTotal in current year)
	now := time.Now().UTC()
	ytd := 0.0
	for _, pr := range series {
		if pr.PeriodStart.Year() == now.Year() {
			ytd += pr.SavedTotalKg
		}
	}

	kpi := KPI{
		ReductionPct: reductionPct,
		SavedYTDKg:   ytd,
		LastPeriod:   series[len(series)-1],
	}

	return Summary{
		KPI:           kpi,
		Series:        series,
		AdoptionMonth: adopt,
	}, nil
}

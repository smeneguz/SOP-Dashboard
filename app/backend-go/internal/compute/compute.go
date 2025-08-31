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
	NH3Kg          float64   `json:"nh3_kg"` // TODO: implementare modello NH3 se necessario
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

// ===== helpers comuni =====

func startOfDayUTC(t time.Time) time.Time {
	return time.Date(t.Year(), t.Month(), t.Day(), 0, 0, 0, 0, time.UTC)
}

func startOfMonthUTC(t time.Time) time.Time {
	return time.Date(t.Year(), t.Month(), 1, 0, 0, 0, 0, time.UTC)
}

func parseAdoptionMonth(s string) (time.Time, error) {
	if s == "" {
		return time.Time{}, errors.New("adoption_month empty")
	}
	t, err := time.Parse("2006-01", s) // UTC
	if err != nil {
		return time.Time{}, err
	}
	return startOfMonthUTC(t), nil
}

func seasonalFactor(t time.Time, sea config.Seasonality) float64 {
	switch t.Month() {
	case time.December, time.January, time.February:
		if sea.Winter > 0 {
			return sea.Winter
		}
	case time.March, time.April, time.May:
		if sea.Spring > 0 {
			return sea.Spring
		}
	case time.June, time.July, time.August:
		if sea.Summer > 0 {
			return sea.Summer
		}
	default: // Sep, Oct, Nov
		if sea.Autumn > 0 {
			return sea.Autumn
		}
	}
	return 1.0
}

func tickStep(cfg config.FarmConfig) time.Duration {
	if cfg.Tick.Mode == "days" {
		return 24 * time.Hour
	}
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

// baseline "al giorno" (senza SOP)
func baselineDailyCO2(d time.Time, cfg config.FarmConfig) float64 {
	sf := seasonalFactor(d, cfg.ModelParams.Seasonality)
	enteric := float64(cfg.Inputs.LactatingCows) * cfg.ModelParams.BaselineEntericPerCowPerDay * sf
	manure := float64(cfg.Inputs.AnimalsProducingManure) * cfg.ModelParams.BaselineManurePerHeadPerDay * sf
	fields := cfg.Inputs.HectaresChemFertilized * cfg.ModelParams.BaselineFieldsPerHectPerDay * sf
	return enteric + manure + fields
}

// after "al giorno" (con SOP)
func afterDailyCO2(d time.Time, cfg config.FarmConfig) float64 {
	sf := seasonalFactor(d, cfg.ModelParams.Seasonality)

	entericBase := float64(cfg.Inputs.LactatingCows) * cfg.ModelParams.BaselineEntericPerCowPerDay * sf
	manureBase := float64(cfg.Inputs.AnimalsProducingManure) * cfg.ModelParams.BaselineManurePerHeadPerDay * sf
	fieldsBase := cfg.Inputs.HectaresChemFertilized * cfg.ModelParams.BaselineFieldsPerHectPerDay * sf

	entericSaved := float64(cfg.Inputs.HeadsWithSOPStarCow) *
		cfg.ModelParams.BaselineEntericPerCowPerDay * sf *
		cfg.ModelParams.SOPEntericReductionPerHead

	manureSaved := 0.0
	if cfg.Inputs.SlurryTreatmentSOP {
		manureSaved = manureBase * cfg.ModelParams.SOPManureReduction
	}

	fieldsSaved := cfg.Inputs.HectaresReducedChemWithSOP *
		cfg.ModelParams.BaselineFieldsPerHectPerDay * sf *
		cfg.ModelParams.SOPFieldsReductionPerHect

	biogas := 0.0
	if cfg.Inputs.Biogas {
		biogas = cfg.ModelParams.BiogasOffsetPerDay // può essere 0 o negativo
	}

	totalNow := (entericBase - entericSaved) + (manureBase - manureSaved) + (fieldsBase - fieldsSaved) + biogas
	if totalNow < 0 {
		totalNow = 0
	}
	return totalNow
}

// ===== motore =====

func (e *engine) Summary(from, to time.Time, scope Scope, cfg config.FarmConfig) (Summary, error) {
	if to.Before(from) {
		return Summary{}, errors.New("to < from")
	}
	adopt, err := parseAdoptionMonth(cfg.AdoptionMonth)
	if err != nil {
		return Summary{}, err
	}

	// normalizza gli estremi per il rendering della serie
	step := tickStep(cfg)
	from = startOfDayUTC(from)
	to = startOfDayUTC(to)

	series := make([]PeriodResult, 0, 64)
	for t := from; !t.After(to); t = t.Add(step) {
		sf := seasonalFactor(t, cfg.ModelParams.Seasonality)

		// baseline per giorno poi scalata per step
		entericBase := float64(cfg.Inputs.LactatingCows) * cfg.ModelParams.BaselineEntericPerCowPerDay * sf
		manureBase := float64(cfg.Inputs.AnimalsProducingManure) * cfg.ModelParams.BaselineManurePerHeadPerDay * sf
		fieldsBase := cfg.Inputs.HectaresChemFertilized * cfg.ModelParams.BaselineFieldsPerHectPerDay * sf

		// scaling per tick sotto il giorno
		dayScale := 1.0
		if step < 24*time.Hour {
			dayScale = float64(step) / float64(24*time.Hour)
		}
		entericBase *= dayScale
		manureBase *= dayScale
		fieldsBase *= dayScale

		// riduzioni SOP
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

		biogas := 0.0
		if cfg.Inputs.Biogas {
			biogas = cfg.ModelParams.BiogasOffsetPerDay * dayScale
		}

		totalNow := clampNonNeg((entericBase - entericSaved) + (manureBase - manureSaved) + (fieldsBase - fieldsSaved) + biogas)
		savedTotal := clampNonNeg(entericSaved + manureSaved + fieldsSaved)

		pr := PeriodResult{
			PeriodStart:    t,
			CO2Kg:          totalNow,
			NH3Kg:          0,
			SavedTotalKg:   savedTotal,
			EntericSavedKg: entericSaved,
			ManureSavedKg:  manureSaved,
			FieldsSavedKg:  fieldsSaved,
		}
		if scope == "per_head" && cfg.HeadsCount > 0 {
			div := float64(cfg.HeadsCount)
			pr.CO2Kg /= div
			pr.SavedTotalKg /= div
			pr.EntericSavedKg /= div
			pr.ManureSavedKg /= div
			pr.FieldsSavedKg /= div
		}
		series = append(series, pr)
	}

	// ===== KPI: baseline/after SEMPRE a livello "giorno" =====
	adoptDay := startOfMonthUTC(adopt)

	// fallback se non impostato (i test costruiscono cfg a mano)
	win := cfg.Baseline.WindowMonths
	if win <= 0 {
		win = 1
	}

	baseFrom := adoptDay.AddDate(0, -win, 0) // es. 2025-04-01
	baseTo := adoptDay.Add(-24 * time.Hour)  // es. 2025-04-30

	var baseSum float64
	var baseN int
	for d := baseFrom; !d.After(baseTo); d = d.Add(24 * time.Hour) {
		baseSum += baselineDailyCO2(d, cfg)
		baseN++
	}
	baseMean := 0.0
	if baseN > 0 {
		baseMean = baseSum / float64(baseN)
	}

	afterFrom := adoptDay
	afterTo := adoptDay.AddDate(0, 0, baseN-1)
	var afterSum float64
	var afterCnt int
	for d := afterFrom; !d.After(afterTo); d = d.Add(24 * time.Hour) {
		afterSum += afterDailyCO2(d, cfg)
		afterCnt++
	}
	afterMean := 0.0
	if afterCnt > 0 {
		afterMean = afterSum / float64(afterCnt)
	}

	reductionPct := 0.0
	if baseMean > 0 {
		reductionPct = 100 * (1 - (afterMean / baseMean))
	}

	// Saved YTD: somma dei saved nella serie dell'anno corrente (per coerenza con UI)
	nowUTC := time.Now().UTC()
	ytd := 0.0
	for _, pr := range series {
		if pr.PeriodStart.Year() == nowUTC.Year() {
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

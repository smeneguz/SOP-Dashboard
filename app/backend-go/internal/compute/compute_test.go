package compute

import (
	"math"
	"testing"
	"time"

	"github.com/silviomeneguzzo/dashboard/internal/config"
)

func mustAdopt(s string) string { return s } // keep as "YYYY-MM"

func baseCfg() config.FarmConfig {
	return config.FarmConfig{
		FarmID:        "FARM-TEST",
		Name:          "Test Farm",
		AdoptionMonth: mustAdopt("2025-05"),
		HeadsCount:    100, // per_head checks
		Inputs: config.Inputs{
			LactatingCows:              100,
			MilkKgPerCowPerDay:         25,
			AnimalsProducingManure:     100,
			HectaresChemFertilized:     100,
			HeadsWithSOPStarCow:        100,
			HectaresReducedChemWithSOP: 100,
			SlurryTreatmentSOP:         true,
			Biogas:                     false,
		},
		ModelParams: config.ModelParams{
			// per-day baselines
			BaselineEntericPerCowPerDay: 10.0,
			BaselineManurePerHeadPerDay: 5.0,
			BaselineFieldsPerHectPerDay: 1.0,
			// reductions
			SOPEntericReductionPerHead: 0.10,
			SOPManureReduction:         0.20,
			SOPFieldsReductionPerHect:  0.30,
			// biogas
			BiogasOffsetPerDay: 0.0,
			Seasonality: config.Seasonality{
				Winter: 0.92,
				Spring: 1.00,
				Summer: 1.10,
				Autumn: 1.04,
			},
		},
		//		Baseline: config.Baseline{WindowMonths: 1}, // Removed: config.Baseline is undefined
		Tick:  config.Tick{Mode: "days", Every: 1},
		Units: config.Units{CO2: "kg", NH3: "kg"},
	}
}

// helper approx compare
func approx(a, b, eps float64) bool { return math.Abs(a-b) <= eps }

func TestSeasonalFactorFourSeasons(t *testing.T) {
	sea := config.Seasonality{Winter: 0.92, Spring: 1.00, Summer: 1.10, Autumn: 1.04}

	// function under test is unexported in compute.go; test in same package
	gotSummer := seasonalFactor(time.Date(2025, time.July, 1, 0, 0, 0, 0, time.UTC), sea)
	gotWinter := seasonalFactor(time.Date(2025, time.January, 1, 0, 0, 0, 0, time.UTC), sea)
	gotSpring := seasonalFactor(time.Date(2025, time.April, 1, 0, 0, 0, 0, time.UTC), sea)
	gotAutumn := seasonalFactor(time.Date(2025, time.October, 1, 0, 0, 0, 0, time.UTC), sea)

	if gotSummer != 1.10 || gotWinter != 0.92 || gotSpring != 1.00 || gotAutumn != 1.04 {
		t.Fatalf("seasonal factors wrong: s=%.2f w=%.2f sp=%.2f a=%.2f",
			gotSummer, gotWinter, gotSpring, gotAutumn)
	}
}

func TestTickScalingOneHour(t *testing.T) {
	cfg := baseCfg()
	// 1-hour tick to test scaling from per-day
	cfg.Tick = config.Tick{Mode: "minutes", Every: 60}
	eng := NewEngine()

	// One single hour on a spring day (factor=1.0)
	from := time.Date(2025, 4, 1, 0, 0, 0, 0, time.UTC)
	to := from

	sum, err := eng.Summary(from, to, "absolute", cfg)
	if err != nil {
		t.Fatal(err)
	}
	if len(sum.Series) != 1 {
		t.Fatalf("expected 1 point, got %d", len(sum.Series))
	}
	pr := sum.Series[0]

	// Baseline per-day: enteric=100*10=1000, manure=100*5=500, fields=100*1=100 => 1600/day
	// Saved per-day: enteric=100*10*0.1=100, manure=500*0.2=100, fields=100*1*0.3=30 => 230/day
	// Per hour: divide by 24
	expectCO2PerHour := (1600.0 - 230.0) / 24.0 // = 57.083333...
	expectSavedPerHour := 230.0 / 24.0          // = 9.583333...

	if !approx(pr.CO2Kg, expectCO2PerHour, 1e-6) {
		t.Fatalf("CO2 per hour got %.6f, want %.6f", pr.CO2Kg, expectCO2PerHour)
	}
	if !approx(pr.SavedTotalKg, expectSavedPerHour, 1e-6) {
		t.Fatalf("Saved per hour got %.6f, want %.6f", pr.SavedTotalKg, expectSavedPerHour)
	}
}

func TestPerHeadNormalization(t *testing.T) {
	cfg := baseCfg()
	cfg.Tick = config.Tick{Mode: "days", Every: 1}
	eng := NewEngine()

	from := time.Date(2025, 4, 1, 0, 0, 0, 0, time.UTC)
	to := from

	sumAbs, err := eng.Summary(from, to, "absolute", cfg)
	if err != nil {
		t.Fatal(err)
	}
	sumPerHead, err := eng.Summary(from, to, "per_head", cfg)
	if err != nil {
		t.Fatal(err)
	}
	a := sumAbs.Series[0]
	p := sumPerHead.Series[0]

	div := float64(cfg.HeadsCount)
	if !approx(p.CO2Kg*div, a.CO2Kg, 1e-9) {
		t.Fatalf("per_head CO2 mismatch (x%v): abs=%.6f, per_head=%.6f", div, a.CO2Kg, p.CO2Kg)
	}
	if !approx(p.SavedTotalKg*div, a.SavedTotalKg, 1e-9) {
		t.Fatalf("per_head Saved mismatch (x%v): abs=%.6f, per_head=%.6f", div, a.SavedTotalKg, p.SavedTotalKg)
	}
}

func TestReductionPctBaselineVsAfter(t *testing.T) {
	cfg := baseCfg()
	cfg.Tick = config.Tick{Mode: "days", Every: 1}
	eng := NewEngine()

	// adoption = 2025-05; baseline window=1 month => 2025-04 has ~30 periods
	// Build series covering May 1..May 30 so afterN matches baseN
	from := time.Date(2025, 5, 1, 0, 0, 0, 0, time.UTC)
	to := time.Date(2025, 5, 30, 0, 0, 0, 0, time.UTC)

	sum, err := eng.Summary(from, to, "absolute", cfg)
	if err != nil {
		t.Fatal(err)
	}

	// Expected daily base and saved (spring => factor=1.0)
	base := 100*10.0 + 100*5.0 + 100*1.0                   // 1600
	saved := 100*10.0*0.10 + (500.0 * 0.20) + 100*1.0*0.30 // 100 + 100 + 30 = 230
	expReduction := 100.0 * (saved / base)                 // 14.375%

	if !approx(sum.KPI.ReductionPct, expReduction, 1e-3) {
		t.Fatalf("reduction%% got %.4f, want %.4f", sum.KPI.ReductionPct, expReduction)
	}
}

package config

import (
	"os"
	"path/filepath"
	"testing"
)

func TestLoadFarmConfig_DefaultsAndValidation(t *testing.T) {
	j := `{
	  "farm_id":"FARM-001",
	  "name":"Azienda Test",
	  "adoption_month":"2025-05",
	  "heads_count":0,
	  "inputs":{
	    "lactating_cows":10,
	    "milk_kg_per_cow_per_day":25,
	    "animals_producing_manure":12,
	    "hectares_chem_fertilized":5,
	    "heads_with_sop_star_cow":8,
	    "hectares_reduced_chem_with_sop":2,
	    "slurry_treatment_sop": true,
	    "biogas": false
	  },
	  "model_params":{
	    "baseline_enteric_per_cow_per_day": 10.0,
	    "baseline_manure_per_head_per_day": 5.0,
	    "baseline_fields_per_hect_per_day": 1.0,
	    "sop_enteric_reduction_per_head": 0.1,
	    "sop_manure_reduction": 0.2,
	    "sop_fields_reduction_per_hect": 0.3,
	    "biogas_offset_per_day": 0.0,
	    "seasonality": { "winter": 0.0, "spring": 0.0, "summer": 0.0, "autumn": 0.0 }
	  },
	  "baseline": { "window_months": 0 },
	  "tick": { "mode": "", "every": 0 },
	  "units": { "co2": "", "nh3": "" },
	  "ui": { "language": "it", "theme": "high-contrast" },
	  "features": { "ledger_enabled": false, "carousel_enabled": true }
	}`

	dir := t.TempDir()
	path := filepath.Join(dir, "farm.json")
	if err := os.WriteFile(path, []byte(j), 0o644); err != nil {
		t.Fatal(err)
	}

	cfg, err := LoadFarmConfig(path)
	if err != nil {
		t.Fatalf("unexpected error: %v", err)
	}

	// Defaults applied
	if cfg.Tick.Mode != "minutes" || cfg.Tick.Every != 15 {
		t.Fatalf("tick defaults wrong: %+v", cfg.Tick)
	}
	if cfg.Units.CO2 != "kg" || cfg.Units.NH3 != "kg" {
		t.Fatalf("units defaults wrong: %+v", cfg.Units)
	}
	if cfg.Baseline.WindowMonths != 6 {
		t.Fatalf("baseline window default wrong: %d", cfg.Baseline.WindowMonths)
	}
	// Seasonality defaults (set by load.go if zeros)
	if cfg.ModelParams.Seasonality.Winter == 0 ||
		cfg.ModelParams.Seasonality.Spring == 0 ||
		cfg.ModelParams.Seasonality.Summer == 0 ||
		cfg.ModelParams.Seasonality.Autumn == 0 {
		t.Fatalf("seasonality defaults not set: %+v", cfg.ModelParams.Seasonality)
	}
	// HeadsCount derived from inputs (max of manure vs lactation)
	if cfg.HeadsCount != 12 {
		t.Fatalf("heads_count should be derived to 12, got %d", cfg.HeadsCount)
	}
}

func TestLoadFarmConfig_Validations(t *testing.T) {
	// Invalid reductions (>1)
	j := `{
	  "farm_id":"FARM-001",
	  "name":"Azienda Test",
	  "adoption_month":"2025-05",
	  "heads_count":10,
	  "inputs":{
	    "lactating_cows":10,
	    "milk_kg_per_cow_per_day":25,
	    "animals_producing_manure":10,
	    "hectares_chem_fertilized":5,
	    "heads_with_sop_star_cow":8,
	    "hectares_reduced_chem_with_sop":2,
	    "slurry_treatment_sop": true,
	    "biogas": false
	  },
	  "model_params":{
	    "baseline_enteric_per_cow_per_day": 10.0,
	    "baseline_manure_per_head_per_day": 5.0,
	    "baseline_fields_per_hect_per_day": 1.0,
	    "sop_enteric_reduction_per_head": 1.5,
	    "sop_manure_reduction": 0.2,
	    "sop_fields_reduction_per_hect": 0.3,
	    "biogas_offset_per_day": 0.0,
	    "seasonality": { "winter": 0.92, "spring": 1.0, "summer": 1.1, "autumn": 1.04 }
	  },
	  "baseline": { "window_months": 6 },
	  "tick": { "mode": "days", "every": 1 },
	  "units": { "co2": "kg", "nh3": "kg" }
	}`
	dir := t.TempDir()
	path := filepath.Join(dir, "bad.json")
	if err := os.WriteFile(path, []byte(j), 0o644); err != nil {
		t.Fatal(err)
	}
	if _, err := LoadFarmConfig(path); err == nil {
		t.Fatalf("expected validation error for reductions > 1")
	}
}

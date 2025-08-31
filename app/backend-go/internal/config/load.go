package config

import (
	"encoding/json"
	"errors"
	"os"
)

func LoadFarmConfig(path string) (FarmConfig, error) {
	var cfg FarmConfig
	b, err := os.ReadFile(path)
	if err != nil {
		return cfg, err
	}
	if err := json.Unmarshal(b, &cfg); err != nil {
		return cfg, err
	}

	// ---------- DEFAULTS ----------
	// Tick
	if cfg.Tick.Mode == "" {
		cfg.Tick.Mode = "minutes"
	}
	if cfg.Tick.Every <= 0 {
		cfg.Tick.Every = 15
	}
	// Units
	if cfg.Units.CO2 == "" {
		cfg.Units.CO2 = "kg"
	}
	if cfg.Units.NH3 == "" {
		cfg.Units.NH3 = "kg"
	}
	// Baseline window
	if cfg.Baseline.WindowMonths <= 0 {
		cfg.Baseline.WindowMonths = 6
	}
	// Seasonality (supporta anche 4 stagioni)
	// Valori pragmatici di partenza
	if cfg.ModelParams.Seasonality.Summer == 0 {
		cfg.ModelParams.Seasonality.Summer = 1.10
	}
	if cfg.ModelParams.Seasonality.Winter == 0 {
		cfg.ModelParams.Seasonality.Winter = 0.92
	}
	if cfg.ModelParams.Seasonality.Spring == 0 {
		cfg.ModelParams.Seasonality.Spring = 1.00
	}
	if cfg.ModelParams.Seasonality.Autumn == 0 {
		cfg.ModelParams.Seasonality.Autumn = 1.04
	}
	// Se hai aggiunto Spring/Autumn nel type:
	// (ignora se non esistono nel tuo struct)
	type hasSpringAutumn interface {
		getSpring() float64
		getAutumn() float64
		setSpring(v float64)
		setAutumn(v float64)
	}

	// HeadsCount: se mancante, deriviamo dal massimo tra lattazione e animali con liquami
	if cfg.HeadsCount <= 0 {
		h := cfg.Inputs.AnimalsProducingManure
		if cfg.Inputs.LactatingCows > h {
			h = cfg.Inputs.LactatingCows
		}
		cfg.HeadsCount = h
	}

	// ---------- VALIDAZIONI MINIME ----------
	if cfg.FarmID == "" || cfg.Name == "" {
		return cfg, errors.New("farm_id/name obbligatori")
	}
	// Inputs
	if cfg.Inputs.LactatingCows <= 0 && cfg.Inputs.AnimalsProducingManure <= 0 {
		return cfg, errors.New("inputs.lactating_cows o inputs.animals_producing_manure deve essere > 0")
	}
	if cfg.Inputs.MilkKgPerCowPerDay < 0 {
		return cfg, errors.New("inputs.milk_kg_per_cow_per_day non può essere negativo")
	}
	if cfg.Inputs.HectaresChemFertilized < 0 || cfg.Inputs.HectaresReducedChemWithSOP < 0 {
		return cfg, errors.New("ettari non possono essere negativi")
	}
	if cfg.Inputs.HeadsWithSOPStarCow < 0 {
		return cfg, errors.New("heads_with_sop_star_cow non può essere negativo")
	}
	if cfg.Inputs.HeadsWithSOPStarCow > 0 && cfg.Inputs.LactatingCows > 0 &&
		cfg.Inputs.HeadsWithSOPStarCow > cfg.Inputs.LactatingCows {
		return cfg, errors.New("heads_with_sop_star_cow non può superare lactating_cows")
	}

	// ModelParams – baseline >= 0
	if cfg.ModelParams.BaselineEntericPerCowPerDay < 0 ||
		cfg.ModelParams.BaselineManurePerHeadPerDay < 0 ||
		cfg.ModelParams.BaselineFieldsPerHectPerDay < 0 {
		return cfg, errors.New("baseline per-day non può essere negativa")
	}
	// Riduzioni SOP in [0,1]
	if cfg.ModelParams.SOPEntericReductionPerHead < 0 || cfg.ModelParams.SOPEntericReductionPerHead > 1 {
		return cfg, errors.New("sop_enteric_reduction_per_head deve essere tra 0 e 1")
	}
	if cfg.ModelParams.SOPManureReduction < 0 || cfg.ModelParams.SOPManureReduction > 1 {
		return cfg, errors.New("sop_manure_reduction deve essere tra 0 e 1")
	}
	if cfg.ModelParams.SOPFieldsReductionPerHect < 0 || cfg.ModelParams.SOPFieldsReductionPerHect > 1 {
		return cfg, errors.New("sop_fields_reduction_per_hect deve essere tra 0 e 1")
	}
	// UI defaults
	if cfg.UI.Language == "" {
		cfg.UI.Language = "it"
	}
	if cfg.UI.Theme == "" {
		cfg.UI.Theme = "high-contrast"
	}

	// Features defaults
	// LedgerEnabled and CarouselEnabled remain as set in JSON (false by default)

	// HeadsCount finale
	if cfg.HeadsCount <= 0 {
		return cfg, errors.New("heads_count deve essere > 0 (o derivabile dagli inputs)")
	}

	return cfg, nil
}

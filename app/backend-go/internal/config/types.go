package config

// winter=0.92, spring=1.00, autumn=1.04, summer=1.10 NH₃ e CH₄ crescono col caldo; poi da calibrare sui dati locali.
type Seasonality struct {
	Summer float64 `json:"summer"` // es. 1.10
	Autumn float64 `json:"autumn"` // es. 1.04
	Spring float64 `json:"spring"` // es. 1.00
	Winter float64 `json:"winter"` // es. 0.92
	// valori poi interpolati linearmente per gli altri mesi dell'anno (vedi monthFactor)
}

type Tick struct {
	Mode  string `json:"mode"`  // "minutes" | "days"
	Every int    `json:"every"` // es. 15 (minuti) o 1 (giorni)
}

type Units struct {
	CO2 string `json:"co2"` // "kg" o "t"
	NH3 string `json:"nh3"` // se visualizzi anche NH3
}

type UIConf struct{ Language, Theme string }
type Features struct{ LedgerEnabled, CarouselEnabled bool }

// ==== NUOVO: Inputs dal documento cliente ====
type Inputs struct {
	LactatingCows              int     `json:"lactating_cows"`                 // n. vacche in lattazione
	MilkKgPerCowPerDay         float64 `json:"milk_kg_per_cow_per_day"`        // kg latte/capo/giorno
	AnimalsProducingManure     int     `json:"animals_producing_manure"`       // n. animali che producono liquame
	HectaresChemFertilized     float64 `json:"hectares_chem_fertilized"`       // ettari con concimi chimici
	HeadsWithSOPStarCow        int     `json:"heads_with_sop_star_cow"`        // n. capi con SOP STAR COW
	HectaresReducedChemWithSOP float64 `json:"hectares_reduced_chem_with_sop"` // ettari con riduzione concimazione grazie a SOP
	SlurryTreatmentSOP         bool    `json:"slurry_treatment_sop"`           // trattamento liquami SOP
	Biogas                     bool    `json:"biogas"`                         // biogas sì/no
}

// ==== ESTESO: parametri del modello ====
type ModelParams struct {
	// Baseline (valori "senza SOP"), per periodo (giorno o ora) — unità in kg CO2e
	BaselineEntericPerCowPerDay float64 `json:"baseline_enteric_per_cow_per_day"` // es. kgCO2e/capo/giorno
	BaselineManurePerHeadPerDay float64 `json:"baseline_manure_per_head_per_day"` // es. kgCO2e/capo/giorno
	BaselineFieldsPerHectPerDay float64 `json:"baseline_fields_per_hect_per_day"` // es. kgCO2e/ettaro/giorno

	// Fattori di riduzione legati a SOP (0..1 → percentuale di riduzione)
	SOPEntericReductionPerHead float64 `json:"sop_enteric_reduction_per_head"` // es. 0.10 = -10% per capi con SOP
	SOPManureReduction         float64 `json:"sop_manure_reduction"`           // es. 0.15 = -15% se trattamento liquami SOP
	SOPFieldsReductionPerHect  float64 `json:"sop_fields_reduction_per_hect"`  // es. 0.20 = -20% per ettari ridotti

	// Crediti/offset da biogas (se presente), in kg CO2e/giorno
	BiogasOffsetPerDay float64 `json:"biogas_offset_per_day"` // es. -X kgCO2e/giorno

	// Stagionalità
	Seasonality Seasonality `json:"seasonality"`
}

type FarmConfig struct {
	FarmID        string `json:"farm_id"`
	Name          string `json:"name"`
	AdoptionMonth string `json:"adoption_month"` // "YYYY-MM" → separatore Before/After
	// HeadsCount rimane opzionale, ma i calcoli useranno gli Inputs specifici:
	HeadsCount int `json:"heads_count"`

	Inputs      Inputs      `json:"inputs"`
	ModelParams ModelParams `json:"model_params"`

	Baseline struct {
		WindowMonths int `json:"window_months"` // per KPI baseline media pre-adozione
	} `json:"baseline"`

	Tick     Tick     `json:"tick"` // frequenza contatori
	Units    Units    `json:"units"`
	UI       UIConf   `json:"ui"`
	Features Features `json:"features"`
}

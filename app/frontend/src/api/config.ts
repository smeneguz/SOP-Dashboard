import { apiGet } from './client'

export type Config = {
  farm_id: string
  name: string
  adoption_month: string
  units: { co2: string; nh3: string }
  tick: { mode: string; every: number }
  heads_count: number
  inputs: {
    lactating_cows: number
    milk_kg_per_cow_per_day: number
    animals_producing_manure: number
    hectares_chem_fertilized: number
    heads_with_sop_star_cow: number
    hectares_reduced_chem_with_sop: number
    slurry_treatment_sop: boolean
    biogas: boolean
  }
  seasonality: {
    winter: number
    spring: number
    summer: number
    autumn: number
  }
  features: {
    ledger_enabled: boolean
    carousel_enabled: boolean
  }
}

export const getConfig = () => apiGet<Config>('/api/config')

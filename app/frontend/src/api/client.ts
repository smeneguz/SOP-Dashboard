export async function apiGet<T>(path: string): Promise<T> {
  const res = await fetch(path)
  if (!res.ok) throw new Error(`GET ${path} ${res.status}`)
  return res.json()
}

export interface Config {
  farm_id: string
  name: string
  adoption_month: string
  heads_count: number
  units: { co2: string; nh3: string }
  inputs: {
    lactating_cows: number
    animals_producing_manure: number
    hectares_chem_fertilized: number
    heads_with_sop_star_cow: number
    hectares_reduced_chem_with_sop: number
    slurry_treatment_sop: boolean
    biogas: boolean
  }
  features: { carousel_enabled: boolean }
}

export async function getConfig(): Promise<Config> {
  return apiGet<Config>('/api/config')
}

import { apiGet } from './client'

export type Period = { 
  period_start: string
  co2_kg: number
  nh3_kg: number
  saved_total_kg: number
  enteric_saved_kg?: number
  manure_saved_kg?: number
  fields_saved_kg?: number
}

export type KPI = { reduction_pct: number; saved_ytd_kg: number; last_period: Period }
export type Summary = { kpi: KPI; series: Period[]; adoption_month: string }

export function getSummary(params?: { from?: string; to?: string; scope?: 'absolute'|'per_head' }) {
  const q = new URLSearchParams()
  if (params?.from) q.set('from', params.from)
  if (params?.to) q.set('to', params.to)
  q.set('scope', params?.scope ?? 'absolute')
  return apiGet<Summary>(`/api/summary?${q.toString()}`)
}

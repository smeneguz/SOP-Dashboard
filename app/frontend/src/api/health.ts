import { apiGet } from './client'

export type Health = {
  status: string
  utc_now: string
  version: string
  clock: 'system'
  clock_safe: boolean
  last_seen_utc: string
  reason?: string
}
export const getHealth = () => apiGet<Health>('/api/health')

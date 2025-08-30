import { apiGet } from './client'
export type Health = { status: string; utc_now: string; version: string }
export const getHealth = () => apiGet<Health>('/api/health')

import { useEffect, useState } from 'react'
import { getSummary } from '../../api/summary'
import type { Summary } from '../../api/summary'
import { getHealth } from '../../api/health'
import type { Health } from '../../api/health'
import KpiCard from '../../components/KpiCard'
import TimeseriesChart from '../../components/TimeseriesChart'
import { useAutoScope } from '../../hooks/useAutoScope'

export default function DashboardHomePage() {
  const [data, setData] = useState<Summary | null>(null)
  const [err, setErr] = useState<string>("")
  const [health, setHealth] = useState<Health | null>(null)
  const { scope } = useAutoScope('absolute', 90000) // cambio scope ogni 90s

  // carica summary al change di scope
  useEffect(() => {
    getSummary({ scope }).then(setData).catch(e => setErr(String(e)))
  }, [scope])

  // polling health ogni 30s
  useEffect(() => {
    let active = true
    const load = () => getHealth().then(h => { if (active) setHealth(h) })
    load()
    const id = setInterval(load, 30000)
    return () => { active = false; clearInterval(id) }
  }, [])

  const last = data?.kpi.last_period
  const reduction = data ? `${data.kpi.reduction_pct.toFixed(1)}%` : '—'
  const ytd = data ? `${data.kpi.saved_ytd_kg.toLocaleString(undefined, { maximumFractionDigits: 0 })} kg` : '—'
  const lastDate = last ? new Date(last.period_start).toLocaleDateString() : '—'

  if (err) return <div className="p-8 text-red-500 text-3xl font-bold">⚠️ Errore: {err}</div>
  if (!data) return (
    <div className="p-8 text-3xl font-bold flex items-center gap-4">
      <div className="animate-pulse">⟳</div>
      Caricamento dashboard...
    </div>
  )

  return (
    <div className="min-h-screen bg-black text-white p-8 space-y-8">
      {/* banner clock */}
      {health && !health.clock_safe && (
        <div className="bg-yellow-700 text-white rounded-xl p-6 text-xl font-bold">
          ⚠️ Orologio di sistema non affidabile — i contatori live sono in pausa.
          <br />
          Ultimo orario valido: {new Date(health.last_seen_utc).toLocaleString()}
        </div>
      )}

      <div className="flex items-center justify-between">
        <h1 className="text-5xl font-bold">Dashboard Emissioni CO₂</h1>
        <div className="text-xl text-zinc-400">
          Modalità: {scope === 'absolute' ? 'Totale azienda' : 'Per capo'}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6">
        <KpiCard title="Riduzione Emissioni" value={reduction} subtitle="Rispetto al periodo baseline" />
        <KpiCard title="CO₂ Risparmiata (Anno)" value={ytd} subtitle="Risparmio cumulativo year-to-date" />
        <KpiCard title="Ultimo Aggiornamento" value={lastDate} subtitle="Dati più recenti disponibili" />
      </div>

      <div className="bg-zinc-900 rounded-2xl p-6">
        <h2 className="text-2xl font-bold mb-4">Andamento Emissioni & Risparmi</h2>
        <TimeseriesChart data={data.series} adoptionMonth={data.adoption_month} />
      </div>
    </div>
  )
}

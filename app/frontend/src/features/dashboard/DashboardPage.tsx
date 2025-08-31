import { useEffect, useState } from 'react'
import { getSummary } from '../../api/summary'
import type { Summary } from '../../api/summary'
import { getHealth } from '../../api/health'
import type { Health } from '../../api/health'
import { getConfig } from '../../api/client'
import KpiCard from '../../components/KpiCard'
import ScopeToggle from '../../components/ScopeToggle'
import TimeseriesChart from '../../components/TimeseriesChart'

export default function DashboardPage(){
  const [data,setData] = useState<Summary|null>(null)
  const [config,setConfig] = useState<any>(null)
  const [err,setErr] = useState<string>("")
  const [scope,setScope] = useState<'absolute'|'per_head'>('absolute')
  const [health,setHealth] = useState<Health|null>(null)
  const [timeRange, setTimeRange] = useState<'month'|'year'>('year')

  // carica config una volta
  useEffect(()=>{
    getConfig().then(setConfig).catch(console.error)
  },[])

  // carica summary con range esteso per avere storico completo
  useEffect(()=>{
    const now = new Date()
    const from = timeRange === 'year' 
      ? `${now.getFullYear()}-01-01`
      : `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-01`
    const to = now.toISOString().split('T')[0]
    
    getSummary({ scope, from, to }).then(setData).catch(e=>setErr(String(e)))
  },[scope, timeRange])

  // polling health ogni 30s
  useEffect(()=>{
    let active = true
    const load = ()=> getHealth().then(h => { if(active) setHealth(h) })
    load()
    const id = setInterval(load, 30000)
    return ()=> { active=false; clearInterval(id) }
  },[])

  const last = data?.kpi.last_period
  const reduction = data ? `${data.kpi.reduction_pct.toFixed(1)}%` : '—'
  const ytd = data ? `${data.kpi.saved_ytd_kg.toLocaleString(undefined,{maximumFractionDigits:0})} kg` : '—'
  const lastDate = last ? new Date(last.period_start).toLocaleDateString('it-IT') : '—'

  // Calcoli specifici dai dati reali
  const entericReduction = data?.series.reduce((sum, item) => sum + (item.enteric_saved_kg || 0), 0) || 0
  const manureReduction = data?.series.reduce((sum, item) => sum + (item.manure_saved_kg || 0), 0) || 0
  const fieldsReduction = data?.series.reduce((sum, item) => sum + (item.fields_saved_kg || 0), 0) || 0
  const totalEmissions = data?.series.reduce((sum, item) => sum + item.co2_kg, 0) || 0
  const totalSavings = entericReduction + manureReduction + fieldsReduction
  
  // Calcolo equivalenze interessanti
  const treesEquivalent = Math.round(totalSavings / 22) // 1 albero adulto assorbe ~22kg CO2/anno
  const carsEquivalent = Math.round(totalSavings / 4600) // auto media produce ~4.6t CO2/anno

  if (err) return <div className="p-6 text-red-500 text-xl">Errore: {err}</div>
  if (!data) return <div className="p-6 text-xl">Caricamento…</div>

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white p-6 space-y-6">
      {/* banner clock safety */}
      {health && !health.clock_safe && (
        <div className="bg-gradient-to-r from-yellow-600 to-orange-600 text-white rounded-xl p-4 shadow-lg">
          ⚠️ Orologio di sistema non affidabile — i contatori live sono in pausa.
          Ultimo orario valido: {new Date(health.last_seen_utc).toLocaleString('it-IT')}
        </div>
      )}

      {/* Header con info azienda */}
      <div className="flex items-center justify-between bg-gradient-to-r from-green-800 to-emerald-700 rounded-xl p-6 shadow-lg">
        <div>
          <h1 className="text-4xl font-bold mb-2">🌱 {config?.name || 'Dashboard Emissioni'}</h1>
          <p className="text-green-100 text-lg">Monitoraggio sostenibilità in tempo reale • {config?.heads_count || 0} capi</p>
        </div>
        <div className="flex items-center gap-4">
          <ScopeToggle scope={scope} onChange={setScope} />
          <div className="flex bg-slate-700 rounded-lg p-1">
            <button 
              onClick={() => setTimeRange('year')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                timeRange === 'year' ? 'bg-green-600 text-white' : 'text-slate-300 hover:text-white'
              }`}
            >
              Anno Completo
            </button>
            <button 
              onClick={() => setTimeRange('month')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                timeRange === 'month' ? 'bg-green-600 text-white' : 'text-slate-300 hover:text-white'
              }`}
            >
              Mese Corrente
            </button>
          </div>
        </div>
      </div>

      {/* KPI Principali - Sezione Emissioni */}
      <div className="bg-gradient-to-br from-slate-800 to-slate-700 rounded-xl p-6 shadow-lg">
        <h2 className="text-2xl font-bold mb-4 text-red-300">📊 Bilancio Emissioni CO₂</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <KpiCard 
            title="🏭 Emissioni Totali" 
            value={`${totalEmissions.toLocaleString('it-IT', {maximumFractionDigits:0})} kg`}
            subtitle="CO₂ equivalente periodo"
            className="bg-gradient-to-br from-red-900 to-red-700 border-red-500"
          />
          <KpiCard 
            title="💚 Risparmio Totale" 
            value={`${totalSavings.toLocaleString('it-IT', {maximumFractionDigits:0})} kg`}
            subtitle="CO₂ non emessa"
            className="bg-gradient-to-br from-green-900 to-green-700 border-green-500"
          />
          <KpiCard 
            title="📉 Riduzione %" 
            value={reduction}
            subtitle="Vs baseline pre-SOP"
            className="bg-gradient-to-br from-blue-900 to-blue-700 border-blue-500"
          />
          <KpiCard 
            title="🌳 Equivale a" 
            value={`${treesEquivalent} alberi`}
            subtitle="Assorbimento CO₂ annuo"
            className="bg-gradient-to-br from-emerald-900 to-emerald-700 border-emerald-500"
          />
        </div>
      </div>

      {/* KPI Riduzioni per Categoria */}
      <div className="bg-gradient-to-br from-slate-800 to-slate-700 rounded-xl p-6 shadow-lg">
        <h2 className="text-2xl font-bold mb-4 text-green-300">🎯 Dettaglio Riduzioni SOP</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <KpiCard 
            title="🐄 Riduzione Enterica" 
            value={`${entericReduction.toLocaleString('it-IT', {maximumFractionDigits:0})} kg`}
            subtitle={`${config?.inputs.heads_with_sop_star_cow || 0} capi con SOP STAR COW`}
            className="bg-gradient-to-br from-orange-900 to-amber-700 border-orange-500"
          />
          <KpiCard 
            title="💧 Riduzione Liquami" 
            value={`${manureReduction.toLocaleString('it-IT', {maximumFractionDigits:0})} kg`}
            subtitle={config?.inputs.slurry_treatment_sop ? "Trattamento SOP attivo" : "Trattamento SOP non attivo"}
            className="bg-gradient-to-br from-cyan-900 to-teal-700 border-cyan-500"
          />
          <KpiCard 
            title="🌾 Riduzione Campi" 
            value={`${fieldsReduction.toLocaleString('it-IT', {maximumFractionDigits:0})} kg`}
            subtitle={`${config?.inputs.hectares_reduced_chem_with_sop || 0} ettari con SOP`}
            className="bg-gradient-to-br from-lime-900 to-green-700 border-lime-500"
          />
        </div>
      </div>

      {/* Statistiche Interessanti */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-gradient-to-br from-purple-800 to-violet-700 rounded-xl p-6 shadow-lg">
          <h3 className="text-lg font-semibold mb-2">🚗 Equivalenze Auto</h3>
          <p className="text-3xl font-bold">{carsEquivalent}</p>
          <p className="text-purple-200 text-sm">Auto tolte dalla strada per 1 anno</p>
        </div>
        <div className="bg-gradient-to-br from-indigo-800 to-blue-700 rounded-xl p-6 shadow-lg">
          <h3 className="text-lg font-semibold mb-2">📅 Ultimo Aggiornamento</h3>
          <p className="text-2xl font-bold">{lastDate}</p>
          <p className="text-indigo-200 text-sm">Dati più recenti</p>
        </div>
        <div className="bg-gradient-to-br from-pink-800 to-rose-700 rounded-xl p-6 shadow-lg">
          <h3 className="text-lg font-semibold mb-2">📈 Performance YTD</h3>
          <p className="text-2xl font-bold">{ytd}</p>
          <p className="text-pink-200 text-sm">Totale risparmiato quest'anno</p>
        </div>
      </div>

      {/* Grafico Principale */}
      <TimeseriesChart 
        data={data.series} 
        adoptionMonth={data.adoption_month} 
        timeRange={timeRange}
        config={config}
      />
    </div>
  )
}

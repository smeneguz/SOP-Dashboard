import { useEffect, useState } from 'react'
import { getSummary, Summary } from '../../api/summary'

export default function DashboardPage(){
  const [data,setData] = useState<Summary|null>(null)
  const [err,setErr] = useState<string>("")

  useEffect(()=>{
    getSummary().then(setData).catch(e=>setErr(String(e)))
  },[])

  if (err) return <div className="p-6 text-red-600">Errore: {err}</div>
  if (!data) return <div className="p-6 text-xl">Caricamento…</div>

  return (
    <div className="min-h-screen bg-black text-white p-6">
      <h1 className="text-3xl font-bold mb-6">Dashboard Emissioni</h1>
      <div className="grid grid-cols-3 gap-4 mb-6">
        <KpiCard title="Riduzione %" value={`${data.kpi.reduction_pct.toFixed(1)}%`} />
        <KpiCard title="Risparmio YTD" value={`${data.kpi.saved_ytd_kg.toFixed(1)} kg`} />
        <KpiCard title="Ultimo periodo" value={new Date(data.kpi.last_period.period_start).toLocaleDateString()} />
      </div>
      <pre className="bg-zinc-900 p-4 rounded-xl overflow-auto">
        {/* placeholder, sostituiremo con Recharts nella fase successiva */}
        {JSON.stringify(data.series.slice(0,3), null, 2)}{"\n"}...
      </pre>
    </div>
  )
}

function KpiCard({title, value}:{title:string;value:string}){
  return (
    <div className="rounded-2xl p-4 bg-zinc-800 shadow">
      <div className="text-zinc-400">{title}</div>
      <div className="text-3xl font-semibold">{value}</div>
    </div>
  )
}

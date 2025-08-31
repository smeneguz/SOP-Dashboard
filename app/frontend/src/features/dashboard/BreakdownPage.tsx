import { useEffect, useState } from 'react'
import { getSummary } from '../../api/summary'
import type { Summary } from '../../api/summary'
import { getConfig, type Config } from '../../api/client'
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts'

const COLORS = {
  enteric: '#F97316',   // orange
  manure: '#0891B2',    // cyan  
  fields: '#65A30D',    // lime
  total: '#10B981'      // emerald
}

export default function BreakdownPage() {
  const [data, setData] = useState<Summary | null>(null)
  const [config, setConfig] = useState<Config | null>(null)
  const [timeRange, setTimeRange] = useState<'month' | 'year'>('year')

  useEffect(() => {
    getConfig().then(setConfig).catch(console.error)
  }, [])

  useEffect(() => {
    const now = new Date()
    const from = timeRange === 'year' 
      ? `${now.getFullYear()}-01-01`
      : `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-01`
    const to = now.toISOString().split('T')[0]
    
    getSummary({ from, to }).then(setData).catch(console.error)
  }, [timeRange])

  if (!data || !config) {
    return <div className="p-6 text-xl text-white">Caricamento dati breakdown...</div>
  }

  // Raggruppa dati per mese se timeRange è 'year'
  const processedSeries = timeRange === 'year' ? groupByMonth(data.series) : data.series

  function groupByMonth(series: any[]) {
    const monthlyData = new Map()
    
    series.forEach(point => {
      const date = new Date(point.period_start)
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
      const monthLabel = date.toLocaleDateString('it-IT', { month: 'short', year: 'numeric' })
      
      if (monthlyData.has(monthKey)) {
        const existing = monthlyData.get(monthKey)
        monthlyData.set(monthKey, {
          ...existing,
          co2_kg: existing.co2_kg + point.co2_kg,
          saved_total_kg: existing.saved_total_kg + point.saved_total_kg,
          enteric_saved_kg: existing.enteric_saved_kg + (point.enteric_saved_kg || 0),
          manure_saved_kg: existing.manure_saved_kg + (point.manure_saved_kg || 0),
          fields_saved_kg: existing.fields_saved_kg + (point.fields_saved_kg || 0),
        })
      } else {
        monthlyData.set(monthKey, {
          month: monthLabel,
          co2_kg: point.co2_kg,
          saved_total_kg: point.saved_total_kg,
          enteric_saved_kg: point.enteric_saved_kg || 0,
          manure_saved_kg: point.manure_saved_kg || 0,
          fields_saved_kg: point.fields_saved_kg || 0,
        })
      }
    })
    
    return Array.from(monthlyData.values())
  }

  // Calcoli totali
  const totalEnteric = data.series.reduce((sum, item) => sum + (item.enteric_saved_kg || 0), 0)
  const totalManure = data.series.reduce((sum, item) => sum + (item.manure_saved_kg || 0), 0)
  const totalFields = data.series.reduce((sum, item) => sum + (item.fields_saved_kg || 0), 0)
  const totalSavings = totalEnteric + totalManure + totalFields

  // Dati per grafico a torta
  const pieData = [
    { name: 'Riduzione Enterica', value: totalEnteric, color: COLORS.enteric, icon: '🐄' },
    { name: 'Riduzione Liquami', value: totalManure, color: COLORS.manure, icon: '💧' },
    { name: 'Riduzione Campi', value: totalFields, color: COLORS.fields, icon: '🌾' }
  ].filter(item => item.value > 0)

  // Preparazione dati per grafico storico
  const chartData = processedSeries.map(item => ({
    period: timeRange === 'year' ? item.month : new Date(item.period_start).toLocaleDateString('it-IT', { day: 'numeric', month: 'short' }),
    Enterica: item.enteric_saved_kg || 0,
    Liquami: item.manure_saved_kg || 0,
    Campi: item.fields_saved_kg || 0,
    Totale: item.saved_total_kg || 0
  }))

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white p-6 space-y-6">
      
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-800 to-indigo-700 rounded-xl p-6 shadow-lg">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold mb-2">🔍 Analisi Dettagliata Riduzioni</h1>
            <p className="text-blue-100 text-lg">{config.name} • Breakdown per categoria di intervento SOP</p>
          </div>
          <div className="flex bg-slate-700 rounded-lg p-1">
            <button 
              onClick={() => setTimeRange('year')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                timeRange === 'year' ? 'bg-blue-600 text-white' : 'text-slate-300 hover:text-white'
              }`}
            >
              📅 Anno Completo
            </button>
            <button 
              onClick={() => setTimeRange('month')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                timeRange === 'month' ? 'bg-blue-600 text-white' : 'text-slate-300 hover:text-white'
              }`}
            >
              📆 Mese Corrente
            </button>
          </div>
        </div>
      </div>

      {/* Statistiche Totali */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-gradient-to-br from-orange-800 to-amber-700 rounded-xl p-6 shadow-lg">
          <div className="flex items-center gap-3">
            <span className="text-4xl">🐄</span>
            <div>
              <h3 className="text-lg font-semibold">Riduzione Enterica</h3>
              <p className="text-3xl font-bold">{totalEnteric.toLocaleString('it-IT', {maximumFractionDigits:0})} kg</p>
              <p className="text-orange-200 text-sm">{config.inputs.heads_with_sop_star_cow} capi SOP STAR COW</p>
            </div>
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-cyan-800 to-teal-700 rounded-xl p-6 shadow-lg">
          <div className="flex items-center gap-3">
            <span className="text-4xl">💧</span>
            <div>
              <h3 className="text-lg font-semibold">Riduzione Liquami</h3>
              <p className="text-3xl font-bold">{totalManure.toLocaleString('it-IT', {maximumFractionDigits:0})} kg</p>
              <p className="text-cyan-200 text-sm">{config.inputs.slurry_treatment_sop ? 'Trattamento attivo' : 'Non attivo'}</p>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-lime-800 to-green-700 rounded-xl p-6 shadow-lg">
          <div className="flex items-center gap-3">
            <span className="text-4xl">🌾</span>
            <div>
              <h3 className="text-lg font-semibold">Riduzione Campi</h3>
              <p className="text-3xl font-bold">{totalFields.toLocaleString('it-IT', {maximumFractionDigits:0})} kg</p>
              <p className="text-lime-200 text-sm">{config.inputs.hectares_reduced_chem_with_sop} ettari con SOP</p>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-emerald-800 to-green-700 rounded-xl p-6 shadow-lg">
          <div className="flex items-center gap-3">
            <span className="text-4xl">🌍</span>
            <div>
              <h3 className="text-lg font-semibold">Totale Risparmiato</h3>
              <p className="text-3xl font-bold">{totalSavings.toLocaleString('it-IT', {maximumFractionDigits:0})} kg</p>
              <p className="text-emerald-200 text-sm">CO₂ equivalente</p>
            </div>
          </div>
        </div>
      </div>

      {/* Grafici */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Grafico a Torta */}
        <div className="bg-gradient-to-br from-slate-800 to-slate-700 rounded-xl p-6 shadow-lg">
          <h3 className="text-xl font-bold mb-4">📊 Distribuzione Riduzioni</h3>
          <div className="h-[300px]">
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={120}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  formatter={(value: any) => [`${Number(value).toLocaleString('it-IT', {maximumFractionDigits:0})} kg`, '']}
                  contentStyle={{ backgroundColor: '#1F2937', border: '1px solid #374151', borderRadius: '8px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 space-y-2">
            {pieData.map((item, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded" style={{backgroundColor: item.color}}></div>
                  <span>{item.icon} {item.name}</span>
                </div>
                <span className="font-mono font-bold">
                  {((item.value / totalSavings) * 100).toFixed(1)}%
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Performance per Categoria */}
        <div className="bg-gradient-to-br from-slate-800 to-slate-700 rounded-xl p-6 shadow-lg">
          <h3 className="text-xl font-bold mb-4">⚡ Performance per Categoria</h3>
          <div className="space-y-4">
            <div className="bg-slate-700 rounded-lg p-4">
              <div className="flex justify-between items-center mb-2">
                <span className="font-semibold">🐄 Efficienza Enterica</span>
                <span className="text-lg font-bold text-orange-400">
                  {(totalEnteric / config.inputs.heads_with_sop_star_cow / (timeRange === 'year' ? 365 : 30)).toFixed(1)} kg/capo/giorno
                </span>
              </div>
              <div className="w-full bg-slate-600 rounded-full h-2">
                <div className="bg-orange-500 h-2 rounded-full" style={{width: '85%'}}></div>
              </div>
            </div>

            <div className="bg-slate-700 rounded-lg p-4">
              <div className="flex justify-between items-center mb-2">
                <span className="font-semibold">💧 Efficienza Liquami</span>
                <span className="text-lg font-bold text-cyan-400">
                  {config.inputs.slurry_treatment_sop ? 
                    `${(totalManure / config.inputs.animals_producing_manure / (timeRange === 'year' ? 365 : 30)).toFixed(1)} kg/capo/giorno` : 
                    'Non attivo'
                  }
                </span>
              </div>
              <div className="w-full bg-slate-600 rounded-full h-2">
                <div className="bg-cyan-500 h-2 rounded-full" style={{width: config.inputs.slurry_treatment_sop ? '72%' : '0%'}}></div>
              </div>
            </div>

            <div className="bg-slate-700 rounded-lg p-4">
              <div className="flex justify-between items-center mb-2">
                <span className="font-semibold">🌾 Efficienza Campi</span>
                <span className="text-lg font-bold text-lime-400">
                  {(totalFields / config.inputs.hectares_reduced_chem_with_sop / (timeRange === 'year' ? 365 : 30)).toFixed(1)} kg/ha/giorno
                </span>
              </div>
              <div className="w-full bg-slate-600 rounded-full h-2">
                <div className="bg-lime-500 h-2 rounded-full" style={{width: '68%'}}></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Grafico Storico */}
      <div className="bg-gradient-to-br from-slate-800 to-slate-700 rounded-xl p-6 shadow-lg">
        <h3 className="text-xl font-bold mb-4">
          📈 Storico Riduzioni {timeRange === 'year' ? 'Mensili' : 'Giornaliere'}
        </h3>
        <div className="h-[400px]">
          <ResponsiveContainer>
            <BarChart data={chartData} margin={{ left: 20, right: 30, top: 20, bottom: 60 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
              <XAxis 
                dataKey="period" 
                stroke="#94A3B8" 
                fontSize={12}
                angle={-45}
                textAnchor="end"
                height={80}
              />
              <YAxis stroke="#94A3B8" fontSize={12} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#1F2937', border: '1px solid #374151', borderRadius: '8px' }}
                formatter={(value: any) => [`${Number(value).toLocaleString('it-IT', {maximumFractionDigits:0})} kg`, '']}
              />
              <Legend wrapperStyle={{ color: '#E2E8F0', paddingTop: '20px' }} />
              
              <Bar dataKey="Enterica" stackId="a" fill={COLORS.enteric} />
              <Bar dataKey="Liquami" stackId="a" fill={COLORS.manure} />
              <Bar dataKey="Campi" stackId="a" fill={COLORS.fields} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Equivalenze e Consigli */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-gradient-to-br from-purple-800 to-indigo-700 rounded-xl p-6 shadow-lg">
          <h3 className="text-xl font-bold mb-4">🌍 Equivalenze Ambientali</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span>🌳 Alberi equivalenti:</span>
              <span className="font-bold text-xl">{Math.round(totalSavings / 22)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span>🚗 Auto tolte dalla strada:</span>
              <span className="font-bold text-xl">{Math.round(totalSavings / 4600)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span>🏠 Case riscaldate per 1 anno:</span>
              <span className="font-bold text-xl">{Math.round(totalSavings / 1200)}</span>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-green-800 to-emerald-700 rounded-xl p-6 shadow-lg">
          <h3 className="text-xl font-bold mb-4">💡 Raccomandazioni</h3>
          <div className="space-y-3 text-sm">
            {totalEnteric > totalManure + totalFields && (
              <div className="bg-green-700 rounded-lg p-3">
                ✅ <strong>Ottima performance enterica!</strong> Il trattamento SOP STAR COW sta dando i risultati migliori.
              </div>
            )}
            {!config.inputs.slurry_treatment_sop && (
              <div className="bg-yellow-700 rounded-lg p-3">
                ⚠️ <strong>Potenziale miglioramento:</strong> Attivare il trattamento liquami SOP potrebbe aumentare i risparmi.
              </div>
            )}
            {config.inputs.hectares_reduced_chem_with_sop < config.inputs.hectares_chem_fertilized / 2 && (
              <div className="bg-blue-700 rounded-lg p-3">
                💡 <strong>Opportunità:</strong> Considerare l'estensione SOP su più ettari per maggiori riduzioni.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

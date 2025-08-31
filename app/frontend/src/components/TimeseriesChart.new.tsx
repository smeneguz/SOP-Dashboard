import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine, CartesianGrid, Legend, BarChart, Bar, ComposedChart, Area } from 'recharts'
import { useState } from 'react'

type Point = {
  period_start: string
  co2_kg: number
  saved_total_kg: number
  enteric_saved_kg?: number
  manure_saved_kg?: number
  fields_saved_kg?: number
}

type Config = {
  name?: string
  adoption_month?: string
}

export default function TimeseriesChart({
  data, 
  adoptionMonth, 
  timeRange = 'year',
  config
}: { 
  data: Point[]; 
  adoptionMonth: string; 
  timeRange?: 'month' | 'year';
  config?: Config;
}) {
  const [chartType, setChartType] = useState<'line' | 'area' | 'bar'>('area')
  const [showBreakdown, setShowBreakdown] = useState(false)
  
  // Gruppo i dati per mese se siamo in visualizzazione annuale
  const processedData = timeRange === 'year' ? groupByMonth(data) : data
  
  const series = processedData.map(d => ({ 
    ...d, 
    date: new Date(d.period_start).toLocaleDateString('it-IT', 
      timeRange === 'year' ? { month: 'short', year: 'numeric' } : { day: 'numeric', month: 'short' }
    ),
    reduction_pct: d.saved_total_kg > 0 ? (d.saved_total_kg / (d.co2_kg + d.saved_total_kg) * 100) : 0
  }))

  function groupByMonth(data: Point[]): Point[] {
    const monthlyData = new Map<string, Point>()
    
    data.forEach(point => {
      const date = new Date(point.period_start)
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-01`
      
      if (monthlyData.has(monthKey)) {
        const existing = monthlyData.get(monthKey)!
        monthlyData.set(monthKey, {
          ...existing,
          co2_kg: existing.co2_kg + point.co2_kg,
          saved_total_kg: existing.saved_total_kg + point.saved_total_kg,
          enteric_saved_kg: (existing.enteric_saved_kg || 0) + (point.enteric_saved_kg || 0),
          manure_saved_kg: (existing.manure_saved_kg || 0) + (point.manure_saved_kg || 0),
          fields_saved_kg: (existing.fields_saved_kg || 0) + (point.fields_saved_kg || 0),
        })
      } else {
        monthlyData.set(monthKey, { ...point, period_start: monthKey })
      }
    })
    
    return Array.from(monthlyData.values()).sort((a, b) => 
      new Date(a.period_start).getTime() - new Date(b.period_start).getTime()
    )
  }

  const maxEmissions = Math.max(...series.map(s => s.co2_kg))
  const maxSavings = Math.max(...series.map(s => s.saved_total_kg))

  const CustomTooltip = ({ active, payload }: any) => {
    if (!active || !payload?.length) return null
    
    const data = payload[0].payload
    return (
      <div className="bg-slate-800 border border-slate-600 rounded-lg p-4 shadow-xl">
        <p className="font-semibold text-white mb-2">{data.date}</p>
        <div className="space-y-1 text-sm">
          <div className="flex justify-between gap-4">
            <span className="text-red-300">Emissioni CO₂:</span>
            <span className="font-mono text-white">{data.co2_kg.toLocaleString('it-IT', {maximumFractionDigits:0})} kg</span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-green-300">Risparmi CO₂:</span>
            <span className="font-mono text-white">{data.saved_total_kg.toLocaleString('it-IT', {maximumFractionDigits:0})} kg</span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-blue-300">Riduzione:</span>
            <span className="font-mono text-white">{data.reduction_pct.toFixed(1)}%</span>
          </div>
          {showBreakdown && (
            <>
              <hr className="border-slate-600 my-2" />
              <div className="text-xs space-y-1">
                <div className="flex justify-between">
                  <span className="text-orange-300">• Enterica:</span>
                  <span>{(data.enteric_saved_kg || 0).toLocaleString('it-IT', {maximumFractionDigits:0})} kg</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-cyan-300">• Liquami:</span>
                  <span>{(data.manure_saved_kg || 0).toLocaleString('it-IT', {maximumFractionDigits:0})} kg</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-lime-300">• Campi:</span>
                  <span>{(data.fields_saved_kg || 0).toLocaleString('it-IT', {maximumFractionDigits:0})} kg</span>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    )
  }

  const adoptionDate = new Date(adoptionMonth + '-01T00:00:00Z')
  const adoptionLabel = adoptionDate.toLocaleDateString('it-IT', 
    timeRange === 'year' ? { month: 'short', year: 'numeric' } : { day: 'numeric', month: 'short' }
  )

  const commonProps = {
    data: series,
    margin: { left: 20, right: 30, top: 20, bottom: 60 }
  }

  const renderChart = () => {
    if (chartType === 'line') {
      return (
        <LineChart {...commonProps}>
          <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
          <XAxis dataKey="date" stroke="#94A3B8" fontSize={12} angle={-45} textAnchor="end" height={80} />
          <YAxis stroke="#94A3B8" fontSize={12} />
          <Tooltip content={<CustomTooltip />} />
          <Legend wrapperStyle={{ color: '#E2E8F0', paddingTop: '20px' }} />
          <ReferenceLine x={adoptionLabel} strokeDasharray="4 4" stroke="#10B981" strokeWidth={2} />
          <Line type="monotone" dataKey="co2_kg" name="Emissioni CO₂ [kg]" stroke="#EF4444" strokeWidth={3} />
          <Line type="monotone" dataKey="saved_total_kg" name="Risparmi CO₂ [kg]" stroke="#10B981" strokeWidth={3} />
          {showBreakdown && (
            <>
              <Line type="monotone" dataKey="enteric_saved_kg" name="Enterica" stroke="#F97316" strokeWidth={2} strokeDasharray="5 5" />
              <Line type="monotone" dataKey="manure_saved_kg" name="Liquami" stroke="#0891B2" strokeWidth={2} strokeDasharray="5 5" />
              <Line type="monotone" dataKey="fields_saved_kg" name="Campi" stroke="#65A30D" strokeWidth={2} strokeDasharray="5 5" />
            </>
          )}
        </LineChart>
      )
    }

    if (chartType === 'area') {
      return (
        <ComposedChart {...commonProps}>
          <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
          <XAxis dataKey="date" stroke="#94A3B8" fontSize={12} angle={-45} textAnchor="end" height={80} />
          <YAxis stroke="#94A3B8" fontSize={12} />
          <Tooltip content={<CustomTooltip />} />
          <Legend wrapperStyle={{ color: '#E2E8F0', paddingTop: '20px' }} />
          <ReferenceLine x={adoptionLabel} strokeDasharray="4 4" stroke="#10B981" strokeWidth={2} />
          <Area type="monotone" dataKey="co2_kg" name="Emissioni CO₂ [kg]" stroke="#EF4444" fill="#EF4444" fillOpacity={0.3} strokeWidth={2} />
          <Area type="monotone" dataKey="saved_total_kg" name="Risparmi CO₂ [kg]" stroke="#10B981" fill="#10B981" fillOpacity={0.4} strokeWidth={2} />
        </ComposedChart>
      )
    }

    return (
      <BarChart {...commonProps}>
        <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
        <XAxis dataKey="date" stroke="#94A3B8" fontSize={12} angle={-45} textAnchor="end" height={80} />
        <YAxis stroke="#94A3B8" fontSize={12} />
        <Tooltip content={<CustomTooltip />} />
        <Legend wrapperStyle={{ color: '#E2E8F0', paddingTop: '20px' }} />
        <ReferenceLine x={adoptionLabel} strokeDasharray="4 4" stroke="#10B981" strokeWidth={2} />
        <Bar dataKey="co2_kg" name="Emissioni CO₂ [kg]" fill="#EF4444" fillOpacity={0.8} />
        <Bar dataKey="saved_total_kg" name="Risparmi CO₂ [kg]" fill="#10B981" fillOpacity={0.8} />
      </BarChart>
    )
  }

  return (
    <div className="bg-gradient-to-br from-slate-800 via-slate-700 to-slate-800 rounded-2xl p-6 border border-slate-600 shadow-xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-2xl font-bold text-white mb-2">
            📈 Andamento Emissioni {timeRange === 'year' ? 'Annuale' : 'Mensile'}
          </h3>
          <p className="text-slate-300">
            {config?.name} • Periodo: {timeRange === 'year' ? 'Gen-Dic' : 'Giorno per giorno'} • {series.length} {timeRange === 'year' ? 'mesi' : 'giorni'} di dati
          </p>
        </div>
        
        <div className="flex gap-2">
          <div className="flex bg-slate-700 rounded-lg p-1">
            {(['area', 'line', 'bar'] as const).map(type => (
              <button
                key={type}
                onClick={() => setChartType(type)}
                className={`px-3 py-2 rounded-md text-xs font-medium transition-all ${
                  chartType === type ? 'bg-blue-600 text-white' : 'text-slate-300 hover:text-white'
                }`}
              >
                {type === 'area' ? '📊' : type === 'line' ? '📈' : '📊'}
              </button>
            ))}
          </div>
          
          <button
            onClick={() => setShowBreakdown(!showBreakdown)}
            className={`px-4 py-2 rounded-lg text-xs font-medium transition-all ${
              showBreakdown ? 'bg-green-600 text-white' : 'bg-slate-600 text-slate-300 hover:bg-slate-500'
            }`}
          >
            {showBreakdown ? '🔍 Breakdown ON' : '🔍 Breakdown'}
          </button>
        </div>
      </div>
      
      <div className="w-full h-[500px]">
        <ResponsiveContainer>
          {renderChart()}
        </ResponsiveContainer>
      </div>
      
      <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
        <div className="bg-slate-700 rounded-lg p-3">
          <div className="text-slate-300">Media Emissioni</div>
          <div className="text-xl font-bold text-red-400">
            {(series.reduce((sum, s) => sum + s.co2_kg, 0) / series.length).toLocaleString('it-IT', {maximumFractionDigits:0})} kg
          </div>
        </div>
        <div className="bg-slate-700 rounded-lg p-3">
          <div className="text-slate-300">Media Risparmi</div>
          <div className="text-xl font-bold text-green-400">
            {(series.reduce((sum, s) => sum + s.saved_total_kg, 0) / series.length).toLocaleString('it-IT', {maximumFractionDigits:0})} kg
          </div>
        </div>
        <div className="bg-slate-700 rounded-lg p-3">
          <div className="text-slate-300">Picco Emissioni</div>
          <div className="text-xl font-bold text-orange-400">
            {maxEmissions.toLocaleString('it-IT', {maximumFractionDigits:0})} kg
          </div>
        </div>
        <div className="bg-slate-700 rounded-lg p-3">
          <div className="text-slate-300">Miglior Risparmio</div>
          <div className="text-xl font-bold text-emerald-400">
            {maxSavings.toLocaleString('it-IT', {maximumFractionDigits:0})} kg
          </div>
        </div>
      </div>
    </div>
  )
}

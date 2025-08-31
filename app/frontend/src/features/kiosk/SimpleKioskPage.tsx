import { useEffect, useState } from 'react'
import { getSummary } from '../../api/summary'
import { getConfig } from '../../api/client'

export default function SimpleKioskPage() {
  const [data, setData] = useState<any>(null)
  const [config, setConfig] = useState<any>(null)
  const [currentView, setCurrentView] = useState(0)
  const [animatedCounter, setAnimatedCounter] = useState(0)

  // Rotazione automatica ogni 15 secondi
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentView(prev => (prev + 1) % 4) // 4 schermate totali
    }, 15000)
    return () => clearInterval(interval)
  }, [])

  // Caricamento dati
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [summaryData, configData] = await Promise.all([
          getSummary({ from: '2024-01-01', to: '2024-12-31' }),
          getConfig()
        ])
        setData(summaryData)
        setConfig(configData)
      } catch (err) {
        console.error('Errore caricamento:', err)
      }
    }
    fetchData()
    const interval = setInterval(fetchData, 30000) // Aggiorna ogni 30 secondi
    return () => clearInterval(interval)
  }, [])

  // Animazione contatore
  useEffect(() => {
    if (!data) return
    const totalSavings = data.series.reduce((sum: number, item: any) => 
      sum + (item.saved_total_kg || 0), 0)
    
    let current = 0
    const increment = totalSavings / 100
    const timer = setInterval(() => {
      current += increment
      if (current >= totalSavings) {
        current = totalSavings
        clearInterval(timer)
      }
      setAnimatedCounter(Math.round(current))
    }, 50)
    return () => clearInterval(timer)
  }, [data])

  if (!data || !config) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-900 to-green-700 flex items-center justify-center">
        <div className="text-center text-white">
          <div className="text-6xl mb-4">🌱</div>
          <div className="text-3xl font-bold">Caricamento dati SOP...</div>
        </div>
      </div>
    )
  }

  const totalSavings = data.series.reduce((sum: number, item: any) => sum + (item.saved_total_kg || 0), 0)
  const entericSavings = data.series.reduce((sum: number, item: any) => sum + (item.enteric_saved_kg || 0), 0)
  const manureSavings = data.series.reduce((sum: number, item: any) => sum + (item.manure_saved_kg || 0), 0)
  const fieldsSavings = data.series.reduce((sum: number, item: any) => sum + (item.fields_saved_kg || 0), 0)
  
  // Equivalenze comprensibili
  const treesEquivalent = Math.round(totalSavings / 22)
  const carsOffRoad = Math.round(totalSavings / 4600)

  const views = [
    // Vista 1: Contatore principale (stile ENEL)
    <div key="main" className="min-h-screen bg-gradient-to-br from-green-900 via-green-800 to-emerald-900 text-white flex flex-col justify-center items-center p-12">
      <div className="text-center space-y-8">
        {/* Logo/Header */}
        <div className="mb-12">
          <div className="text-2xl font-light text-green-200">🌱 {config.name}</div>
          <div className="text-6xl font-bold text-white mt-4">Grazie a SOP</div>
          <div className="text-3xl text-green-200 mt-2">Stai riducendo le emissioni CO₂</div>
        </div>

        {/* Contatore principale animato */}
        <div className="bg-black/30 rounded-3xl p-16 border-4 border-green-400 shadow-2xl">
          <div className="text-8xl font-bold text-green-400 mb-4">
            {animatedCounter.toLocaleString('it-IT')}
          </div>
          <div className="text-4xl text-white">kg CO₂ risparmiate</div>
          <div className="text-2xl text-green-200 mt-4">nell'ultimo anno</div>
        </div>

        {/* Indicatori di avanzamento */}
        <div className="flex justify-center space-x-3 mt-8">
          {[0,1,2,3].map(i => (
            <div key={i} className={`w-4 h-4 rounded-full ${i === currentView ? 'bg-green-400' : 'bg-gray-600'}`} />
          ))}
        </div>
      </div>
    </div>,

    // Vista 2: Equivalenze ambientali
    <div key="equivalences" className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-800 to-cyan-900 text-white flex flex-col justify-center items-center p-12">
      <div className="text-center space-y-12">
        <div className="text-5xl font-bold mb-8">Il tuo impatto equivale a:</div>
        
        <div className="grid grid-cols-1 gap-8 max-w-4xl">
          <div className="bg-black/30 rounded-2xl p-8 border-2 border-blue-400">
            <div className="text-7xl mb-4">🌳</div>
            <div className="text-5xl font-bold text-blue-400">{treesEquivalent}</div>
            <div className="text-3xl text-blue-200">alberi piantati</div>
            <div className="text-xl text-blue-300 mt-2">per assorbimento CO₂ annuo</div>
          </div>

          <div className="bg-black/30 rounded-2xl p-8 border-2 border-cyan-400">
            <div className="text-7xl mb-4">🚗</div>
            <div className="text-5xl font-bold text-cyan-400">{carsOffRoad}</div>
            <div className="text-3xl text-cyan-200">auto tolte dalla strada</div>
            <div className="text-xl text-cyan-300 mt-2">per un anno intero</div>
          </div>
        </div>

        <div className="flex justify-center space-x-3 mt-8">
          {[0,1,2,3].map(i => (
            <div key={i} className={`w-4 h-4 rounded-full ${i === currentView ? 'bg-cyan-400' : 'bg-gray-600'}`} />
          ))}
        </div>
      </div>
    </div>,

    // Vista 3: Breakdown per categoria
    <div key="breakdown" className="min-h-screen bg-gradient-to-br from-purple-900 via-purple-800 to-pink-900 text-white flex flex-col justify-center items-center p-12">
      <div className="text-center space-y-12">
        <div className="text-5xl font-bold mb-8">Come riduci le emissioni:</div>
        
        <div className="grid grid-cols-3 gap-8 max-w-6xl">
          {config.inputs.heads_with_sop_star_cow > 0 && (
            <div className="bg-black/30 rounded-2xl p-8 border-2 border-orange-400">
              <div className="text-6xl mb-4">🐄</div>
              <div className="text-4xl font-bold text-orange-400">
                {entericSavings.toLocaleString('it-IT', {maximumFractionDigits:0})} kg
              </div>
              <div className="text-2xl text-orange-200">Emissioni enteriche</div>
              <div className="text-lg text-orange-300 mt-2">SOP STAR COW</div>
            </div>
          )}

          {config.inputs.slurry_treatment_sop && (
            <div className="bg-black/30 rounded-2xl p-8 border-2 border-cyan-400">
              <div className="text-6xl mb-4">💧</div>
              <div className="text-4xl font-bold text-cyan-400">
                {manureSavings.toLocaleString('it-IT', {maximumFractionDigits:0})} kg
              </div>
              <div className="text-2xl text-cyan-200">Trattamento liquami</div>
              <div className="text-lg text-cyan-300 mt-2">Tecnologia SOP</div>
            </div>
          )}

          {config.inputs.hectares_reduced_chem_with_sop > 0 && (
            <div className="bg-black/30 rounded-2xl p-8 border-2 border-lime-400">
              <div className="text-6xl mb-4">🌾</div>
              <div className="text-4xl font-bold text-lime-400">
                {fieldsSavings.toLocaleString('it-IT', {maximumFractionDigits:0})} kg
              </div>
              <div className="text-2xl text-lime-200">Riduzione concimi</div>
              <div className="text-lg text-lime-300 mt-2">{config.inputs.hectares_reduced_chem_with_sop} ettari trattati</div>
            </div>
          )}
        </div>

        <div className="flex justify-center space-x-3 mt-8">
          {[0,1,2,3].map(i => (
            <div key={i} className={`w-4 h-4 rounded-full ${i === currentView ? 'bg-pink-400' : 'bg-gray-600'}`} />
          ))}
        </div>
      </div>
    </div>,

    // Vista 4: Informazioni azienda + call to action
    <div key="info" className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-gray-900 text-white flex flex-col justify-center items-center p-12">
      <div className="text-center space-y-12">
        <div className="text-5xl font-bold mb-8">La sostenibilità in azione</div>
        
        <div className="max-w-4xl space-y-8">
          <div className="bg-black/30 rounded-2xl p-8 border-2 border-gray-400">
            <div className="text-3xl font-bold text-gray-200 mb-4">{config.name}</div>
            <div className="text-xl text-gray-300 space-y-2">
              <div>🐄 {config.inputs.lactating_cows} vacche in lattazione</div>
              <div>🌾 {config.inputs.hectares_chem_fertilized} ettari coltivati</div>
              <div>📅 Tecnologia SOP attiva dal {new Date(data.adoption_month).toLocaleDateString('it-IT', {month: 'long', year: 'numeric'})}</div>
            </div>
          </div>

          <div className="text-2xl text-gray-300 leading-relaxed">
            "Ogni giorno, grazie alla tecnologia SOP, questa azienda dimostra che 
            <span className="text-green-400 font-bold"> agricoltura sostenibile </span>
            e <span className="text-blue-400 font-bold">produttività</span> possono andare insieme."
          </div>

          <div className="text-xl text-gray-400">
            Scopri come anche tu puoi ridurre l'impatto ambientale della tua azienda agricola.
          </div>
        </div>

        <div className="flex justify-center space-x-3 mt-8">
          {[0,1,2,3].map(i => (
            <div key={i} className={`w-4 h-4 rounded-full ${i === currentView ? 'bg-gray-400' : 'bg-gray-600'}`} />
          ))}
        </div>
      </div>
    </div>
  ]

  return views[currentView]
}

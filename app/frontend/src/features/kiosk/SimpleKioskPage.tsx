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
      setCurrentView(prev => (prev + 1) % 5) // 5 schermate totali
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
  const totalEmissions = data.series.reduce((sum: number, item: any) => sum + item.co2_kg, 0)
  const entericSavings = data.series.reduce((sum: number, item: any) => sum + (item.enteric_saved_kg || 0), 0)
  const manureSavings = data.series.reduce((sum: number, item: any) => sum + (item.manure_saved_kg || 0), 0)
  const fieldsSavings = data.series.reduce((sum: number, item: any) => sum + (item.fields_saved_kg || 0), 0)
  
  // Equivalenze comprensibili
  const treesEquivalent = Math.round(totalSavings / 22)
  const carsOffRoad = Math.round(totalSavings / 4600)

  const views = [
    // Vista 1: Contatore principale (stile ENEL)
    <div key="main" className="min-h-screen bg-gradient-to-br from-green-900 via-green-800 to-emerald-900 text-white flex flex-col relative overflow-hidden">
      
      {/* Header con Loghi */}
      <div className="absolute top-8 left-0 right-0 flex justify-between items-center px-12 z-10">
        <div className="flex items-center space-x-4">
          <img 
            src="/media/logos/sop-logo-white.svg" 
            alt="SOP Logo" 
            className="h-16 w-auto object-contain"
            onError={(e) => { (e.target as any).style.display = 'none' }}
          />
          <div className="text-3xl font-bold text-white">SOP</div>
        </div>
        <div className="flex items-center space-x-4">
          <img 
            src="/media/logos/cliente-logo-white.svg" 
            alt={`${config.name} Logo`}
            className="h-16 w-auto object-contain"
            onError={(e) => { (e.target as any).style.display = 'none' }}
          />
          <div className="text-right">
            <div className="text-2xl font-bold text-white">{config.name}</div>
            <div className="text-lg text-green-200">Tecnologia Sostenibile</div>
          </div>
        </div>
      </div>

      {/* Contenuto Principale */}
      <div className="flex-1 flex flex-col justify-center items-center px-12 pt-24">
        <div className="text-center space-y-12">
          {/* Messaggio principale ottimizzato per TV */}
          <div className="space-y-6">
            <div className="text-7xl md:text-8xl lg:text-9xl font-bold text-white leading-tight">
              Grazie a SOP
            </div>
            <div className="text-4xl md:text-5xl lg:text-6xl text-green-200 font-light">
              Stai riducendo le emissioni CO₂
            </div>
          </div>

          {/* Contatore principale con effetti visivi */}
          <div className="relative">
            {/* Effetto glow di sfondo */}
            <div className="absolute inset-0 bg-green-400/20 rounded-full blur-3xl scale-150"></div>
            
            <div className="relative bg-black/40 backdrop-blur-sm rounded-3xl p-16 border-4 border-green-400 shadow-2xl">
              <div className="text-9xl md:text-[12rem] lg:text-[16rem] font-bold text-green-400 mb-6 leading-none font-mono">
                {animatedCounter.toLocaleString('it-IT')}
              </div>
              <div className="text-5xl md:text-6xl lg:text-7xl text-white font-bold">
                kg CO₂ risparmiate
              </div>
              <div className="text-3xl md:text-4xl lg:text-5xl text-green-200 mt-6 font-light">
                nell'ultimo anno
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer con indicatori */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2">
        <div className="flex justify-center space-x-4">
          {[0,1,2,3,4].map(i => (
            <div key={i} className={`w-4 h-4 rounded-full transition-all duration-300 ${i === currentView ? 'bg-green-400 shadow-lg shadow-green-400/50 scale-125' : 'bg-gray-600'}`} />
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
          {[0,1,2,3,4].map(i => (
            <div key={i} className={`w-4 h-4 rounded-full ${i === currentView ? 'bg-gray-400' : 'bg-gray-600'}`} />
          ))}
        </div>
      </div>
    </div>,

    // Vista 5: Grafico Prima/Dopo SOP
    <div key="comparison" className="min-h-screen bg-gradient-to-br from-orange-900 via-red-800 to-pink-900 text-white flex flex-col relative overflow-hidden">
      
      {/* Header con Loghi */}
      <div className="absolute top-8 left-0 right-0 flex justify-between items-center px-12 z-10">
        <div className="flex items-center space-x-4">
          <img 
            src="/media/logos/sop-logo-white.svg" 
            alt="SOP Logo" 
            className="h-16 w-auto object-contain"
            onError={(e) => { (e.target as any).style.display = 'none' }}
          />
          <div className="text-3xl font-bold text-white">SOP</div>
        </div>
        <div className="text-6xl md:text-7xl lg:text-8xl font-bold text-white text-center flex-1">
          PRIMA vs DOPO SOP
        </div>
        <div className="flex items-center space-x-4">
          <img 
            src="/media/logos/cliente-logo-white.svg" 
            alt={`${config.name} Logo`}
            className="h-16 w-auto object-contain"
            onError={(e) => { (e.target as any).style.display = 'none' }}
          />
        </div>
      </div>

      {/* Contenuto Grafico */}
      <div className="flex-1 flex flex-col justify-center items-center px-12 pt-32 pb-20">
        <div className="w-full max-w-7xl space-y-12">
          
          {/* Confronto Numerico Principale */}
          <div className="grid grid-cols-2 gap-16">
            <div className="text-center bg-red-900/40 rounded-3xl p-12 border-4 border-red-400">
              <div className="text-5xl md:text-6xl lg:text-7xl font-bold text-red-400 mb-4">PRIMA</div>
              <div className="text-7xl md:text-8xl lg:text-9xl font-bold text-red-200 mb-4">
                {(totalEmissions + totalSavings).toLocaleString('it-IT', {maximumFractionDigits:0})}
              </div>
              <div className="text-3xl md:text-4xl lg:text-5xl text-red-200">kg CO₂/anno</div>
              <div className="text-2xl md:text-3xl lg:text-4xl text-red-300 mt-4">Senza SOP</div>
            </div>

            <div className="text-center bg-green-900/40 rounded-3xl p-12 border-4 border-green-400">
              <div className="text-5xl md:text-6xl lg:text-7xl font-bold text-green-400 mb-4">DOPO</div>
              <div className="text-7xl md:text-8xl lg:text-9xl font-bold text-green-200 mb-4">
                {(data?.series.reduce((sum: number, item: any) => sum + item.co2_kg, 0) || 0).toLocaleString('it-IT', {maximumFractionDigits:0})}
              </div>
              <div className="text-3xl md:text-4xl lg:text-5xl text-green-200">kg CO₂/anno</div>
              <div className="text-2xl md:text-3xl lg:text-4xl text-green-300 mt-4">Con SOP</div>
            </div>
          </div>

          {/* Riduzione Percentuale */}
          <div className="text-center bg-black/40 rounded-3xl p-12">
            <div className="text-4xl md:text-5xl lg:text-6xl text-white mb-4">Riduzione Totale</div>
            <div className="text-8xl md:text-9xl lg:text-[12rem] font-bold text-yellow-400 mb-4">
              {data?.kpi.reduction_pct.toFixed(1)}%
            </div>
            <div className="text-3xl md:text-4xl lg:text-5xl text-yellow-200">
              di emissioni in meno grazie a SOP
            </div>
          </div>
        </div>
      </div>

      {/* Footer con indicatori */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2">
        <div className="flex justify-center space-x-4">
          {[0,1,2,3,4].map(i => (
            <div key={i} className={`w-4 h-4 rounded-full transition-all duration-300 ${i === currentView ? 'bg-yellow-400 shadow-lg shadow-yellow-400/50 scale-125' : 'bg-gray-600'}`} />
          ))}
        </div>
      </div>
    </div>,

    // Vista 6: Storico Ultimi 30 Giorni  
    <div key="history" className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-800 to-blue-900 text-white flex flex-col relative overflow-hidden">
      
      {/* Header con Loghi */}
      <div className="absolute top-8 left-0 right-0 flex justify-between items-center px-12 z-10">
        <div className="flex items-center space-x-4">
          <img 
            src="/media/logos/sop-logo-white.svg" 
            alt="SOP Logo" 
            className="h-16 w-auto object-contain"
            onError={(e) => { (e.target as any).style.display = 'none' }}
          />
          <div className="text-3xl font-bold text-white">SOP</div>
        </div>
        <div className="text-6xl md:text-7xl lg:text-8xl font-bold text-white text-center flex-1">
          PROGRESSI NEGLI ULTIMI 30 GIORNI
        </div>
        <div className="flex items-center space-x-4">
          <img 
            src="/media/logos/cliente-logo-white.svg" 
            alt={`${config.name} Logo`}
            className="h-16 w-auto object-contain"
            onError={(e) => { (e.target as any).style.display = 'none' }}
          />
        </div>
      </div>

      {/* Contenuto Grafico */}
      <div className="flex-1 flex flex-col justify-center items-center px-12 pt-32 pb-20">
        <div className="w-full max-w-7xl space-y-12">
          
          {/* Statistiche Principali */}
          <div className="grid grid-cols-3 gap-8">
            <div className="text-center bg-blue-900/40 rounded-2xl p-8 border-2 border-blue-400">
              <div className="text-3xl md:text-4xl lg:text-5xl font-bold text-blue-400 mb-2">
                {totalSavings.toLocaleString('it-IT', {maximumFractionDigits:0})}
              </div>
              <div className="text-xl md:text-2xl lg:text-3xl text-blue-200">kg CO₂ risparmiate</div>
            </div>
            
            <div className="text-center bg-purple-900/40 rounded-2xl p-8 border-2 border-purple-400">
              <div className="text-3xl md:text-4xl lg:text-5xl font-bold text-purple-400 mb-2">
                {Math.round(totalSavings / 30).toLocaleString('it-IT')}
              </div>
              <div className="text-xl md:text-2xl lg:text-3xl text-purple-200">kg CO₂/giorno medio</div>
            </div>
            
            <div className="text-center bg-indigo-900/40 rounded-2xl p-8 border-2 border-indigo-400">
              <div className="text-3xl md:text-4xl lg:text-5xl font-bold text-indigo-400 mb-2">
                {Math.round(totalSavings / 22)}
              </div>
              <div className="text-xl md:text-2xl lg:text-3xl text-indigo-200">alberi equivalenti</div>
            </div>
          </div>

          {/* Messaggio Motivazionale */}
          <div className="text-center bg-black/40 rounded-3xl p-12">
            <div className="text-4xl md:text-5xl lg:text-6xl text-white mb-6">
              "Ogni giorno che passa, l'impatto positivo cresce"
            </div>
            <div className="text-2xl md:text-3xl lg:text-4xl text-indigo-200">
              Dal {new Date(data.adoption_month).toLocaleDateString('it-IT', {month: 'long', year: 'numeric'})}, 
              <span className="text-green-400 font-bold"> {config.name} </span>
              sta facendo la differenza per l'ambiente
            </div>
          </div>

          {/* Breakdown Contributi */}
          <div className="grid grid-cols-3 gap-8">
            {entericSavings > 0 && (
              <div className="text-center bg-orange-900/40 rounded-2xl p-8 border-2 border-orange-400">
                <div className="text-6xl mb-4">🐄</div>
                <div className="text-2xl md:text-3xl lg:text-4xl font-bold text-orange-400 mb-2">
                  {entericSavings.toLocaleString('it-IT', {maximumFractionDigits:0})} kg
                </div>
                <div className="text-lg md:text-xl lg:text-2xl text-orange-200">Emissioni enteriche</div>
              </div>
            )}
            
            {manureSavings > 0 && (
              <div className="text-center bg-cyan-900/40 rounded-2xl p-8 border-2 border-cyan-400">
                <div className="text-6xl mb-4">💧</div>
                <div className="text-2xl md:text-3xl lg:text-4xl font-bold text-cyan-400 mb-2">
                  {manureSavings.toLocaleString('it-IT', {maximumFractionDigits:0})} kg
                </div>
                <div className="text-lg md:text-xl lg:text-2xl text-cyan-200">Trattamento liquami</div>
              </div>
            )}
            
            {fieldsSavings > 0 && (
              <div className="text-center bg-lime-900/40 rounded-2xl p-8 border-2 border-lime-400">
                <div className="text-6xl mb-4">🌾</div>
                <div className="text-2xl md:text-3xl lg:text-4xl font-bold text-lime-400 mb-2">
                  {fieldsSavings.toLocaleString('it-IT', {maximumFractionDigits:0})} kg
                </div>
                <div className="text-lg md:text-xl lg:text-2xl text-lime-200">Riduzione concimi</div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Footer con indicatori */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2">
        <div className="flex justify-center space-x-4">
          {[0,1,2,3,4].map(i => (
            <div key={i} className={`w-4 h-4 rounded-full transition-all duration-300 ${i === currentView ? 'bg-purple-400 shadow-lg shadow-purple-400/50 scale-125' : 'bg-gray-600'}`} />
          ))}
        </div>
      </div>
    </div>
  ]

  return views[currentView]
}

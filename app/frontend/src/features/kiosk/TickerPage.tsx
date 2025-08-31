import { useEffect, useState } from 'react'
import { getSummary } from '../../api/summary'
import type { Summary } from '../../api/summary'

export default function TickerPage() {
  const [data, setData] = useState<Summary | null>(null)
  const [animatedValue, setAnimatedValue] = useState(0)
  const [err, setErr] = useState<string>("")

  useEffect(() => {
    getSummary({ scope: 'absolute' })
      .then(setData)
      .catch(e => setErr(String(e)))
  }, [])

  // Anima il contatore
  useEffect(() => {
    if (!data) return
    
    const target = data.kpi.saved_ytd_kg
    const duration = 3000 // 3 secondi per l'animazione
    const steps = 60
    const increment = target / steps
    let current = 0
    
    const timer = setInterval(() => {
      current += increment
      if (current >= target) {
        setAnimatedValue(target)
        clearInterval(timer)
      } else {
        setAnimatedValue(current)
      }
    }, duration / steps)

    return () => clearInterval(timer)
  }, [data])

  if (err) return <div className="p-8 text-red-500 text-3xl font-bold">⚠️ Errore: {err}</div>
  if (!data) return (
    <div className="p-8 text-3xl font-bold flex items-center gap-4">
      <div className="animate-pulse">⟳</div>
      Caricamento ticker...
    </div>
  )

  // Calcola equivalenze interessanti
  const savedKg = Math.round(animatedValue)
  const treesEquivalent = Math.round(savedKg / 21) // ~21kg CO2/albero/anno
  const carsOffRoad = Math.round(savedKg / 4600) // ~4.6t CO2/auto/anno
  const householdDays = Math.round(savedKg / 16) // ~16kg CO2/casa/giorno

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-900 via-black to-blue-900 text-white flex flex-col items-center justify-center p-8 space-y-12">
      {/* Titolo principale */}
      <div className="text-center space-y-4">
        <h1 className="text-6xl font-bold text-green-400">🌱 IMPATTO AMBIENTALE</h1>
        <p className="text-3xl text-zinc-300">CO₂ risparmiata quest'anno grazie a SOP</p>
      </div>

      {/* Contatore principale */}
      <div className="text-center bg-black/50 rounded-3xl p-12 border-4 border-green-500 shadow-2xl shadow-green-500/20">
        <div className="text-8xl font-black text-green-400 tracking-wider">
          {savedKg.toLocaleString()}
        </div>
        <div className="text-4xl font-bold text-white mt-4">kg di CO₂</div>
        <div className="text-2xl text-green-300 mt-2">risparmiate dall'adozione SOP</div>
      </div>

      {/* Equivalenze */}
      <div className="grid grid-cols-3 gap-8 w-full max-w-6xl">
        <div className="bg-green-800/30 rounded-2xl p-8 text-center border border-green-600">
          <div className="text-6xl mb-4">🌳</div>
          <div className="text-4xl font-bold text-green-400">{treesEquivalent}</div>
          <div className="text-xl text-green-200 mt-2">alberi piantumati</div>
          <div className="text-sm text-green-300 mt-1">(equivalenza annuale)</div>
        </div>

        <div className="bg-blue-800/30 rounded-2xl p-8 text-center border border-blue-600">
          <div className="text-6xl mb-4">🚗</div>
          <div className="text-4xl font-bold text-blue-400">{carsOffRoad}</div>
          <div className="text-xl text-blue-200 mt-2">auto in meno</div>
          <div className="text-sm text-blue-300 mt-1">(per un anno intero)</div>
        </div>

        <div className="bg-orange-800/30 rounded-2xl p-8 text-center border border-orange-600">
          <div className="text-6xl mb-4">🏠</div>
          <div className="text-4xl font-bold text-orange-400">{householdDays}</div>
          <div className="text-xl text-orange-200 mt-2">giorni casa-tipo</div>
          <div className="text-sm text-orange-300 mt-1">(emissioni domestiche)</div>
        </div>
      </div>

      {/* Messaggio motivazionale */}
      <div className="text-center bg-white/10 rounded-2xl p-8 max-w-4xl">
        <div className="text-2xl font-semibold text-yellow-400 mb-4">
          💡 Il cambiamento inizia dalle scelte quotidiane
        </div>
        <p className="text-xl text-zinc-200 leading-relaxed">
          Ogni giorno che passa, la vostra azienda contribuisce attivamente alla riduzione delle emissioni di gas serra. 
          Questi risultati dimostrano che <strong className="text-green-400">l'innovazione sostenibile</strong> in agricoltura 
          può fare la differenza per il nostro pianeta.
        </p>
      </div>
    </div>
  )
}

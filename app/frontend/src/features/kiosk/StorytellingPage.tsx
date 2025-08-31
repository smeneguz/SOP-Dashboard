import { useState, useEffect } from 'react'

interface StoryCard {
  id: string
  title: string
  content: string
  icon: string
  category: 'science' | 'tips' | 'sustainability'
}

const stories: StoryCard[] = [
  {
    id: '1',
    title: 'Come funziona la riduzione enterica',
    content: 'I microrganismi presenti nei prodotti SOP STAR COW modificano la flora intestinale dei bovini, riducendo la produzione di metano durante la digestione. Questo processo naturale non compromette la salute degli animali, anzi, migliora la loro efficienza digestiva.',
    icon: '🐄',
    category: 'science'
  },
  {
    id: '2',
    title: 'Perché il caldo aumenta NH₃ e CH₄',
    content: 'Le temperature elevate accelerano i processi biologici di decomposizione nei liquami e aumentano l\'attività metabolica degli animali. Durante l\'estate, le emissioni possono crescere del 10-15%. Per questo è importante mantenere temperature ottimali nelle stalle.',
    icon: '🌡️',
    category: 'science'
  },
  {
    id: '3',
    title: 'Buone pratiche per lo stoccaggio liquami',
    content: 'Coprire le vasche di stoccaggio riduce le emissioni fino al 60%. Mantenere un pH leggermente acido (6.5-7.0) e aggiungere additivi SOP può diminuire ulteriormente la formazione di gas serra durante la fermentazione.',
    icon: '💧',
    category: 'tips'
  },
  {
    id: '4',
    title: 'L\'economia circolare in azienda',
    content: 'Ogni kg di CO₂ risparmiato oggi contribuisce a un futuro più sostenibile. L\'agricoltura può passare da fonte di emissioni a carbon sink, sequestrando carbonio nel suolo e producendo cibo con impatto ambientale sempre minore.',
    icon: '♻️',
    category: 'sustainability'
  },
  {
    id: '5',
    title: 'Monitoraggio continuo delle emissioni',
    content: 'La tecnologia permette oggi di misurare in tempo reale l\'impatto ambientale. Sensori IoT, analisi dei dati e modelli predittivi aiutano gli allevatori a ottimizzare le pratiche per massimizzare sia la produttività che la sostenibilità.',
    icon: '📊',
    category: 'science'
  },
  {
    id: '6',
    title: 'Il ruolo dell\'alimentazione sostenibile',
    content: 'Una dieta bilanciata per i bovini non solo migliora le loro prestazioni produttive, ma riduce anche le emissioni. L\'integrazione di SOP nell\'alimentazione è un passo verso un allevamento più efficiente e rispettoso dell\'ambiente.',
    icon: '🌱',
    category: 'tips'
  }
]

export default function StorytellingPage() {
  const [currentStoryIndex, setCurrentStoryIndex] = useState(0)
  const [fadeClass, setFadeClass] = useState('opacity-100')

  useEffect(() => {
    const timer = setInterval(() => {
      setFadeClass('opacity-0')
      
      setTimeout(() => {
        setCurrentStoryIndex((prev) => (prev + 1) % stories.length)
        setFadeClass('opacity-100')
      }, 500)
    }, 15000) // 15 secondi per storia

    return () => clearInterval(timer)
  }, [])

  const currentStory = stories[currentStoryIndex]
  
  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'science': return 'from-blue-900 to-purple-900 border-blue-500'
      case 'tips': return 'from-green-900 to-teal-900 border-green-500'
      case 'sustainability': return 'from-orange-900 to-yellow-900 border-orange-500'
      default: return 'from-gray-900 to-gray-800 border-gray-500'
    }
  }

  const getCategoryLabel = (category: string) => {
    switch (category) {
      case 'science': return '🔬 Scienza'
      case 'tips': return '💡 Buone Pratiche'
      case 'sustainability': return '🌍 Sostenibilità'
      default: return '📖 Info'
    }
  }

  return (
    <div className="min-h-screen bg-black text-white flex flex-col justify-center p-8">
      {/* Header */}
      <div className="text-center mb-12">
        <h1 className="text-5xl font-bold mb-4">📚 Sapevi che...</h1>
        <p className="text-2xl text-zinc-400">Conoscenza e innovazione per un futuro sostenibile</p>
      </div>

      {/* Story Card */}
      <div className={`transition-opacity duration-500 ${fadeClass} flex justify-center`}>
        <div className={`max-w-4xl w-full bg-gradient-to-br ${getCategoryColor(currentStory.category)} rounded-3xl p-12 border-2 shadow-2xl`}>
          {/* Category badge */}
          <div className="flex items-center justify-between mb-8">
            <div className="bg-black/30 rounded-full px-6 py-3 text-lg font-semibold">
              {getCategoryLabel(currentStory.category)}
            </div>
            <div className="text-6xl">{currentStory.icon}</div>
          </div>

          {/* Title */}
          <h2 className="text-4xl font-bold mb-8 leading-tight">
            {currentStory.title}
          </h2>

          {/* Content */}
          <p className="text-2xl leading-relaxed text-zinc-100">
            {currentStory.content}
          </p>
        </div>
      </div>

      {/* Progress indicators */}
      <div className="flex justify-center mt-12 space-x-3">
        {stories.map((_, index) => (
          <div
            key={index}
            className={`w-4 h-4 rounded-full transition-all duration-300 ${
              index === currentStoryIndex 
                ? 'bg-white scale-125' 
                : index < currentStoryIndex 
                ? 'bg-green-500' 
                : 'bg-zinc-600'
            }`}
          />
        ))}
      </div>

      {/* Bottom message */}
      <div className="text-center mt-8">
        <p className="text-xl text-zinc-400">
          L'innovazione SOP: dove tradizione agricola incontra tecnologia sostenibile
        </p>
      </div>
    </div>
  )
}

import { useCarousel } from '../../hooks/useCarousel'
import type { CarouselSlide } from '../../hooks/useCarousel'
import DashboardHomePage from './DashboardHomePage'
import BreakdownPage from '../dashboard/BreakdownPage'
import TickerPage from './TickerPage'
import GalleryPage from './GalleryPage'
import StorytellingPage from './StorytellingPage'

const kioskSlides: CarouselSlide[] = [
  {
    id: 'home',
    name: 'Dashboard Principale',
    component: DashboardHomePage,
    duration: 25000 // 25 secondi
  },
  {
    id: 'breakdown',
    name: 'Breakdown Risparmi',
    component: BreakdownPage,
    duration: 20000 // 20 secondi
  },
  {
    id: 'ticker',
    name: 'Ticker Risparmi',
    component: TickerPage,
    duration: 15000 // 15 secondi
  },
  {
    id: 'gallery',
    name: 'Galleria Azienda',
    component: GalleryPage,
    duration: 20000 // 20 secondi
  },
  {
    id: 'storytelling',
    name: 'Consigli Sostenibilità',
    component: StorytellingPage,
    duration: 20000 // 20 secondi
  }
]

export default function KioskLayout() {
  const { currentSlide, currentIndex, totalSlides } = useCarousel({
    slides: kioskSlides,
    autoAdvance: true,
    defaultDuration: 20000
  })

  if (!currentSlide) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="text-6xl animate-pulse">⟳</div>
          <h1 className="text-4xl font-bold">Inizializzazione Kiosk</h1>
          <p className="text-2xl text-zinc-400">Caricamento dashboard...</p>
        </div>
      </div>
    )
  }

  const CurrentComponent = currentSlide.component

  return (
    <div className="relative min-h-screen bg-black">
      {/* Progress bar */}
      <div className="absolute top-0 left-0 w-full h-2 bg-zinc-800 z-50">
        <div 
          className="h-full bg-gradient-to-r from-blue-500 to-green-500 transition-all duration-1000"
          style={{ width: `${((currentIndex + 1) / totalSlides) * 100}%` }}
        />
      </div>

      {/* Current slide content */}
      <div className="pt-2">
        <CurrentComponent />
      </div>

      {/* Slide indicator (bottom-right) */}
      <div className="absolute bottom-6 right-6 bg-black/50 rounded-lg px-4 py-2 text-white text-sm font-medium z-40">
        {currentIndex + 1} / {totalSlides} - {currentSlide.name}
      </div>

      {/* Kiosk info overlay (top-right) */}
      <div className="absolute top-6 right-6 bg-black/30 rounded-lg px-4 py-2 text-white text-sm z-40">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          KIOSK MODE
        </div>
      </div>
    </div>
  )
}

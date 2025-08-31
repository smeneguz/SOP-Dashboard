import { useEffect, useState } from 'react'

export interface CarouselSlide {
  id: string
  name: string
  component: React.ComponentType
  duration?: number // ms, default 20000
}

interface UseCarouselOptions {
  slides: CarouselSlide[]
  autoAdvance?: boolean
  defaultDuration?: number
}

export function useCarousel({ slides, autoAdvance = true, defaultDuration = 20000 }: UseCarouselOptions) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isRunning, setIsRunning] = useState(autoAdvance)

  const currentSlide = slides[currentIndex] || null
  const duration = currentSlide?.duration ?? defaultDuration

  useEffect(() => {
    if (!isRunning || slides.length <= 1) return

    const timer = setTimeout(() => {
      setCurrentIndex((prev) => (prev + 1) % slides.length)
    }, duration)

    return () => clearTimeout(timer)
  }, [currentIndex, isRunning, slides.length, duration])

  const goToSlide = (index: number) => {
    if (index >= 0 && index < slides.length) {
      setCurrentIndex(index)
    }
  }

  const next = () => {
    setCurrentIndex((prev) => (prev + 1) % slides.length)
  }

  const prev = () => {
    setCurrentIndex((prev) => (prev - 1 + slides.length) % slides.length)
  }

  const pause = () => setIsRunning(false)
  const play = () => setIsRunning(true)

  return {
    currentSlide,
    currentIndex,
    isRunning,
    goToSlide,
    next,
    prev,
    pause,
    play,
    totalSlides: slides.length
  }
}

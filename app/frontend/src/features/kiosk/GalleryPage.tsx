import { useEffect, useState } from 'react'

interface MediaItem {
  src: string
  alt: string
  type: 'image' | 'logo'
}

export default function GalleryPage() {
  const [mediaItems, setMediaItems] = useState<MediaItem[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [fadeClass, setFadeClass] = useState('opacity-100')

  useEffect(() => {
    // Simula il caricamento delle immagini dalla cartella media
    // In produzione, queste verrebbero servite da /media/ dal backend
    const mockItems: MediaItem[] = [
      { src: '/media/farm-1.jpg', alt: 'Vista panoramica azienda', type: 'image' },
      { src: '/media/farm-2.jpg', alt: 'Stalla moderne con bovini', type: 'image' },
      { src: '/media/products.jpg', alt: 'Prodotti SOP', type: 'image' },
      { src: '/media/logo-azienda.png', alt: 'Logo Azienda', type: 'logo' },
      { src: '/media/logo-sop.png', alt: 'Logo SOP', type: 'logo' }
    ]
    setMediaItems(mockItems)
  }, [])

  useEffect(() => {
    if (mediaItems.length <= 1) return

    const timer = setInterval(() => {
      setFadeClass('opacity-0')
      
      setTimeout(() => {
        setCurrentIndex((prev) => (prev + 1) % mediaItems.length)
        setFadeClass('opacity-100')
      }, 500) // mezzo secondo per il fade
    }, 8000) // cambia ogni 8 secondi

    return () => clearInterval(timer)
  }, [mediaItems.length])

  if (mediaItems.length === 0) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="text-6xl">📸</div>
          <h1 className="text-4xl font-bold">Galleria Azienda</h1>
          <p className="text-2xl text-zinc-400">Caricamento immagini...</p>
        </div>
      </div>
    )
  }

  const currentMedia = mediaItems[currentIndex]

  return (
    <div className="min-h-screen bg-black text-white flex flex-col">
      {/* Header */}
      <div className="p-8 text-center border-b border-zinc-800">
        <h1 className="text-5xl font-bold mb-4">🏡 La Nostra Azienda</h1>
        <p className="text-2xl text-zinc-400">Innovazione e sostenibilità in agricoltura</p>
      </div>

      {/* Media Display */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className={`transition-opacity duration-500 ${fadeClass} max-w-5xl w-full`}>
          {currentMedia.type === 'image' ? (
            <div className="relative">
              <img
                src={currentMedia.src}
                alt={currentMedia.alt}
                className="w-full h-auto max-h-[60vh] object-contain rounded-2xl shadow-2xl"
                onError={(e) => {
                  // Fallback per immagini mancanti
                  e.currentTarget.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iODAwIiBoZWlnaHQ9IjYwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjNGEzZjJiIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSI0MCIgZmlsbD0iI2ZmZiIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPkltbWFnaW5lIG5vbiBkaXNwb25pYmlsZTwvdGV4dD48L3N2Zz4='
                }}
              />
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-6 rounded-b-2xl">
                <p className="text-2xl font-semibold text-white">{currentMedia.alt}</p>
              </div>
            </div>
          ) : (
            <div className="text-center bg-white/5 rounded-2xl p-12">
              <img
                src={currentMedia.src}
                alt={currentMedia.alt}
                className="max-h-64 mx-auto object-contain"
                onError={(e) => {
                  e.currentTarget.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjEwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjNGEzZjJiIiByeD0iMTAiLz48dGV4dCB4PSI1MCUiIHk9IjUwJSIgZm9udC1mYW1pbHk9IkFyaWFsIiBmb250LXNpemU9IjE0IiBmaWxsPSIjZmZmIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBkeT0iLjNlbSI+TG9nbyBub24gZGlzcG9uaWJpbGU8L3RleHQ+PC9zdmc+'
                }}
              />
              <p className="text-xl text-zinc-300 mt-4">{currentMedia.alt}</p>
            </div>
          )}
        </div>
      </div>

      {/* Footer with indicators */}
      <div className="p-6 flex items-center justify-between">
        <div className="flex space-x-2">
          {mediaItems.map((_, index) => (
            <div
              key={index}
              className={`w-3 h-3 rounded-full transition-colors duration-300 ${
                index === currentIndex ? 'bg-white' : 'bg-zinc-600'
              }`}
            />
          ))}
        </div>
        
        <div className="text-zinc-400 text-lg">
          {currentIndex + 1} di {mediaItems.length}
        </div>
      </div>
      
      {/* Bottom message */}
      <div className="text-center pb-8">
        <p className="text-xl text-zinc-400">
          La tecnologia SOP al servizio dell'ambiente e della produttività
        </p>
      </div>
    </div>
  )
}

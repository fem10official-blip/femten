import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { X } from 'lucide-react'

function FemiMascot() {
  const { pathname } = useLocation()
  const [visible, setVisible] = useState(false)
  const [dismissed, setDismissed] = useState(false)

  // Appear smoothly from the bottom-left corner shortly after page loads
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setVisible(true)
    }, 600)
    return () => window.clearTimeout(timer)
  }, [])

  if (pathname.startsWith('/admin') || !visible || dismissed) {
    return null
  }

  return (
    <div className="pointer-events-none fixed bottom-1 left-1 z-40 sm:bottom-3 sm:left-4 safe-pb animate-femi-pop">
      <div className="group relative">
        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Hide Femi"
          className="pointer-events-auto absolute right-1 top-1 z-10 rounded-full bg-white/80 p-1 text-stone-500 opacity-0 shadow-xs backdrop-blur-xs transition-opacity duration-200 hover:bg-white hover:text-[#2C1810] group-hover:opacity-100 focus:opacity-100"
        >
          <X className="h-3.5 w-3.5" />
        </button>

        <img
          src="/images/femi-anim.webp?v=4"
          alt="Femi mascot"
          className="pointer-events-none h-36 w-auto select-none bg-transparent object-contain drop-shadow-[0_2px_6px_rgba(44,24,16,0.32)] sm:h-48"
        />
      </div>
    </div>
  )
}

export default FemiMascot

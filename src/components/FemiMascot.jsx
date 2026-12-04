import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { X } from 'lucide-react'

function FemiMascot() {
  const { pathname } = useLocation()
  const [visible, setVisible] = useState(false)
  const [dismissed, setDismissed] = useState(false)

  // Appear smoothly from the bottom-right corner shortly after page loads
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
    <div className="pointer-events-none fixed bottom-1 right-1 z-40 flex flex-col items-end sm:bottom-3 sm:right-4 safe-pb animate-femi-pop">
      {/* Minimal floating "Hello!" speech bubble */}
      <div className="pointer-events-auto relative mb-1 mr-6 flex items-center gap-1.5 rounded-full border border-gold/40 bg-white/95 px-3.5 py-1.5 shadow-[0_10px_25px_-6px_rgba(44,24,16,0.28)] backdrop-blur-xs">
        <span className="font-serif text-sm font-bold text-[#2C1810] sm:text-base">
          Hello! 👋
        </span>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Hide Femi"
          className="ml-0.5 rounded-full p-0.5 text-stone-400 transition-colors hover:bg-stone-100 hover:text-[#2C1810]"
        >
          <X className="h-3 w-3" />
        </button>

        {/* Speech bubble pointer */}
        <span
          className="absolute -bottom-1.5 right-6 h-3 w-3 rotate-45 border-b border-r border-gold/40 bg-white"
          aria-hidden="true"
        />
      </div>

      {/* Pure transparent animated Femi character — zero background box */}
      <img
        src="/images/femi-anim.webp"
        alt="Femi waving hello"
        className="pointer-events-none h-36 w-auto select-none object-contain drop-shadow-[0_12px_18px_rgba(44,24,16,0.28)] sm:h-48"
      />
    </div>
  )
}

export default FemiMascot

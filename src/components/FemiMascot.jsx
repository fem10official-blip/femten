import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Sparkles, X } from 'lucide-react'

function FemiMascot() {
  const { pathname } = useLocation()
  const [mounted, setMounted] = useState(false)
  const [isExpanded, setIsExpanded] = useState(true)
  const [imgSrc, setImgSrc] = useState('/images/femi.png')

  // Appear smoothly from the bottom-right corner shortly after arriving on the site
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setMounted(true)
    }, 900)
    return () => window.clearTimeout(timer)
  }, [])

  // Hide on Admin portal
  if (pathname.startsWith('/admin') || !mounted) {
    return null
  }

  const handleImageError = () => {
    if (imgSrc !== '/images/femi-preview.jpg') {
      setImgSrc('/images/femi-preview.jpg')
    }
  }

  return (
    <div className="pointer-events-none fixed bottom-3 right-3 z-40 flex flex-col items-end sm:bottom-5 sm:right-6 safe-pb">
      {isExpanded ? (
        <div className="pointer-events-auto flex flex-col items-end animate-femi-pop">
          {/* Speech Bubble */}
          <div className="relative mb-2 mr-2 w-[235px] rounded-2xl border border-gold/30 bg-white p-3.5 shadow-[0_14px_35px_-10px_rgba(44,24,16,0.28)] sm:w-[265px] sm:p-4">
            <button
              type="button"
              onClick={() => setIsExpanded(false)}
              aria-label="Minimize Femi"
              className="absolute right-2 top-2 rounded-full p-1 text-stone-400 transition-colors hover:bg-stone-100 hover:text-[#2C1810]"
            >
              <X className="h-3.5 w-3.5" />
            </button>

            <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-gold">
              <Sparkles className="h-3 w-3" />
              <span>Femi • Femten Buddy</span>
            </div>

            <p className="mt-1.5 font-serif text-lg font-bold leading-snug text-[#2C1810]">
              Hello! 👋
            </p>
            <p className="mt-0.5 text-xs leading-relaxed text-stone-600">
              I&apos;m Femi! Looking for soft, healthy hair? Try our{' '}
              <strong className="text-[#2C1810]">Bundle of 3</strong> for Rs. 1,099!
            </p>

            <div className="mt-3 flex flex-wrap gap-1.5">
              <Link
                to="/product/fem10-bundle-of-three"
                onClick={() => setIsExpanded(false)}
                className="rounded-full bg-gold px-3 py-1.5 text-[11px] font-semibold text-white shadow-xs transition-colors hover:bg-[#9A7209]"
              >
                View Bundle
              </Link>
              <Link
                to="/shop"
                onClick={() => setIsExpanded(false)}
                className="rounded-full border border-stone-200 bg-cream/60 px-3 py-1.5 text-[11px] font-semibold text-[#2C1810] transition-colors hover:border-gold hover:text-gold"
              >
                Shop All
              </Link>
            </div>

            {/* Speech bubble tail pointing down to Femi */}
            <span
              className="absolute -bottom-2 right-9 h-4 w-4 rotate-45 border-b border-r border-gold/30 bg-white"
              aria-hidden="true"
            />
          </div>

          {/* Femi Character */}
          <button
            type="button"
            onClick={() => setIsExpanded(false)}
            aria-label="Femi mascot"
            className="group relative focus:outline-none"
          >
            <img
              src={imgSrc}
              alt="Femi — Femten Gentle Daily Shampoo Mascot"
              onError={handleImageError}
              className={[
                'h-28 w-auto object-contain transition-transform duration-300 group-hover:scale-105 animate-femi-float sm:h-36',
                imgSrc === '/images/femi-preview.jpg'
                  ? 'rounded-2xl bg-white p-1 shadow-lg ring-1 ring-gold/25'
                  : 'drop-shadow-[0_14px_20px_rgba(44,24,16,0.28)]',
              ].join(' ')}
            />
          </button>
        </div>
      ) : (
        /* Minimized Corner Pill */
        <button
          type="button"
          onClick={() => setIsExpanded(true)}
          aria-label="Say hello to Femi"
          className="pointer-events-auto flex items-center gap-2 rounded-full border border-gold/40 bg-white py-1.5 pl-1.5 pr-3.5 shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl"
        >
          <img
            src={imgSrc}
            alt="Femi"
            onError={handleImageError}
            className="h-9 w-9 rounded-full bg-cream object-contain p-0.5 ring-1 ring-gold/30"
          />
          <span className="text-xs font-bold text-[#2C1810]">Say Hi to Femi! 👋</span>
        </button>
      )}
    </div>
  )
}

export default FemiMascot

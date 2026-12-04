import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { X } from 'lucide-react'
import { useCart } from '../context/CartContext'

const PEEK_SPOTS = [
  // Top 30% of screen (low probability so upside-down/top peeks are rare)
  {
    id: 'top-left',
    weight: 1,
    positionClass: '-top-4 left-3 sm:left-8',
    hiddenTransform: 'translate3d(0, -120%, 0)',
    visibleTransform: 'translate3d(0, 0, 0)',
    charTransform: 'rotate(164deg)',
  },
  {
    id: 'top-right',
    weight: 1,
    positionClass: '-top-4 right-3 sm:right-8',
    hiddenTransform: 'translate3d(0, -120%, 0)',
    visibleTransform: 'translate3d(0, 0, 0)',
    charTransform: 'rotate(-164deg) scaleX(-1)',
  },
  {
    id: 'left-upper',
    weight: 1,
    positionClass: 'top-[18%] -left-5 sm:-left-6',
    hiddenTransform: 'translate3d(-120%, 0, 0)',
    visibleTransform: 'translate3d(0, 0, 0)',
    charTransform: 'rotate(76deg)',
  },
  {
    id: 'right-upper',
    weight: 1,
    positionClass: 'top-[18%] -right-5 sm:-right-6',
    hiddenTransform: 'translate3d(120%, 0, 0)',
    visibleTransform: 'translate3d(0, 0, 0)',
    charTransform: 'rotate(-76deg) scaleX(-1)',
  },
  // Lower 70% of screen (high probability so Femi appears mostly upright/lower)
  {
    id: 'left-mid',
    weight: 4,
    positionClass: 'top-[46%] -left-5 sm:-left-6',
    hiddenTransform: 'translate3d(-120%, 0, 0)',
    visibleTransform: 'translate3d(0, 0, 0)',
    charTransform: 'rotate(72deg)',
  },
  {
    id: 'right-mid',
    weight: 4,
    positionClass: 'top-[46%] -right-5 sm:-right-6',
    hiddenTransform: 'translate3d(120%, 0, 0)',
    visibleTransform: 'translate3d(0, 0, 0)',
    charTransform: 'rotate(-72deg) scaleX(-1)',
  },
  {
    id: 'left-lower',
    weight: 5,
    positionClass: 'bottom-[18%] -left-5 sm:-left-6',
    hiddenTransform: 'translate3d(-120%, 0, 0)',
    visibleTransform: 'translate3d(0, 0, 0)',
    charTransform: 'rotate(70deg)',
  },
  {
    id: 'right-lower',
    weight: 5,
    positionClass: 'bottom-[18%] -right-5 sm:-right-6',
    hiddenTransform: 'translate3d(120%, 0, 0)',
    visibleTransform: 'translate3d(0, 0, 0)',
    charTransform: 'rotate(-70deg) scaleX(-1)',
  },
  {
    id: 'bottom-left',
    weight: 6,
    positionClass: '-bottom-3 left-3 sm:left-6',
    hiddenTransform: 'translate3d(0, 120%, 0)',
    visibleTransform: 'translate3d(0, 0, 0)',
    charTransform: 'rotate(12deg)',
  },
  {
    id: 'bottom-right',
    weight: 6,
    positionClass: '-bottom-3 right-3 sm:right-6',
    hiddenTransform: 'translate3d(0, 120%, 0)',
    visibleTransform: 'translate3d(0, 0, 0)',
    charTransform: 'rotate(-12deg) scaleX(-1)',
  },
]

function pickNextSpot(prevIndex) {
  const candidates = PEEK_SPOTS.map((spot, idx) => ({ spot, idx })).filter(
    ({ idx }) => idx !== prevIndex
  )
  const totalWeight = candidates.reduce((sum, item) => sum + item.spot.weight, 0)
  let roll = Math.random() * totalWeight
  for (const { spot, idx } of candidates) {
    roll -= spot.weight
    if (roll <= 0) return idx
  }
  return candidates[candidates.length - 1]?.idx ?? 0
}

function FemiMascot() {
  const { pathname } = useLocation()
  const { flyingJobs } = useCart()
  const isFlying = flyingJobs.length > 0
  const [spotIndex, setSpotIndex] = useState(() => pickNextSpot(-1))
  const [isPeeking, setIsPeeking] = useState(false)
  const [dismissed, setDismissed] = useState(false)
  const spotRef = useRef(spotIndex)
  const justFlewRef = useRef(false)

  useEffect(() => {
    spotRef.current = spotIndex
  }, [spotIndex])

  useEffect(() => {
    const onFlightStarted = () => {
      justFlewRef.current = true
      setIsPeeking(false)
    }
    window.addEventListener('fem10_flight_started', onFlightStarted)
    return () => window.removeEventListener('fem10_flight_started', onFlightStarted)
  }, [])

  useEffect(() => {
    if (pathname.startsWith('/admin') || dismissed || isFlying) return

    let timeoutId
    let active = true

    const showThenHide = (initialDelay) => {
      timeoutId = window.setTimeout(() => {
        if (!active) return
        setIsPeeking(true)

        // Stay visible to wave (~5s), then slide back behind the screen edge
        timeoutId = window.setTimeout(() => {
          if (!active) return
          setIsPeeking(false)

          // Wait off-screen briefly, switch to a new random corner/angle, and peek again
          timeoutId = window.setTimeout(() => {
            if (!active) return
            const next = pickNextSpot(spotRef.current)
            spotRef.current = next
            setSpotIndex(next)

            // Allow DOM to move to the new edge before sliding in
            timeoutId = window.setTimeout(() => {
              if (!active) return
              showThenHide(60)
            }, 80)
          }, 2200)
        }, 5000)
      }, initialDelay)
    }

    const startDelay = justFlewRef.current ? 3000 : 1000
    justFlewRef.current = false
    showThenHide(startDelay)

    return () => {
      active = false
      window.clearTimeout(timeoutId)
    }
  }, [pathname, dismissed, isFlying])

  if (pathname.startsWith('/admin') || dismissed) {
    return null
  }

  const spot = PEEK_SPOTS[spotIndex]
  const visibleNow = isPeeking && !isFlying

  return (
    <div
      className={`pointer-events-none fixed z-[55] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${spot.positionClass}`}
      style={{
        transform: visibleNow ? spot.visibleTransform : spot.hiddenTransform,
      }}
    >
      <div className="group relative">
        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Hide Femi"
          className="pointer-events-auto absolute right-2 top-2 z-10 rounded-full bg-white/85 p-1 text-stone-500 opacity-0 shadow-xs backdrop-blur-xs transition-opacity duration-200 hover:bg-white hover:text-[#2C1810] group-hover:opacity-100 focus:opacity-100"
        >
          <X className="h-3.5 w-3.5" />
        </button>

        <img
          src="/images/femi-anim.webp?v=4"
          alt="Femi mascot"
          className="pointer-events-none h-32 w-auto select-none bg-transparent object-contain drop-shadow-[0_2px_6px_rgba(44,24,16,0.32)] sm:h-44"
          style={{ transform: spot.charTransform }}
        />
      </div>
    </div>
  )
}

export default FemiMascot

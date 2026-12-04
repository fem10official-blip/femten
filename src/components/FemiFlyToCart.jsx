import { useEffect, useRef } from 'react'
import { useCart } from '../context/CartContext'

// Smooth cubic ease-in-out
function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
}

function FlyingFemiItem({ job }) {
  const elRef = useRef(null)

  useEffect(() => {
    const el = elRef.current
    if (!el) return

    const { fromX, fromY, toX, toY } = job
    const duration = 1450
    const start = performance.now()

    // Control point for a sweeping upward parabolic arc
    const ctrlX = (fromX + toX) / 2 - (toX >= fromX ? 40 : -40)
    const ctrlY = Math.min(fromY, toY) - 110

    let rafId = 0

    const tick = (now) => {
      const rawT = Math.min(1, (now - start) / duration)
      const t = easeInOutCubic(rawT)
      const inv = 1 - t

      // Quadratic Bezier curve position (pure GPU translate3d, zero layout thrash)
      const x = inv * inv * fromX + 2 * inv * t * ctrlX + t * t * toX
      const y = inv * inv * fromY + 2 * inv * t * ctrlY + t * t * toY

      // Smooth scale: pops up from button (0.5 -> 1.1) and glides down into Cart (0.28)
      let scale
      if (rawT < 0.25) {
        const k = rawT / 0.25
        scale = 0.55 + 0.55 * (1 - Math.pow(1 - k, 2))
      } else {
        const k = (rawT - 0.25) / 0.75
        scale = 1.1 - 0.82 * (k * k)
      }

      // Smooth banking tilt along the flight arc
      const tilt = Math.sin(rawT * Math.PI) * (toX >= fromX ? 8 : -8)

      // Fade cleanly only at the very end as he enters the cart icon
      const opacity = rawT > 0.85 ? 1 - ((rawT - 0.85) / 0.15) * 0.75 : 1

      el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) scale(${scale}) rotate(${tilt}deg)`
      el.style.opacity = String(opacity)

      if (rawT < 1) {
        rafId = window.requestAnimationFrame(tick)
      }
    }

    rafId = window.requestAnimationFrame(tick)
    return () => window.cancelAnimationFrame(rafId)
  }, [job])

  // Flip Femi horizontally if flying toward the right so his fist points toward the Cart icon
  const faceRight = job.toX >= job.fromX

  return (
    <div
      ref={elRef}
      className="fixed left-0 top-0 z-[75] pointer-events-none will-change-transform"
      style={{
        transform: `translate3d(${job.fromX}px, ${job.fromY}px, 0) translate(-50%, -50%) scale(0.55)`,
      }}
    >
      <img
        src="/images/femi-fly.webp?v=2"
        alt=""
        aria-hidden="true"
        className="h-auto w-40 select-none bg-transparent object-contain sm:w-48"
        style={{ transform: faceRight ? 'scaleX(-1)' : 'scaleX(1)' }}
      />
    </div>
  )
}

function FemiFlyToCart() {
  const { flyingJobs } = useCart()

  if (!flyingJobs.length) return null

  return (
    <div className="pointer-events-none fixed inset-0 z-[75]" aria-hidden="true">
      {flyingJobs.map((job) => (
        <FlyingFemiItem key={job.id} job={job} />
      ))}
    </div>
  )
}

export default FemiFlyToCart

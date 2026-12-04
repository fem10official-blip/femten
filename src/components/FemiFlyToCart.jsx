import { useEffect, useRef } from 'react'
import { useCart } from '../context/CartContext'

function FlyingFemiItem({ job }) {
  const elRef = useRef(null)

  useEffect(() => {
    const el = elRef.current
    if (!el) return

    const { fromX, fromY, toX, toY } = job
    const midX = (fromX + toX) / 2
    const midY = Math.min(fromY, toY) - 65

    const anim = el.animate(
      [
        {
          left: `${fromX}px`,
          top: `${fromY}px`,
          transform: 'translate(-50%, -50%) scale(0.5)',
          opacity: 0.9,
          offset: 0,
        },
        {
          left: `${fromX}px`,
          top: `${fromY - 26}px`,
          transform: 'translate(-50%, -50%) scale(1.05)',
          opacity: 1,
          offset: 0.18,
        },
        {
          left: `${midX}px`,
          top: `${midY}px`,
          transform: 'translate(-50%, -50%) scale(0.95)',
          opacity: 1,
          offset: 0.62,
        },
        {
          left: `${toX}px`,
          top: `${toY}px`,
          transform: 'translate(-50%, -50%) scale(0.24)',
          opacity: 0.2,
          offset: 1,
        },
      ],
      {
        duration: 950,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        fill: 'forwards',
      }
    )

    return () => anim.cancel()
  }, [job])

  // Flip Femi horizontally if flying toward the right so his fist points toward the Cart icon
  const faceRight = job.toX >= job.fromX

  return (
    <div
      ref={elRef}
      className="fixed z-[75] pointer-events-none"
      style={{ left: `${job.fromX}px`, top: `${job.fromY}px` }}
    >
      <img
        src="/images/femi-fly.webp"
        alt=""
        aria-hidden="true"
        className="h-auto w-32 select-none bg-transparent object-contain drop-shadow-[0_4px_10px_rgba(44,24,16,0.3)] sm:w-40"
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

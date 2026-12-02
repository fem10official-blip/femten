import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import { trackPixelEvent } from '../services/metaPixel'

function ScrollToTop() {
  const { pathname, hash } = useLocation()
  const isFirstRender = useRef(true)

  useEffect(() => {
    if (hash) {
      const id = hash.slice(1)
      window.setTimeout(() => {
        const el = document.getElementById(id)
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' })
        }
      }, 120)
    } else {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
    }

    // Initial PageView is fired by index.html; fire on subsequent SPA route changes
    if (isFirstRender.current) {
      isFirstRender.current = false
      return
    }
    trackPixelEvent('PageView')
  }, [pathname, hash])

  return null
}

export default ScrollToTop

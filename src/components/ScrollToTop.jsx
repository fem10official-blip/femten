import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import { trackPixelEvent } from '../services/metaPixel'

function ScrollToTop() {
  const { pathname } = useLocation()
  const isFirstRender = useRef(true)

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })

    // Initial PageView is fired by index.html; fire on subsequent SPA route changes
    if (isFirstRender.current) {
      isFirstRender.current = false
      return
    }
    trackPixelEvent('PageView')
  }, [pathname])

  return null
}

export default ScrollToTop

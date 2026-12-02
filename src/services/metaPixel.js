/**
 * Safely fires a Meta Pixel standard event when fbq is available.
 */
export function trackPixelEvent(eventName, params) {
  if (typeof window === 'undefined' || typeof window.fbq !== 'function') return

  if (params) {
    window.fbq('track', eventName, params)
  } else {
    window.fbq('track', eventName)
  }
}

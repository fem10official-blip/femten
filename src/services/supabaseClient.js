import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://lgybhtbmfnwolfbohhpv.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxneWJodGJtZm53b2xmYm9oaHB2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU4MDgwNDUsImV4cCI6MjExMTM4NDA0NX0.s4FcjzL1KcszVFGnXE_dyB5Lq_LmHaq9K8sWWL9IyW8'

function shouldUseProxy() {
  if (typeof window === 'undefined') return false
  const host = window.location.hostname
  return host !== 'localhost' && host !== '127.0.0.1'
}

async function proxyAwareFetch(input, init = {}) {
  const urlStr = typeof input === 'string' ? input : input?.url || ''

  if (shouldUseProxy() && urlStr.startsWith(supabaseUrl)) {
    const subPath = urlStr.slice(supabaseUrl.length)
    const headers = new Headers(
      init.headers || (typeof Request !== 'undefined' && input instanceof Request ? input.headers : undefined)
    )
    headers.set('x-supabase-path', subPath)

    const proxyRes = await fetch('/api/supabase', {
      method: init.method || (typeof Request !== 'undefined' && input instanceof Request ? input.method : 'GET'),
      headers,
      body: init.body,
      signal: init.signal,
    })

    if (proxyRes.status !== 404) {
      return proxyRes
    }
  }

  return fetch(input, init)
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  global: { fetch: proxyAwareFetch },
})

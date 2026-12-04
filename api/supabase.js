const SUPABASE_URL = process.env.SUPABASE_URL || 'https://lgybhtbmfnwolfbohhpv.supabase.co'

const ALLOWED_PREFIXES = ['/rest/v1/', '/auth/v1/', '/storage/v1/']

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Credentials', 'true')
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,POST,PUT,PATCH,DELETE,HEAD')
  res.setHeader(
    'Access-Control-Allow-Headers',
    'apikey, authorization, content-type, prefer, accept, accept-profile, content-profile, range, x-client-info, x-supabase-path'
  )

  if (req.method === 'OPTIONS') {
    return res.status(200).end()
  }

  const targetPath = req.headers['x-supabase-path']
  if (
    typeof targetPath !== 'string' ||
    !ALLOWED_PREFIXES.some((prefix) => targetPath.startsWith(prefix))
  ) {
    return res.status(400).json({ error: 'Invalid Supabase target path' })
  }

  const forwardHeaders = {}
  const headerKeys = [
    'apikey',
    'authorization',
    'content-type',
    'prefer',
    'accept',
    'accept-profile',
    'content-profile',
    'range',
    'x-client-info',
  ]

  for (const key of headerKeys) {
    const val = req.headers[key]
    if (typeof val === 'string' && val.length > 0) {
      forwardHeaders[key] = val
    }
  }

  let body
  if (req.method !== 'GET' && req.method !== 'HEAD' && req.body !== undefined) {
    body =
      typeof req.body === 'string' || Buffer.isBuffer(req.body)
        ? req.body
        : JSON.stringify(req.body)
  }

  try {
    const upstream = await fetch(`${SUPABASE_URL}${targetPath}`, {
      method: req.method,
      headers: forwardHeaders,
      body,
    })

    const contentType = upstream.headers.get('content-type')
    const contentRange = upstream.headers.get('content-range')
    if (contentType) res.setHeader('Content-Type', contentType)
    if (contentRange) res.setHeader('Content-Range', contentRange)

    const text = await upstream.text()
    return res.status(upstream.status).send(text)
  } catch (err) {
    console.error('Supabase proxy error:', err)
    return res.status(502).json({ error: 'Failed to reach Supabase upstream' })
  }
}

import { supabase } from './supabaseClient'

const REVIEWS_STORAGE_KEY = 'fem10_product_reviews'

function formatDbReview(row) {
  return {
    id: row.id,
    createdAt: row.created_at,
    productId: row.product_id,
    authorName: row.author_name,
    authorEmail: row.author_email || '',
    rating: Number(row.rating) || 5,
    comment: row.comment || '',
  }
}

function loadLocalReviews() {
  try {
    const raw = localStorage.getItem(REVIEWS_STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function saveLocalReviews(reviews) {
  try {
    localStorage.setItem(REVIEWS_STORAGE_KEY, JSON.stringify(reviews))
  } catch {}
}

export async function getReviewsByProduct(productId) {
  try {
    const { data, error } = await supabase
      .from('reviews')
      .select('*')
      .eq('product_id', productId)
      .order('created_at', { ascending: false })

    if (!error && Array.isArray(data)) {
      const formatted = data.map(formatDbReview)
      const others = loadLocalReviews().filter((r) => r.productId !== productId)
      saveLocalReviews([...formatted, ...others])
      return formatted
    }
  } catch (err) {
    console.warn('Supabase reviews fetch failed, falling back to local cache:', err)
  }

  return loadLocalReviews().filter((r) => r.productId === productId)
}

export async function getFeaturedReviews(limit = 8) {
  try {
    const { data, error } = await supabase
      .from('reviews')
      .select('*')
      .gte('rating', 4)
      .order('rating', { ascending: false })
      .order('created_at', { ascending: false })
      .limit(limit)

    if (!error && Array.isArray(data) && data.length > 0) {
      return data.map(formatDbReview)
    }

    const fallbackQuery = await supabase
      .from('reviews')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit)

    if (!fallbackQuery.error && Array.isArray(fallbackQuery.data)) {
      return fallbackQuery.data.map(formatDbReview)
    }
  } catch (err) {
    console.warn('Supabase featured reviews fetch failed, falling back to local cache:', err)
  }

  return loadLocalReviews()
    .slice()
    .sort((a, b) => Number(b.rating) - Number(a.rating))
    .slice(0, limit)
}

export async function getReviewCounts() {
  try {
    const { data, error } = await supabase.from('reviews').select('product_id')

    if (!error && Array.isArray(data)) {
      return data.reduce((acc, row) => {
        acc[row.product_id] = (acc[row.product_id] || 0) + 1
        return acc
      }, {})
    }
  } catch (err) {
    console.warn('Supabase review count fetch failed:', err)
  }

  return loadLocalReviews().reduce((acc, r) => {
    acc[r.productId] = (acc[r.productId] || 0) + 1
    return acc
  }, {})
}

export async function saveReview({ productId, authorName, authorEmail = '', rating, comment }) {
  const newReview = {
    id: `REV-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    createdAt: new Date().toISOString(),
    productId,
    authorName: authorName.trim(),
    authorEmail: authorEmail.trim(),
    rating: Number(rating),
    comment: comment.trim(),
  }

  const { data, error } = await supabase
    .from('reviews')
    .insert([
      {
        id: newReview.id,
        created_at: newReview.createdAt,
        product_id: newReview.productId,
        author_name: newReview.authorName,
        author_email: newReview.authorEmail,
        rating: newReview.rating,
        comment: newReview.comment,
      },
    ])
    .select()
    .single()

  if (error) {
    console.error('Supabase insert review error:', error)
    throw error
  }

  const saved = data ? formatDbReview(data) : newReview
  const existing = loadLocalReviews().filter((r) => r.id !== saved.id)
  saveLocalReviews([saved, ...existing])
  window.dispatchEvent(new CustomEvent('fem10_reviews_updated', { detail: { productId } }))
  return saved
}

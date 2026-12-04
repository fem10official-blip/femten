import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  CheckCircle2,
  ChevronRight,
  MessageSquarePlus,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
  User,
} from 'lucide-react'
import { useCart } from '../context/CartContext'
import { getProductById, PRODUCTS } from '../data/product'
import { getReviewsByProduct, saveReview } from '../services/reviewService'
import { trackPixelEvent } from '../services/metaPixel'
import { supabase } from '../services/supabaseClient'

const RATING_LABELS = {
  1: 'Poor',
  2: 'Fair',
  3: 'Average',
  4: 'Good',
  5: 'Perfect!',
}

function ProductDetail() {
  const { id } = useParams()
  const product = getProductById(id)

  if (!product) {
    return (
      <div className="min-h-[70vh] bg-cream px-4 pb-20 pt-32 text-center">
        <h1 className="font-serif text-3xl font-bold text-[#2C1810]">Product Not Found</h1>
        <p className="mt-2 text-sm text-stone-600">
          The product you are looking for does not exist.
        </p>
        <Link
          to="/shop"
          className="mt-6 inline-flex rounded-full bg-gold px-7 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#9A7209]"
        >
          Back to Shop
        </Link>
      </div>
    )
  }

  return <ProductDetailContent key={product.id} product={product} />
}

function ProductDetailContent({ product }) {
  const { addToCart, buyNow } = useCart()

  const [selectedImage, setSelectedImage] = useState(product.image)
  const [quantity, setQuantity] = useState(1)
  const [added, setAdded] = useState(false)

  // Reviews state (fetched from Supabase backend)
  const [reviews, setReviews] = useState([])
  const [loadingReviews, setLoadingReviews] = useState(true)

  // Add-a-review form state
  const [rating, setRating] = useState(5)
  const [hoverRating, setHoverRating] = useState(0)
  const [authorName, setAuthorName] = useState('')
  const [authorEmail, setAuthorEmail] = useState('')
  const [comment, setComment] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [reviewError, setReviewError] = useState('')
  const [reviewSuccess, setReviewSuccess] = useState(false)

  useEffect(() => {
    trackPixelEvent('ViewContent', {
      content_ids: [product.id],
      content_name: product.title,
      content_type: 'product',
      value: product.price,
      currency: 'PKR',
    })
  }, [product])

  useEffect(() => {
    let active = true
    const loadReviews = async () => {
      try {
        const fetched = await getReviewsByProduct(product.id)
        if (active) setReviews(fetched)
      } finally {
        if (active) setLoadingReviews(false)
      }
    }

    loadReviews()

    const channel = supabase
      .channel(`product-reviews-${product.id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'reviews',
          filter: `product_id=eq.${product.id}`,
        },
        () => {
          loadReviews()
        }
      )
      .subscribe()

    return () => {
      active = false
      supabase.removeChannel(channel)
    }
  }, [product])

  const gallery = product.gallery?.length ? product.gallery : [product.image]
  const displayImage = selectedImage || product.image
  const totalReviewCount = reviews.length
  const averageRating =
    totalReviewCount > 0
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / totalReviewCount).toFixed(1)
      : null

  const handleAddToCart = (e) => {
    const rect = e.currentTarget.getBoundingClientRect()
    addToCart(product, quantity, rect)
    setAdded(true)
    window.setTimeout(() => setAdded(false), 1800)
  }

  const handleSubmitReview = async (e) => {
    e.preventDefault()
    setReviewError('')
    setReviewSuccess(false)

    if (!authorName.trim()) {
      setReviewError('Please enter your name.')
      return
    }
    if (!comment.trim()) {
      setReviewError('Please write your review before submitting.')
      return
    }

    setSubmitting(true)
    try {
      const saved = await saveReview({
        productId: product.id,
        authorName,
        authorEmail,
        rating,
        comment,
      })
      setReviews((prev) => [saved, ...prev.filter((r) => r.id !== saved.id)])
      setAuthorName('')
      setAuthorEmail('')
      setComment('')
      setRating(5)
      setReviewSuccess(true)
    } catch {
      setReviewError('Could not save your review right now. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const scrollToSection = (sectionId) => {
    const el = document.getElementById(sectionId)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  const relatedProducts = PRODUCTS.filter((item) => item.id !== product.id)

  return (
    <div className="bg-cream pb-16 pt-24 sm:pt-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* WordPress / WooCommerce Breadcrumb */}
        <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-1.5 text-xs text-stone-500 sm:text-sm">
          <Link to="/" className="hover:text-gold">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-stone-400" />
          <Link to="/shop" className="hover:text-gold">
            Shop
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-stone-400" />
          <span className="font-medium text-[#2C1810]">{product.title}</span>
        </nav>

        {/* Main WordPress Single Product 2-Column Section */}
        <div className="grid grid-cols-1 gap-8 rounded-3xl bg-white p-5 shadow-md ring-1 ring-stone-200/70 sm:p-8 lg:grid-cols-2 lg:gap-12">
          {/* Left: Image & Gallery */}
          <div>
            <div className="relative aspect-square overflow-hidden rounded-2xl bg-[#F5EFE6] ring-1 ring-stone-200/60">
              {product.badge && (
                <span className="absolute left-4 top-4 z-10 rounded-full bg-gold px-3.5 py-1 text-xs font-bold text-white shadow-md">
                  {product.badge}
                </span>
              )}
              <img
                src={displayImage}
                alt={product.title}
                className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
              />
            </div>

            {gallery.length > 1 && (
              <div className="mt-3 grid grid-cols-3 gap-2.5 sm:gap-3">
                {gallery.map((imgUrl, idx) => (
                  <button
                    key={imgUrl}
                    type="button"
                    onClick={() => setSelectedImage(imgUrl)}
                    className={[
                      'aspect-square overflow-hidden rounded-xl border-2 transition-all',
                      displayImage === imgUrl
                        ? 'border-gold ring-2 ring-gold/30'
                        : 'border-stone-200 opacity-75 hover:opacity-100',
                    ].join(' ')}
                    aria-label={`View image ${idx + 1}`}
                  >
                    <img
                      src={imgUrl}
                      alt={`${product.title} view ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Summary, Price, Quantity, Add to Cart & Meta */}
          <div className="flex flex-col justify-center">
            <span className="inline-flex w-fit items-center rounded-full bg-gold/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-gold">
              {product.category}
            </span>

            <h1 className="mt-3 font-serif text-3xl font-bold leading-tight text-[#2C1810] sm:text-4xl">
              {product.title}
            </h1>

            {/* Rating + Blue Underlined Review Link */}
            <div className="mt-3 flex flex-wrap items-center gap-2.5">
              <div
                className="flex gap-0.5"
                aria-label={averageRating ? `${averageRating} out of 5 stars` : 'No ratings yet'}
              >
                {Array.from({ length: 5 }).map((_, i) => {
                  const filled = averageRating ? i < Math.round(Number(averageRating)) : false
                  return (
                    <Star
                      key={i}
                      className={[
                        'h-4 w-4',
                        filled ? 'fill-gold text-gold' : 'text-stone-300',
                      ].join(' ')}
                      aria-hidden="true"
                    />
                  )
                })}
              </div>
              {averageRating && (
                <span className="text-xs font-semibold text-[#2C1810]">{averageRating}</span>
              )}
              <button
                type="button"
                onClick={() => scrollToSection('reviews')}
                className="text-sm font-medium text-blue-600 underline decoration-blue-600 underline-offset-2 hover:text-blue-800"
              >
                ({totalReviewCount} {totalReviewCount === 1 ? 'customer review' : 'customer reviews'})
              </button>
            </div>

            {/* Price */}
            <div className="mt-5 flex items-baseline gap-3">
              <span className="font-serif text-3xl font-bold text-[#2C1810] sm:text-4xl">
                {product.priceLabel}
              </span>
              {product.originalPriceLabel && (
                <span className="text-lg text-stone-400 line-through">
                  {product.originalPriceLabel}
                </span>
              )}
              <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 border border-emerald-200">
                In Stock
              </span>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-stone-600 sm:text-base">
              {product.shortDescription || product.description}
            </p>

            {/* Key Highlights */}
            {product.highlights && (
              <ul className="mt-5 space-y-2 border-y border-stone-100 py-4">
                {product.highlights.map((item) => (
                  <li key={item} className="flex items-center gap-2 text-sm text-[#2C1810]">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-gold" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            )}

            {/* Quantity + Cart Buttons */}
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="flex w-fit items-center rounded-full border border-stone-300 bg-stone-50 px-2 py-1">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="rounded-full p-2 text-stone-700 hover:bg-stone-200/70"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="min-w-8 text-center text-sm font-bold text-[#2C1810]">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  aria-label="Increase quantity"
                  className="rounded-full p-2 text-stone-700 hover:bg-stone-200/70"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleAddToCart}
                className="flex flex-1 items-center justify-center gap-2 rounded-full bg-gold px-6 py-3.5 text-sm font-semibold text-white shadow-md transition-transform duration-200 hover:scale-[1.02] hover:bg-[#9A7209]"
              >
                <ShoppingBag className="h-4 w-4" />
                {added ? 'Added to Cart!' : 'Add to Cart'}
              </button>

              <button
                type="button"
                onClick={() => buyNow(product, quantity)}
                className="flex flex-1 items-center justify-center rounded-full border-2 border-gold px-6 py-3 text-sm font-semibold text-gold transition-all duration-200 hover:bg-gold hover:text-white"
              >
                Buy Now
              </button>
            </div>

            {/* Trust Strip */}
            <div className="mt-5 grid grid-cols-2 gap-3 rounded-2xl bg-cream/70 p-3.5 text-xs text-stone-700">
              <div className="flex items-center gap-2">
                <Truck className="h-4 w-4 shrink-0 text-gold" />
                <span>Cash on Delivery (Rs. 200 Delivery)</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 shrink-0 text-gold" />
                <span>Pure Amla, Reetha &amp; Shikakai</span>
              </div>
            </div>

            {/* WooCommerce-style Product Meta */}
            <div className="mt-5 space-y-1 text-xs text-stone-500">
              <p>
                <strong className="text-stone-700">SKU:</strong> {product.sku}
              </p>
              <p>
                <strong className="text-stone-700">Size:</strong> {product.size}
              </p>
              <p>
                <strong className="text-stone-700">Category:</strong> {product.category}
              </p>
            </div>
          </div>
        </div>

        {/* WordPress Tab Header Strip */}
        <div className="mt-10 border-b border-stone-300/70">
          <div className="flex gap-6">
            <button
              type="button"
              onClick={() => scrollToSection('description')}
              className="border-b-2 border-gold pb-3 font-serif text-lg font-bold text-[#2C1810]"
            >
              Description
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('reviews')}
              className="border-b-2 border-transparent pb-3 font-serif text-lg font-bold text-blue-600 underline decoration-blue-600 underline-offset-4 hover:text-blue-800"
            >
              Reviews ({totalReviewCount})
            </button>
          </div>
        </div>

        {/* Section 1: Detailed Product Description */}
        <section
          id="description"
          className="mt-6 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-stone-200/70 sm:p-8"
        >
          <h2 className="font-serif text-2xl font-bold text-[#2C1810]">Product Description</h2>
          <div className="mt-4 space-y-4 text-sm leading-relaxed text-stone-700 sm:text-base">
            {(product.fullDescription || [product.description]).map((para, idx) => (
              <p key={idx}>{para}</p>
            ))}
          </div>

          {product.howToUse && (
            <div className="mt-6 rounded-2xl bg-cream/70 p-5">
              <h3 className="font-serif text-lg font-bold text-[#2C1810]">How to Use</h3>
              <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-stone-700">
                {product.howToUse.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            </div>
          )}
        </section>

        {/* Section 2: Add a Review (WordPress / WooCommerce Style) */}
        <section
          id="reviews"
          className="mt-8 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-stone-200/70 sm:p-8"
        >
          <div className="flex flex-col gap-1 border-b border-stone-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="flex items-center gap-2 font-serif text-2xl font-bold text-[#2C1810]">
                <MessageSquarePlus className="h-6 w-6 text-gold" />
                Add a Review
              </h2>
              <p className="mt-1 text-xs text-stone-500 sm:text-sm">
                Share your experience with {product.title}. Required fields are marked *
              </p>
            </div>
            <span className="text-xs font-semibold text-stone-500">
              Your review will be saved &amp; shown below
            </span>
          </div>

          <form onSubmit={handleSubmitReview} className="mt-6 space-y-5">
            {reviewError && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
                {reviewError}
              </div>
            )}

            {reviewSuccess && (
              <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800 sm:text-sm">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                Thank you! Your review has been submitted and saved.
              </div>
            )}

            {/* Star Rating Selector */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone-700">
                Your Rating *
              </label>
              <div className="mt-2 flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((starValue) => {
                  const active = (hoverRating || rating) >= starValue
                  return (
                    <button
                      key={starValue}
                      type="button"
                      onClick={() => setRating(starValue)}
                      onMouseEnter={() => setHoverRating(starValue)}
                      onMouseLeave={() => setHoverRating(0)}
                      className="rounded-md p-1 transition-transform hover:scale-110"
                      aria-label={`Rate ${starValue} out of 5 stars`}
                    >
                      <Star
                        className={[
                          'h-6 w-6 transition-colors',
                          active ? 'fill-gold text-gold' : 'text-stone-300',
                        ].join(' ')}
                      />
                    </button>
                  )
                })}
                <span className="ml-2 text-xs font-semibold text-gold">
                  {RATING_LABELS[hoverRating || rating]}
                </span>
              </div>
            </div>

            {/* Review Comment */}
            <div>
              <label htmlFor="review-comment" className="block text-xs font-semibold uppercase tracking-wider text-stone-700">
                Your Review *
              </label>
              <textarea
                id="review-comment"
                rows={4}
                required
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Write what you loved about this shampoo..."
                className="mt-1.5 w-full rounded-xl border border-stone-200 bg-cream/30 px-4 py-3 text-sm text-[#2C1810] outline-none transition focus:border-gold focus:ring-1 focus:ring-gold"
              />
            </div>

            {/* Name & Email */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="review-name" className="block text-xs font-semibold uppercase tracking-wider text-stone-700">
                  Name *
                </label>
                <input
                  id="review-name"
                  type="text"
                  required
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  placeholder="e.g. Ayesha Khan"
                  className="mt-1.5 w-full rounded-xl border border-stone-200 bg-cream/30 px-4 py-2.5 text-sm text-[#2C1810] outline-none transition focus:border-gold focus:ring-1 focus:ring-gold"
                />
              </div>

              <div>
                <label htmlFor="review-email" className="block text-xs font-semibold uppercase tracking-wider text-stone-700">
                  Email (Optional)
                </label>
                <input
                  id="review-email"
                  type="email"
                  value={authorEmail}
                  onChange={(e) => setAuthorEmail(e.target.value)}
                  placeholder="Your email will not be published"
                  className="mt-1.5 w-full rounded-xl border border-stone-200 bg-cream/30 px-4 py-2.5 text-sm text-[#2C1810] outline-none transition focus:border-gold focus:ring-1 focus:ring-gold"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-gold px-8 py-3 text-sm font-semibold text-white shadow-md transition-transform duration-200 hover:scale-[1.02] hover:bg-[#9A7209] disabled:opacity-60"
            >
              {submitting ? 'Submitting Review...' : 'Submit Review'}
            </button>
          </form>
        </section>

        {/* Section 3: All Customer Reviews (Fetched from Backend) */}
        <section className="mt-8 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-stone-200/70 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-100 pb-4">
            <h2 className="font-serif text-2xl font-bold text-[#2C1810]">
              Customer Reviews ({reviews.length})
            </h2>
            <span className="rounded-full bg-cream px-3 py-1 text-xs font-medium text-stone-600">
              {averageRating ? `${averageRating} / 5 average rating` : 'No ratings yet'}
            </span>
          </div>

          {loadingReviews ? (
            <div className="py-10 text-center text-sm text-stone-500">
              Loading customer reviews...
            </div>
          ) : reviews.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm font-medium text-[#2C1810]">No reviews submitted yet.</p>
              <p className="mt-1 text-xs text-stone-500">
                Be the first to share your thoughts using the Add a Review form above!
              </p>
            </div>
          ) : (
            <div className="mt-6 space-y-4">
              {reviews.map((rev) => (
                <article
                  key={rev.id}
                  className="rounded-2xl border border-stone-200/80 bg-cream/35 p-4 sm:p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gold/15 font-serif text-base font-bold text-gold">
                        {rev.authorName?.charAt(0)?.toUpperCase() || <User className="h-4 w-4" />}
                      </span>
                      <div>
                        <p className="text-sm font-bold text-[#2C1810]">{rev.authorName}</p>
                        <p className="text-[11px] text-stone-500">
                          {new Date(rev.createdAt).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                          })}
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-0.5" aria-label={`${rev.rating} out of 5 stars`}>
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={[
                            'h-4 w-4',
                            i < rev.rating ? 'fill-gold text-gold' : 'text-stone-300',
                          ].join(' ')}
                        />
                      ))}
                    </div>
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-stone-700">{rev.comment}</p>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Related Product */}
        {relatedProducts.length > 0 && (
          <section className="mt-12">
            <h2 className="mb-5 font-serif text-2xl font-bold text-[#2C1810]">
              You May Also Like
            </h2>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              {relatedProducts.map((rel) => (
                <Link
                  key={rel.id}
                  to={`/product/${rel.id}`}
                  className="flex items-center gap-4 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-stone-200/70 transition-all hover:-translate-y-1 hover:shadow-md"
                >
                  <img
                    src={rel.image}
                    alt={rel.title}
                    className="h-24 w-24 shrink-0 rounded-xl object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate font-serif text-lg font-bold text-[#2C1810]">
                      {rel.title}
                    </h3>
                    <p className="mt-0.5 truncate text-xs text-stone-500">{rel.description}</p>
                    <div className="mt-2 flex items-baseline gap-2">
                      <span className="font-bold text-gold">{rel.priceLabel}</span>
                      {rel.originalPriceLabel && (
                        <span className="text-xs text-stone-400 line-through">
                          {rel.originalPriceLabel}
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  )
}

export default ProductDetail

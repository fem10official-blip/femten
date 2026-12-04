import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronLeft, ChevronRight, Star } from 'lucide-react'
import { getProductById, MAIN_PRODUCT } from '../data/product'
import { getFeaturedReviews } from '../services/reviewService'
import { supabase } from '../services/supabaseClient'

const FALLBACK_REVIEWS = [
  {
    id: 'fallback-1',
    authorName: 'Hira Tariq',
    rating: 5,
    comment:
      'Been using it for almost three weeks now. My scalp feels much cleaner without that dry stretchy feeling regular shampoos leave behind.',
    productId: 'fem10-shampoo',
    createdAt: null,
  },
  {
    id: 'fallback-2',
    authorName: 'Zainab Waqar',
    rating: 5,
    comment:
      'Ordered the bundle of three after trying one bottle. Hair fall while combing has noticeably calmed down and the herbal scent is very mild.',
    productId: 'fem10-bundle-of-three',
    createdAt: null,
  },
  {
    id: 'fallback-3',
    authorName: 'Maham Siddiqui',
    rating: 5,
    comment:
      'Honestly surprised how soft my ends stay even without heavy conditioner. Works really well for everyday washes in humid weather.',
    productId: 'fem10-shampoo',
    createdAt: null,
  },
  {
    id: 'fallback-4',
    authorName: 'Nadia Farooq',
    rating: 4,
    comment:
      'Gentle lather and doesn’t weigh down thin hair at all. Delivery to Lahore took two days and packaging arrived intact.',
    productId: 'fem10-shampoo',
    createdAt: null,
  },
]

function formatReviewDate(value) {
  if (!value) return 'Customer Review'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Customer Review'
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

function Testimonials() {
  const sectionRef = useRef(null)
  const trackRef = useRef(null)
  const pausedRef = useRef(false)

  const [visible, setVisible] = useState(false)
  const [reviews, setReviews] = useState(FALLBACK_REVIEWS)
  const [isLiveData, setIsLiveData] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)

  useEffect(() => {
    const node = sectionRef.current
    if (!node) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true)
          observer.disconnect()
        }
      },
      { threshold: 0.1 }
    )

    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    let active = true

    const loadFeatured = async () => {
      const fetched = await getFeaturedReviews(8)
      if (!active) return
      if (Array.isArray(fetched) && fetched.length > 0) {
        setReviews(fetched)
        setIsLiveData(true)
        setActiveIndex(0)
      }
    }

    loadFeatured()

    const onReviewsUpdated = () => {
      loadFeatured()
    }
    window.addEventListener('fem10_reviews_updated', onReviewsUpdated)

    const channel = supabase
      .channel('home-featured-reviews')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'reviews' },
        () => {
          loadFeatured()
        }
      )
      .subscribe()

    return () => {
      active = false
      window.removeEventListener('fem10_reviews_updated', onReviewsUpdated)
      supabase.removeChannel(channel)
    }
  }, [])

  const scrollToSlide = useCallback((index) => {
    const track = trackRef.current
    if (!track) return
    const cards = track.children
    if (!cards || cards.length === 0) return

    const safeIndex = ((index % cards.length) + cards.length) % cards.length
    const targetCard = cards[safeIndex]
    if (!targetCard) return

    const targetLeft = targetCard.offsetLeft - track.offsetLeft
    track.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: 'smooth',
    })
    setActiveIndex(safeIndex)
  }, [])

  const handleNext = useCallback(() => {
    const track = trackRef.current
    if (!track || reviews.length <= 1) return

    const nearEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 16
    if (nearEnd) {
      scrollToSlide(0)
    } else {
      scrollToSlide((activeIndex + 1) % reviews.length)
    }
  }, [activeIndex, reviews.length, scrollToSlide])

  const handlePrev = useCallback(() => {
    if (reviews.length <= 1) return
    if (activeIndex <= 0) {
      scrollToSlide(reviews.length - 1)
    } else {
      scrollToSlide(activeIndex - 1)
    }
  }, [activeIndex, reviews.length, scrollToSlide])

  // Auto-advance slider smoothly every 4.5s while not hovered/touched
  useEffect(() => {
    if (reviews.length <= 1) return
    const timer = window.setInterval(() => {
      if (!pausedRef.current) {
        handleNext()
      }
    }, 4500)
    return () => window.clearInterval(timer)
  }, [handleNext, reviews.length])

  const handleTrackScroll = () => {
    const track = trackRef.current
    if (!track) return
    const cards = Array.from(track.children)
    if (cards.length === 0) return

    let closest = 0
    let minDiff = Infinity
    cards.forEach((card, idx) => {
      const cardOffset = card.offsetLeft - track.offsetLeft
      const diff = Math.abs(track.scrollLeft - cardOffset)
      if (diff < minDiff) {
        minDiff = diff
        closest = idx
      }
    })
    setActiveIndex(closest)
  }

  return (
    <section className="bg-cream">
      {/* Lifestyle banner */}
      <div className="px-3 pt-2 sm:px-6 lg:px-8">
        <div className="relative min-h-[58vh] w-full overflow-hidden rounded-2xl shadow-md sm:min-h-[70vh] sm:rounded-3xl lg:min-h-[78vh]">
          <img
            src="/images/lifestyle/testimonials-hair-shine.png"
            alt="Woman with long shiny healthy hair — Femten shampoo results"
            className="absolute inset-0 h-full w-full object-cover object-[68%_20%] sm:object-[70%_15%] md:object-[72%_12%]"
          />

          {/* Soft wash only on left for text — keep girl/hair clear on the right */}
          <div
            className="pointer-events-none absolute inset-y-0 left-0 w-[55%] bg-gradient-to-r from-cream/80 via-cream/35 to-transparent md:w-[48%]"
            aria-hidden="true"
          />

          <div className="relative z-10 flex h-full min-h-[58vh] max-w-xl flex-col justify-end px-4 pb-10 pt-10 sm:min-h-[70vh] sm:justify-start sm:px-8 sm:pb-24 sm:pt-16 lg:min-h-[78vh] lg:px-12 lg:pt-20">
            <div className="rounded-2xl bg-cream/85 p-4 backdrop-blur-sm sm:bg-cream/70 sm:p-5 md:bg-transparent md:p-0 md:backdrop-blur-none">
              <span className="mb-3 inline-flex w-fit items-center rounded-full bg-cream px-3.5 py-1.5 text-[11px] font-medium text-stone-800 shadow-sm sm:mb-4 sm:text-sm">
                Extra Care, Everyday 🌿
              </span>
              <h2 className="fluid-title font-serif font-bold text-[#2C1810] lg:text-6xl">
                Gentle Today, <span className="text-gold">Healthy</span> Tomorrow
              </h2>
              <p className="mt-3 text-sm text-stone-700 sm:mt-4 sm:text-base md:text-lg">
                Nourished by Nature, Loved by All
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Customer Reviews heading + slider */}
      <div
        ref={sectionRef}
        className="mx-auto max-w-6xl px-4 pb-14 pt-12 sm:px-6 sm:pb-20 sm:pt-16 lg:px-8 lg:pb-24"
        onMouseEnter={() => {
          pausedRef.current = true
        }}
        onMouseLeave={() => {
          pausedRef.current = false
        }}
        onTouchStart={() => {
          pausedRef.current = true
        }}
        onTouchEnd={() => {
          pausedRef.current = false
        }}
      >
        <div
          className={[
            'mb-8 flex flex-col gap-4 transition-all duration-700 sm:mb-10 sm:flex-row sm:items-end sm:justify-between',
            visible ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0',
          ].join(' ')}
        >
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold sm:text-xs">
              {isLiveData ? 'Verified Store Reviews' : 'Real Experiences'}
            </p>
            <h2 className="mt-2 font-serif text-3xl font-bold text-[#2C1810] sm:text-4xl lg:text-5xl">
              Customer <span className="text-gold">Reviews</span>
            </h2>
            <p className="mt-2 max-w-xl text-sm text-stone-600 sm:text-base">
              Honest feedback from customers using Femten in their everyday hair care routine.
            </p>
          </div>

          <div className="flex items-center gap-3 self-start sm:self-end">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous review"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#2C1810]/15 bg-white text-[#2C1810] shadow-xs transition-colors hover:border-gold hover:bg-gold hover:text-white"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next review"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#2C1810]/15 bg-white text-[#2C1810] shadow-xs transition-colors hover:border-gold hover:bg-gold hover:text-white"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Horizontal slider track */}
        <div
          ref={trackRef}
          onScroll={handleTrackScroll}
          className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth pb-3 sm:gap-6"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {reviews.map((item, index) => {
            const reviewedProduct = getProductById(item.productId) || MAIN_PRODUCT
            const ratingCount = Math.max(1, Math.min(5, Number(item.rating) || 5))
            const initial = (item.authorName || 'F').trim().charAt(0).toUpperCase()

            return (
              <article
                key={item.id || `${item.authorName}-${index}`}
                className={[
                  'flex w-[86%] shrink-0 snap-start flex-col justify-between rounded-2xl bg-white p-6 shadow-md ring-1 ring-stone-200/70 transition-all duration-700 ease-out sm:w-[calc(50%-0.75rem)] lg:w-[calc(44%-0.75rem)]',
                  visible ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0',
                ].join(' ')}
                style={{ transitionDelay: visible ? `${Math.min(index, 3) * 100}ms` : '0ms' }}
              >
                <div>
                  <div className="mb-4 flex items-center justify-between gap-2">
                    <div className="flex gap-1" aria-label={`${ratingCount} out of 5 stars`}>
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={[
                            'h-4 w-4',
                            i < ratingCount ? 'fill-gold text-gold' : 'text-stone-300',
                          ].join(' ')}
                          aria-hidden="true"
                        />
                      ))}
                    </div>
                    <span className="text-[11px] font-medium text-stone-400">
                      {formatReviewDate(item.createdAt)}
                    </span>
                  </div>

                  <blockquote className="text-sm leading-relaxed text-stone-700 sm:text-[0.95rem]">
                    &ldquo;{item.comment}&rdquo;
                  </blockquote>
                </div>

                <div className="mt-6 flex items-center justify-between gap-3 border-t border-stone-100 pt-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gold/15 font-serif text-sm font-bold text-gold">
                      {initial}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#2C1810]">
                        {item.authorName}
                      </p>
                      <Link
                        to={`/product/${reviewedProduct.id}`}
                        className="block truncate text-xs text-stone-500 transition-colors hover:text-gold"
                      >
                        {reviewedProduct.title}
                      </Link>
                    </div>
                  </div>
                </div>
              </article>
            )
          })}
        </div>

        {/* Slider dots & write review link */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2" role="tablist" aria-label="Customer review slides">
            {reviews.map((item, idx) => (
              <button
                key={item.id || idx}
                type="button"
                role="tab"
                aria-selected={activeIndex === idx}
                aria-label={`Show review ${idx + 1}`}
                onClick={() => scrollToSlide(idx)}
                className={[
                  'h-2 rounded-full transition-all duration-300',
                  activeIndex === idx ? 'w-7 bg-gold' : 'w-2 bg-[#2C1810]/20 hover:bg-gold/50',
                ].join(' ')}
              />
            ))}
          </div>

          <Link
            to="/product/fem10-shampoo"
            className="text-xs font-semibold uppercase tracking-wider text-gold underline underline-offset-4 transition-colors hover:text-[#2C1810] sm:text-sm"
          >
            Write or Read All Reviews
          </Link>
        </div>
      </div>
    </section>
  )
}

export default Testimonials

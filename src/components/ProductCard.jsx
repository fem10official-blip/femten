import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Star } from 'lucide-react'
import { useCart } from '../context/CartContext'

function ProductCard({
  id,
  image,
  title,
  description,
  price,
  priceLabel,
  priceValue,
  originalPriceLabel,
  badge,
  reviewCount = 0,
}) {
  const { addToCart, buyNow } = useCart()
  const [added, setAdded] = useState(false)

  const numericPrice = priceValue ?? (typeof price === 'number' ? price : Number(String(price).replace(/[^\d]/g, '')))
  const displayPrice = priceLabel ?? (typeof price === 'string' ? price : `Rs. ${price}`)

  const product = {
    id: id || title,
    title,
    description,
    price: numericPrice,
    priceLabel: displayPrice,
    image,
  }

  const productUrl = `/product/${encodeURIComponent(product.id)}`

  const handleAdd = (e) => {
    const rect = e.currentTarget.getBoundingClientRect()
    addToCart(product, 1, rect)
    setAdded(true)
    window.setTimeout(() => setAdded(false), 1800)
  }

  return (
    <article className="relative flex flex-col overflow-hidden rounded-2xl bg-white shadow-md transition-all duration-300 hover:-translate-y-2 hover:shadow-xl">
      {badge && (
        <span className="absolute right-3 top-3 z-10 rounded-full bg-gold px-3 py-1 text-xs font-bold text-white shadow-md">
          {badge}
        </span>
      )}
      <Link to={productUrl} className="block aspect-square overflow-hidden rounded-t-2xl">
        <img
          src={image}
          alt={title}
          className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
        />
      </Link>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <Link to={productUrl} className="hover:text-gold transition-colors">
          <h3 className="text-lg font-bold text-[#2C1810] sm:text-xl">{title}</h3>
        </Link>
        <p className="mt-1 text-sm text-stone-500">{description}</p>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <div className="flex gap-0.5" aria-label="5 out of 5 stars">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star key={i} className="h-4 w-4 fill-gold text-gold" aria-hidden="true" />
            ))}
          </div>
          <Link
            to={`${productUrl}#reviews`}
            className="text-xs font-medium text-blue-600 underline decoration-blue-600 underline-offset-2 hover:text-blue-800"
          >
            ({reviewCount} {reviewCount === 1 ? 'review' : 'reviews'})
          </Link>
        </div>

        <div className="mt-4 flex items-baseline gap-2">
          <p className="text-xl font-bold text-[#2C1810]">{displayPrice}</p>
          {originalPriceLabel && (
            <span className="text-sm text-stone-400 line-through">{originalPriceLabel}</span>
          )}
        </div>

        <div className="mt-4 flex flex-col gap-2">
          <button
            type="button"
            onClick={handleAdd}
            className="w-full rounded-full bg-gold py-3 text-sm font-semibold text-white shadow-sm transition-transform duration-200 hover:scale-105"
          >
            {added ? 'Added!' : 'Add to Cart'}
          </button>
          <button
            type="button"
            onClick={() => buyNow(product)}
            className="w-full rounded-full border-2 border-gold py-3 text-sm font-semibold text-gold transition-transform duration-200 hover:scale-105 hover:bg-gold hover:text-white"
          >
            Buy Now
          </button>
        </div>
      </div>
    </article>
  )
}

export default ProductCard

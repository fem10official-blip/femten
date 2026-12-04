export const WHATSAPP_NUMBER = '923296000673'
export const DELIVERY_FEE = 200

export const MAIN_PRODUCT = {
  id: 'fem10-shampoo',
  title: 'Extra Gentle Daily Shampoo',
  description: 'Infused with Amla, Reetha, Shikakai',
  shortDescription:
    'A quiet daily cleanse powered by Amla, Reetha, and Shikakai. Formulated with pure botanicals to nourish your scalp and solve 7 everyday hair concerns gently.',
  fullDescription: [
    'Femten Extra Gentle Daily Shampoo blends centuries-old botanical wisdom with a lightweight, everyday-safe cleanse. Infused with pure Amla, Reetha, and Shikakai extracts, it removes dirt and buildup without stripping your hair’s natural moisture barrier.',
    'Designed to target 7 common hair problems — Frizziness, Dullness, Dryness, Rough Hair Texture, Slow Hair Growth, Hair Breakage, and Split Ends — each wash leaves your hair softer, stronger, and naturally luminous from root to tip.',
  ],
  highlights: [
    'Gentle everyday cleansing formula',
    'Enriched with Amla, Reetha & Shikakai',
    'Targets 7 Hair Problems in 1 bottle',
    'Safe for daily use & all hair types',
  ],
  howToUse: [
    'Wet your hair thoroughly with warm water to open the cuticle.',
    'Massage a small amount of Femten shampoo gently into your scalp for 1–2 minutes.',
    'Rinse well and enjoy soft, light, naturally radiant hair.',
  ],
  category: 'Daily Hair Care',
  sku: 'FEM10-SHAMPOO-01',
  size: '200 ml Bottle',
  price: 525,
  priceLabel: 'Rs. 525',
  image: '/images/product/product.jpg',
  gallery: [
    '/images/product/product.jpg',
    '/images/lifestyle/ritual-wet.jpg',
    '/images/product/product-model-giant-bottle.jpg',
  ],
}

export const BUNDLE_PRODUCT = {
  id: 'fem10-bundle-of-three',
  title: 'Bundle of Three (Pack of 3)',
  description: 'Special Savings Offer — 3x Extra Gentle Daily Shampoo bottles',
  shortDescription:
    'Stock up on your daily hair care ritual and save Rs. 476. Includes three full-size bottles of Femten Extra Gentle Daily Shampoo infused with Amla, Reetha & Shikakai.',
  fullDescription: [
    'The Femten Bundle of Three is ideal for families or anyone committed to consistent, natural hair transformation. You get 3 full-size bottles of our Extra Gentle Daily Shampoo for just Rs. 1,099 instead of Rs. 1,575.',
    'With regular daily washes powered by Amla, Reetha, and Shikakai, you experience visible improvement across frizz control, moisture balance, texture smoothness, breakage defense, split-end care, natural shine, and healthier hair growth.',
  ],
  highlights: [
    'Includes 3 Full-Size Shampoo Bottles',
    'Instant Savings of Rs. 476 (Only Rs. 366/bottle)',
    'Enriched with Amla, Reetha & Shikakai',
    'Gentle & Nourishing for Daily Family Use',
  ],
  howToUse: [
    'Wet your hair thoroughly with warm water to open the cuticle.',
    'Massage a small amount of Femten shampoo gently into your scalp for 1–2 minutes.',
    'Rinse well and enjoy soft, light, naturally radiant hair every day.',
  ],
  category: 'Value Bundles',
  sku: 'FEM10-BUNDLE-03',
  size: '3 × 200 ml Bottles',
  price: 1099,
  priceLabel: 'Rs. 1,099',
  originalPrice: 1575,
  originalPriceLabel: 'Rs. 1,575',
  badge: 'Save Rs. 476',
  image: '/images/product/product-group(3).jpg',
  gallery: [
    '/images/product/product-group(3).jpg',
    '/images/product/product.jpg',
    '/images/product/product-model-giant-bottle.jpg',
  ],
}

export const PRODUCTS = [MAIN_PRODUCT, BUNDLE_PRODUCT]

export function getProductById(id) {
  return PRODUCTS.find((item) => item.id === id) || null
}

export function buildWhatsAppUrl(message) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`
}

export function openWhatsAppOrder(items) {
  const lines = items.map(
    (item) => `• ${item.title} x${item.quantity} — Rs. ${item.price * item.quantity}`
  )
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const deliveryFee = items.length > 0 ? DELIVERY_FEE : 0
  const total = subtotal + deliveryFee
  const message = [
    'Hello Femten! I want to place an order:',
    '',
    ...lines,
    '',
    `Subtotal: Rs. ${subtotal}`,
    `Delivery Charges: Rs. ${deliveryFee}`,
    `Total: Rs. ${total}`,
    '',
    'Please confirm availability. Thank you!',
  ].join('\n')

  window.open(buildWhatsAppUrl(message), '_blank', 'noopener,noreferrer')
}

export function openWhatsAppBuyNow(product, quantity = 1) {
  openWhatsAppOrder([{ ...product, quantity }])
}

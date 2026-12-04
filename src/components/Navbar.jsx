import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { ShoppingBag } from 'lucide-react'
import { useCart } from '../context/CartContext'

const navLinks = [
  { to: '/', label: 'Home' },
  { to: '/shop', label: 'Shop' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
]

function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [cartBounce, setCartBounce] = useState(false)
  const { totalItems, openCart } = useCart()
  const { pathname } = useLocation()

  useEffect(() => {
    let timer
    const onCartLanded = () => {
      setCartBounce(true)
      window.clearTimeout(timer)
      timer = window.setTimeout(() => setCartBounce(false), 380)
    }
    window.addEventListener('fem10_cart_landed', onCartLanded)
    return () => {
      window.removeEventListener('fem10_cart_landed', onCartLanded)
      window.clearTimeout(timer)
    }
  }, [])

  // Cream pages need solid nav; only Home hero gets transparent cream-on-dark links
  const solidNav = scrolled || menuOpen || pathname !== '/'

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [menuOpen])

  const linkClass = ({ isActive }) =>
    [
      'rounded-full px-4 py-1.5 text-sm font-medium tracking-wide transition-all duration-200 lg:px-5',
      isActive
        ? 'bg-white text-[#141414] font-semibold shadow-sm'
        : 'text-[#1C1A17]/85 hover:bg-white/45 hover:text-[#141414]',
    ].join(' ')

  const iconBtnClass =
    'relative inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#1B1A18]/95 text-cream shadow-[0_10px_25px_-8px_rgba(20,20,20,0.45)] ring-1 ring-white/10 backdrop-blur-md transition-all duration-300 hover:bg-[#2A2824] hover:text-gold'

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-0 z-50 safe-pt">
        <nav className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-3 pt-2.5 sm:px-6 sm:pt-3.5 lg:px-8">
          <Link
            to="/"
            className={[
              'pointer-events-auto group flex shrink-0 items-center rounded-full px-3 py-1 backdrop-blur-md transition-all duration-300',
              solidNav
                ? 'bg-cream/90 shadow-md ring-1 ring-stone-900/10'
                : 'bg-[#1B1A18]/75 shadow-md ring-1 ring-white/10',
            ].join(' ')}
            onClick={() => setMenuOpen(false)}
          >
            <img
              src="/logo/fem10logo.png"
              alt="Femten"
              className="h-9 max-h-11 w-auto max-w-[8.5rem] object-contain sm:h-10 md:h-10 md:max-w-[10rem]"
            />
          </Link>

          {/* Floating Figma-style nested pill navbar */}
          <div className="pointer-events-auto hidden items-center rounded-full bg-[#1B1A18]/95 p-1.5 shadow-[0_14px_35px_-10px_rgba(20,20,20,0.5)] ring-1 ring-white/10 backdrop-blur-md md:flex">
            <div className="flex items-center gap-0.5 rounded-full bg-[#BDBAB4] p-1">
              {navLinks.map((link) => (
                <NavLink key={link.to} to={link.to} end={link.to === '/'} className={linkClass}>
                  {link.label}
                </NavLink>
              ))}
              <Link
                to="/shop"
                className="ml-0.5 inline-flex items-center rounded-full bg-[#141414] px-4 py-1.5 text-sm font-semibold text-white shadow-sm transition-colors duration-200 hover:bg-gold lg:px-5"
              >
                Shop Now
              </Link>
            </div>
          </div>

          <div className="pointer-events-auto flex items-center gap-2 sm:gap-2.5">
            <button
              id="navbar-cart-button"
              type="button"
              onClick={openCart}
              className={`${iconBtnClass} ${cartBounce ? 'scale-125 text-gold ring-gold/60' : 'scale-100'}`}
              aria-label={`Open cart${totalItems ? `, ${totalItems} items` : ''}`}
            >
              <ShoppingBag className="h-5 w-5" />
              {totalItems > 0 && (
                <span
                  className={`absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-gold px-1 text-[10px] font-bold text-white transition-transform duration-300 ${
                    cartBounce ? 'scale-125' : 'scale-100'
                  }`}
                >
                  {totalItems}
                </span>
              )}
            </button>

            <button
              type="button"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#1B1A18]/95 text-cream shadow-[0_10px_25px_-8px_rgba(20,20,20,0.45)] ring-1 ring-white/10 backdrop-blur-md transition-colors hover:text-gold md:hidden"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((open) => !open)}
            >
              {menuOpen ? (
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              )}
            </button>
          </div>
        </nav>
      </header>

      {/* Mobile drawer */}
      <div
        className={[
          'fixed inset-0 z-40 md:hidden transition-opacity duration-300',
          menuOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0',
        ].join(' ')}
      >
        <button
          type="button"
          className="absolute inset-0 bg-black/40"
          aria-label="Close menu overlay"
          onClick={() => setMenuOpen(false)}
        />
        <aside
          className={[
            'absolute right-0 top-0 flex h-full w-[min(20rem,88vw)] flex-col bg-cream shadow-xl transition-transform duration-300 ease-out safe-pb',
            menuOpen ? 'translate-x-0' : 'translate-x-full',
          ].join(' ')}
        >
          <div className="flex items-center justify-between border-b border-stone-200 px-5 py-4 safe-pt">
            <img
              src="/logo/fem10logo.png"
              alt="Femten"
              className="h-9 w-auto object-contain"
            />
            <button
              type="button"
              className="inline-flex h-11 w-11 items-center justify-center rounded-md text-stone-800"
              aria-label="Close menu"
              onClick={() => setMenuOpen(false)}
            >
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          <nav className="flex flex-1 flex-col gap-1 overflow-y-auto px-3 py-4">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  [
                    'rounded-xl px-4 py-3.5 text-lg font-medium transition-colors',
                    isActive ? 'bg-gold/10 text-gold' : 'text-stone-800 hover:bg-stone-100',
                  ].join(' ')
                }
              >
                {link.label}
              </NavLink>
            ))}
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false)
                openCart()
              }}
              className="mt-2 rounded-xl px-4 py-3.5 text-left text-lg font-medium text-stone-800 hover:bg-stone-100"
            >
              Cart ({totalItems})
            </button>
          </nav>
          <div className="border-t border-stone-200 p-4">
            <Link
              to="/shop"
              onClick={() => setMenuOpen(false)}
              className="flex min-h-12 items-center justify-center rounded-full bg-gold px-5 py-3 text-center text-sm font-semibold text-white transition-transform duration-200 active:scale-[0.98]"
            >
              Shop Now
            </Link>
          </div>
        </aside>
      </div>
    </>
  )
}

export default Navbar

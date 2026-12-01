import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'

export function Layout() {
  const { user, profile, isAdmin, loading, signOut } = useAuth()
  const { itemCount, cartCue } = useCart()
  const { pathname } = useLocation()
  const isLanding = pathname === '/'
  const [navOpen, setNavOpen] = useState(false)
  const [cartCueOn, setCartCueOn] = useState(false)

  useEffect(() => {
    setNavOpen(false)
  }, [pathname])

  useEffect(() => {
    if (!cartCue) return
    setCartCueOn(true)
    if (typeof window !== 'undefined' && window.matchMedia('(max-width: 860px)').matches) {
      setNavOpen(true)
    }
    const id = window.setTimeout(() => setCartCueOn(false), 2800)
    return () => window.clearTimeout(id)
  }, [cartCue])

  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="site-header__bar">
          <NavLink to="/" className="brand" aria-label="Bodega COCOA USFQ">
            <img
              className="brand__lockup"
              src="/logo-cocoa-lockup-440.png"
              srcSet="/logo-cocoa-lockup-440.png 440w, /logo-cocoa-lockup.png 898w"
              sizes="(max-width: 720px) 160px, 220px"
              alt=""
              width={220}
              height={55}
              decoding="async"
            />
          </NavLink>
          <div className="site-header__actions">
            <button
              type="button"
              className="nav-toggle"
              aria-expanded={navOpen}
              aria-controls="site-nav"
              onClick={() => setNavOpen((open) => !open)}
            >
              {navOpen ? 'Cerrar' : 'Menú'}
            </button>
            <nav
              id="site-nav"
              className={navOpen ? 'nav nav--open' : 'nav'}
              aria-label="Principal"
              onClick={() => setNavOpen(false)}
            >
              <NavLink to="/" end>
                Inicio
              </NavLink>
              <NavLink to="/catalogo">Catálogo</NavLink>
              <NavLink to="/kits">Kits</NavLink>
              <NavLink
                to="/carrito"
                className={({ isActive }) =>
                  [
                    'nav-cart',
                    isActive ? 'active' : '',
                    cartCueOn ? 'nav-cart--cue' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')
                }
              >
                <span className="nav-cart__label">
                  Carrito{itemCount > 0 ? ` (${itemCount})` : ''}
                </span>
                {cartCueOn && (
                  <span className="nav-cart__hint" aria-live="polite">
                    Siguiente paso
                  </span>
                )}
              </NavLink>
              {user && <NavLink to="/mis-reservas">Mis reservas</NavLink>}
              {isAdmin && <NavLink to="/admin">Administración</NavLink>}
              {!loading && !user && <NavLink to="/login">Entrar</NavLink>}
              {user && (
                <button
                  type="button"
                  className="nav-btn"
                  onClick={() => void signOut()}
                  title={profile?.email ?? undefined}
                  aria-label={
                    profile?.email
                      ? `Cerrar sesión (${profile.email})`
                      : 'Cerrar sesión'
                  }
                >
                  Cerrar sesión
                </button>
              )}
            </nav>
          </div>
        </div>
      </header>
      <main className={isLanding ? 'site-main site-main--flush' : 'site-main'}>
        <Outlet />
      </main>
      <footer className="site-footer">
        Bodega COCOA USFQ · Grupo 1
        {profile ? ` · ${profile.full_name ?? profile.email}` : ''}
      </footer>
    </div>
  )
}

import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'

export function Layout() {
  const { user, profile, isAdmin, loading, signOut } = useAuth()
  const { itemCount } = useCart()
  const { pathname } = useLocation()
  const isLanding = pathname === '/'
  const [navOpen, setNavOpen] = useState(false)

  useEffect(() => {
    setNavOpen(false)
  }, [pathname])

  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="site-header__inner">
          <NavLink to="/" className="brand" aria-label="Bodega COCOA USFQ">
            <img
              className="brand__mark"
              src="/logo-cocoa.svg"
              alt=""
              width={40}
              height={40}
            />
            <span className="brand__text">
              <span className="brand__bodega">Bodega</span>
              <span className="brand__cocoa">COCOA</span>
              <span className="brand__usfq">USFQ</span>
            </span>
          </NavLink>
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
            <NavLink to="/carrito">
              Carrito{itemCount > 0 ? ` (${itemCount})` : ''}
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

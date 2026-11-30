import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'

export function Layout() {
  const { user, profile, isAdmin, loading, signOut } = useAuth()
  const { itemCount } = useCart()

  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="site-header__inner">
          <NavLink to="/" className="brand" aria-label="Bodega COCOA USFQ">
            <span className="brand__bodega">Bodega</span>
            <span className="brand__cocoa">COCOA</span>
            <span className="brand__usfq">USFQ</span>
          </NavLink>
          <nav className="nav" aria-label="Principal">
            <NavLink to="/" end>
              Catálogo
            </NavLink>
            <NavLink to="/kits">Kits</NavLink>
            <NavLink to="/carrito">
              Carrito{itemCount > 0 ? ` (${itemCount})` : ''}
            </NavLink>
            {user && (
              <NavLink to="/mis-reservas">Mis reservas</NavLink>
            )}
            {isAdmin && <NavLink to="/admin">Administración</NavLink>}
            {!loading && !user && <NavLink to="/login">Entrar</NavLink>}
            {user && (
              <button
                type="button"
                className="nav-btn"
                onClick={() => void signOut()}
                title={profile?.email ?? ''}
              >
                Salir
              </button>
            )}
          </nav>
        </div>
      </header>
      <main className="site-main">
        <Outlet />
      </main>
      <footer className="site-footer">
        Bodega COCOA USFQ · Grupo 1
        {profile ? ` · ${profile.full_name ?? profile.email}` : ''}
      </footer>
    </div>
  )
}

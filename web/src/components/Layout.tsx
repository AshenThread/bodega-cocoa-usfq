import { NavLink, Outlet } from 'react-router-dom'

export function Layout() {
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
          </nav>
        </div>
      </header>
      <main className="site-main">
        <Outlet />
      </main>
      <footer className="site-footer">
        Bodega COCOA USFQ · Demo de catálogo · Grupo 1
      </footer>
    </div>
  )
}

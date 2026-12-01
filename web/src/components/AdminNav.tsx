import { NavLink } from 'react-router-dom'

const LINKS = [
  { to: '/admin', end: true, label: 'Pedidos' },
  { to: '/admin/inventario', end: false, label: 'Inventario' },
] as const

export function AdminNav() {
  return (
    <nav className="admin-nav" aria-label="Secciones de administración">
      {LINKS.map((link) => (
        <NavLink
          key={link.to}
          to={link.to}
          end={link.end}
          className={({ isActive }) =>
            isActive ? 'admin-nav__link admin-nav__link--active' : 'admin-nav__link'
          }
        >
          {link.label}
        </NavLink>
      ))}
    </nav>
  )
}

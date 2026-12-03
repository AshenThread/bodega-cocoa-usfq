import { NavLink } from 'react-router-dom'

const LINKS = [
  { to: '/admin', end: true, label: 'Pedidos' },
  { to: '/admin/inventario', end: false, label: 'Inventario' },
  { to: '/admin/catalogo', end: false, label: 'Catálogo' },
  { to: '/admin/kits', end: false, label: 'Kits' },
  { to: '/admin/usuarios', end: false, label: 'Usuarios' },
] as const

const STEPS = [
  ['Pedidos', 'Aprueba o rechaza. En Editar reserva puedes quitar un equipo, agregar otro o cambiar uno por otro. RETIRO es cuándo se lo llevan. DEVOLUCIÓN es cuándo lo traen.'],
  ['Inventario', 'Marca cada unidad: disponible, ocupada, en reparación, dañada o extraviada. La nota es para el equipo de la bodega.'],
  ['Catálogo', 'Producto nuevo, o una unidad más dentro de un producto que ya existe. La foto es del modelo, una sola para todas sus unidades.'],
  ['Kits', 'Arma el conjunto, suma o quita piezas, cambia la foto o desármalo. Desarmado deja de salir para el estudiante.'],
  ['Usuarios', 'Cambia el rol o bloquea una cuenta, con razón. Si no pones otro plazo, son 7 días. Tu propia cuenta no se bloquea aquí.'],
] as const

export function AdminNav() {
  return (
    <div className="admin-bar">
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
      <details className="admin-guide">
        <summary>Guía</summary>
        <ol>
          {STEPS.map(([title, text]) => (
            <li key={title}>
              <strong>{title}.</strong> {text}
            </li>
          ))}
        </ol>
      </details>
    </div>
  )
}

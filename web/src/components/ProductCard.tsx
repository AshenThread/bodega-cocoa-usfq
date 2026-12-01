import { Link } from 'react-router-dom'
import type { CatalogItem } from '../types/catalog'

type Props = {
  item: CatalogItem
}

export function ProductCard({ item }: Props) {
  return (
    <Link to={`/producto/${item.slug}`} className="card">
      <div className="card__media">
        {item.image_url ? (
          <img src={item.image_url} alt={item.name} loading="lazy" />
        ) : (
          <div className="card__placeholder">Sin foto</div>
        )}
      </div>
      <div className="card__body">
        <span className="card__category">{item.category ?? 'Sin categoría'}</span>
        <h2 className="card__title">{item.name}</h2>
        <div className="card__stats">
          {item.serialized_units > 0 && (
            <span className="badge badge--success">
              {item.serialized_units} unidad{item.serialized_units === 1 ? '' : 'es'}
            </span>
          )}
          {item.stock_units > 0 && (
            <span className="badge badge--muted">
              Existencias {item.stock_units}
            </span>
          )}
          {item.serialized_units === 0 && item.stock_units === 0 && (
            <span className="badge badge--warning">Sin unidades libres</span>
          )}
        </div>
        <span className="card__cta">
          Ver disponibilidad
          <span className="card__cta-mark" aria-hidden="true">
            →
          </span>
        </span>
      </div>
    </Link>
  )
}

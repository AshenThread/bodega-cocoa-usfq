import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { StatusBadge } from '../components/StatusBadge'
import { supabase } from '../lib/supabase'
import type { AssetUnit, CatalogItem, StockItem } from '../types/catalog'

export function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>()
  const [product, setProduct] = useState<CatalogItem | null>(null)
  const [assets, setAssets] = useState<AssetUnit[]>([])
  const [stock, setStock] = useState<StockItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!slug) return
    let cancelled = false

    async function load() {
      setLoading(true)
      setError(null)

      const { data: catalogRow, error: catalogError } = await supabase
        .from('v_catalogo')
        .select('*')
        .eq('slug', slug)
        .maybeSingle()

      if (cancelled) return

      if (catalogError) {
        setError(catalogError.message)
        setLoading(false)
        return
      }

      if (!catalogRow) {
        setError('Producto no encontrado')
        setProduct(null)
        setLoading(false)
        return
      }

      const item = catalogRow as CatalogItem
      setProduct(item)

      const [{ data: assetRows, error: assetError }, { data: stockRows, error: stockError }] =
        await Promise.all([
          supabase
            .from('assets')
            .select('id, name, serial_number, status, notes')
            .eq('product_id', item.id)
            .neq('status', 'baja')
            .order('name'),
          supabase
            .from('stock_items')
            .select('id, name, quantity, notes')
            .eq('product_id', item.id)
            .order('name'),
        ])

      if (cancelled) return

      if (assetError || stockError) {
        setError(assetError?.message ?? stockError?.message ?? 'Error al cargar unidades')
      } else {
        setAssets((assetRows ?? []) as AssetUnit[])
        setStock((stockRows ?? []) as StockItem[])
      }
      setLoading(false)
    }

    void load()
    return () => {
      cancelled = true
    }
  }, [slug])

  if (loading) return <div className="state-block">Cargando producto…</div>
  if (error) {
    return (
      <div className="state-block state-block--error">
        <p>{error}</p>
        <p>
          <Link to="/" className="btn btn--ghost">
            Volver al catálogo
          </Link>
        </p>
      </div>
    )
  }
  if (!product) return null

  return (
    <>
      <p className="meta-row">
        <Link to="/">← Catálogo</Link>
        <span>·</span>
        <span>{product.category ?? 'Sin categoría'}</span>
      </p>

      <article className="detail">
        <div className="detail__media">
          {product.image_url ? (
            <img src={product.image_url} alt={product.name} />
          ) : (
            <div className="detail__placeholder">Sin foto</div>
          )}
        </div>

        <div className="detail__content">
          <h1>{product.name}</h1>
          <div className="detail__meta">
            {product.vendor && (
              <span className="badge badge--muted">{product.vendor}</span>
            )}
            {product.model_number && (
              <span className="badge badge--muted">{product.model_number}</span>
            )}
            {product.serialized_units > 0 && (
              <span className="badge badge--success">
                {product.serialized_units} disponibles
              </span>
            )}
            {product.stock_units > 0 && (
              <span className="badge badge--muted">
                Stock {product.stock_units}
              </span>
            )}
          </div>

          {product.description ? (
            <p className="detail__desc">{product.description}</p>
          ) : (
            <p className="detail__desc">Sin descripción en el catálogo demo.</p>
          )}

          {assets.length > 0 && (
            <>
              <h2 className="section-title">Unidades con serie</h2>
              <ul className="unit-list">
                {assets.map((unit) => (
                  <li key={unit.id} className="unit-item">
                    <div>
                      <div className="unit-item__name">{unit.name}</div>
                      <div className="unit-item__serial">
                        {unit.serial_number
                          ? `Serie ${unit.serial_number}`
                          : `ID ${unit.id}`}
                        {unit.status === 'mantenimiento' && unit.notes
                          ? ` · ${unit.notes}`
                          : ''}
                      </div>
                    </div>
                    <StatusBadge status={unit.status} />
                  </li>
                ))}
              </ul>
            </>
          )}

          {stock.length > 0 && (
            <>
              <h2 className="section-title">Stock por cantidad</h2>
              <ul className="unit-list">
                {stock.map((row) => (
                  <li key={row.id} className="unit-item">
                    <div>
                      <div className="unit-item__name">{row.name}</div>
                      {row.notes && (
                        <div className="unit-item__serial">{row.notes}</div>
                      )}
                    </div>
                    <span className="badge badge--muted">Cantidad {row.quantity}</span>
                  </li>
                ))}
              </ul>
            </>
          )}

          {assets.length === 0 && stock.length === 0 && (
            <p className="detail__desc">Este producto no tiene unidades visibles.</p>
          )}
        </div>
      </article>
    </>
  )
}

import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { StatusBadge } from '../components/StatusBadge'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import {
  assetStatusHint,
  isReservableAssetStatus,
} from '../lib/assetStatus'
import { supabase } from '../lib/supabase'
import type { AssetUnit, CatalogItem, StockItem } from '../types/catalog'

export function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>()
  const { user } = useAuth()
  const { addLine } = useCart()
  const [product, setProduct] = useState<CatalogItem | null>(null)
  const [assets, setAssets] = useState<AssetUnit[]>([])
  const [stock, setStock] = useState<StockItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [actionMsg, setActionMsg] = useState<string | null>(null)
  const [busyKey, setBusyKey] = useState<string | null>(null)

  async function handleAddAsset(unit: AssetUnit) {
    if (!product) return
    if (!user) {
      setActionMsg('Inicia sesión para reservar.')
      return
    }
    if (!isReservableAssetStatus(unit.status)) {
      setActionMsg('Solo se pueden agregar unidades disponibles.')
      return
    }
    setBusyKey(`a-${unit.id}`)
    setActionMsg(null)
    const result = await addLine({
      kind: 'asset',
      assetId: unit.id,
      productId: product.id,
      label: `${unit.name}${unit.serial_number ? ` · ${unit.serial_number}` : ` · ID ${unit.id}`}`,
    })
    setBusyKey(null)
    setActionMsg(result ?? 'Agregado al carrito.')
  }

  async function handleAddStock(row: StockItem) {
    if (!product) return
    if (!user) {
      setActionMsg('Inicia sesión para reservar.')
      return
    }
    if (row.quantity < 1) {
      setActionMsg('Sin existencias disponibles.')
      return
    }
    setBusyKey(`s-${row.id}`)
    setActionMsg(null)
    const result = await addLine({
      kind: 'stock',
      stockItemId: row.id,
      productId: product.id,
      label: row.name,
      quantity: 1,
    })
    setBusyKey(null)
    setActionMsg(result ?? 'Agregado al carrito.')
  }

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
          <Link to="/catalogo" className="btn btn--secondary">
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
        <Link to="/catalogo">← Catálogo</Link>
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
                Existencias {product.stock_units}
              </span>
            )}
          </div>

          {product.description ? (
            <p className="detail__desc">{product.description}</p>
          ) : (
            <p className="detail__desc">
              Sin descripción en el catálogo de demostración.
            </p>
          )}

          {actionMsg && (
            <p
              className={`form-msg ${actionMsg.includes('Agregado') ? 'form-msg--info' : 'form-msg--error'}`}
            >
              {actionMsg}{' '}
              {actionMsg.includes('Agregado') && (
                <Link to="/carrito">Ver carrito</Link>
              )}
              {actionMsg.includes('Inicia sesión') && (
                <Link to="/login">Entrar</Link>
              )}
            </p>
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
                        {assetStatusHint(unit.status, unit.notes)
                          ? ` · ${assetStatusHint(unit.status, unit.notes)}`
                          : ''}
                      </div>
                    </div>
                    <div className="unit-item__actions">
                      <StatusBadge status={unit.status} />
                      <button
                        type="button"
                        className="btn btn--primary"
                        disabled={
                          !isReservableAssetStatus(unit.status) ||
                          busyKey === `a-${unit.id}`
                        }
                        onClick={() => void handleAddAsset(unit)}
                        title={
                          isReservableAssetStatus(unit.status)
                            ? undefined
                            : assetStatusHint(unit.status, unit.notes) ||
                              'Unidad no disponible'
                        }
                      >
                        {isReservableAssetStatus(unit.status) ? (
                          <>
                            Reservar equipo
                            <span className="btn__mark" aria-hidden="true">
                              →
                            </span>
                          </>
                        ) : unit.status === 'ocupado' ? (
                          'Ocupado'
                        ) : (
                          'No disponible'
                        )}
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </>
          )}

          {stock.length > 0 && (
            <>
              <h2 className="section-title">Existencias por cantidad</h2>
              <ul className="unit-list">
                {stock.map((row) => (
                  <li key={row.id} className="unit-item">
                    <div>
                      <div className="unit-item__name">{row.name}</div>
                      {row.notes && (
                        <div className="unit-item__serial">{row.notes}</div>
                      )}
                    </div>
                    <div className="unit-item__actions">
                      <span className="badge badge--muted">
                        Cantidad {row.quantity}
                      </span>
                      <button
                        type="button"
                        className="btn btn--primary"
                        disabled={row.quantity < 1 || busyKey === `s-${row.id}`}
                        onClick={() => void handleAddStock(row)}
                      >
                        {row.quantity < 1 ? (
                          'Sin existencias'
                        ) : (
                          <>
                            Reservar equipo
                            <span className="btn__mark" aria-hidden="true">
                              →
                            </span>
                          </>
                        )}
                      </button>
                    </div>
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

import { useEffect, useMemo, useState } from 'react'
import { StatusBadge } from './StatusBadge'
import {
  assetStatusHint,
  isReservableAssetStatus,
} from '../lib/assetStatus'
import { supabase } from '../lib/supabase'
import type { AssetUnit, CatalogItem, KitRow, StockItem } from '../types/catalog'
import type { OrderItem } from '../types/orders'

type Props = {
  orderId: string
  items: OrderItem[]
  onChanged: () => Promise<void>
}

function lineError(message: string, code?: string): string {
  if (code === '23505') return 'Ese artículo ya está en el pedido'
  if (message.toLowerCase().includes('no está disponible') || code === 'P0001') {
    return 'Esa unidad no está disponible. El pedido no la tomó.'
  }
  return message
}

export function OrderLineEditor({ orderId, items, onChanged }: Props) {
  const [catalog, setCatalog] = useState<CatalogItem[]>([])
  const [kits, setKits] = useState<KitRow[]>([])
  const [query, setQuery] = useState('')
  const [openProductId, setOpenProductId] = useState<number | null>(null)
  const [units, setUnits] = useState<AssetUnit[]>([])
  const [stock, setStock] = useState<StockItem[]>([])
  const [detailLoading, setDetailLoading] = useState(false)
  const [busyKey, setBusyKey] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [info, setInfo] = useState<string | null>(null)
  const [swapping, setSwapping] = useState<OrderItem | null>(null)

  useEffect(() => {
    let cancelled = false
    async function loadCatalog() {
      const [products, kitRows] = await Promise.all([
        supabase.from('v_catalogo').select('id, name, category').order('name'),
        supabase.from('v_kits').select('id, name').order('name'),
      ])
      if (cancelled) return
      if (products.error || kitRows.error) {
        setError(products.error?.message ?? kitRows.error?.message ?? 'No se pudo cargar el catálogo')
        return
      }
      setCatalog((products.data ?? []) as CatalogItem[])
      setKits((kitRows.data ?? []) as KitRow[])
    }
    void loadCatalog()
    return () => {
      cancelled = true
    }
  }, [])

  const q = query.trim().toLowerCase()
  const productHits = useMemo(
    () =>
      q.length < 2
        ? []
        : catalog.filter((item) => item.name.toLowerCase().includes(q)).slice(0, 8),
    [catalog, q],
  )
  const kitHits = useMemo(
    () =>
      q.length < 2
        ? []
        : kits.filter((kit) => kit.name.toLowerCase().includes(q)).slice(0, 5),
    [kits, q],
  )

  async function openProduct(product: CatalogItem) {
    setOpenProductId(product.id)
    setDetailLoading(true)
    setError(null)
    const [assetRows, stockRows] = await Promise.all([
      supabase
        .from('assets')
        .select('id, name, serial_number, status, notes')
        .eq('product_id', product.id)
        .order('id'),
      supabase
        .from('stock_items')
        .select('id, name, quantity, notes')
        .eq('product_id', product.id),
    ])
    setDetailLoading(false)
    if (assetRows.error || stockRows.error) {
      setError(assetRows.error?.message ?? stockRows.error?.message ?? 'No se pudieron leer las unidades')
      setUnits([])
      setStock([])
      return
    }
    setUnits((assetRows.data ?? []) as AssetUnit[])
    setStock((stockRows.data ?? []) as StockItem[])
  }

  async function addAsset(product: CatalogItem, unit: AssetUnit) {
    if (!isReservableAssetStatus(unit.status)) return
    setBusyKey(`a-${unit.id}`)
    setError(null)
    setInfo(null)
    const label = `${product.name}${unit.serial_number ? ` · ${unit.serial_number}` : ` · ID ${unit.id}`}`
    const { error: insertError } = await supabase.from('order_items').insert({
      order_id: orderId,
      product_id: product.id,
      asset_id: unit.id,
      stock_item_id: null,
      kit_id: null,
      quantity: 1,
      label,
    })
    setBusyKey(null)
    if (insertError) {
      setError(lineError(insertError.message, insertError.code))
      return
    }
    setInfo(`${product.name} quedó en el pedido.`)
    if (swapping) {
      const { error: deleteError } = await supabase.from('order_items').delete().eq('id', swapping.id)
      if (deleteError) {
        setError('El nuevo quedó en el pedido, pero no se pudo quitar el anterior.')
      } else {
        setInfo(`Se cambió ${swapping.label} por ${product.name}.`)
      }
      setSwapping(null)
    }
    await onChanged()
    await openProduct(product)
  }

  async function addStock(product: CatalogItem, row: StockItem) {
    if (row.quantity < 1) return
    if (items.some((item) => item.stock_item_id === row.id)) {
      setError('Ese artículo ya está en el pedido')
      return
    }
    setBusyKey(`s-${row.id}`)
    setError(null)
    setInfo(null)
    const { error: insertError } = await supabase.from('order_items').insert({
      order_id: orderId,
      product_id: product.id,
      asset_id: null,
      stock_item_id: row.id,
      kit_id: null,
      quantity: 1,
      label: row.name || product.name,
    })
    setBusyKey(null)
    if (insertError) {
      setError(lineError(insertError.message, insertError.code))
      return
    }
    setInfo(`${row.name || product.name} quedó en el pedido.`)
    if (swapping) {
      const { error: deleteError } = await supabase.from('order_items').delete().eq('id', swapping.id)
      if (deleteError) {
        setError('El nuevo quedó en el pedido, pero no se pudo quitar el anterior.')
      } else {
        setInfo(`Se cambió ${swapping.label} por ${row.name || product.name}.`)
      }
      setSwapping(null)
    }
    await onChanged()
    await openProduct(product)
  }

  async function addKit(kit: KitRow) {
    if (items.some((item) => item.kit_id === kit.id)) {
      setError('Ese kit ya está en el pedido')
      return
    }
    setBusyKey(`k-${kit.id}`)
    setError(null)
    setInfo(null)
    const { error: insertError } = await supabase.from('order_items').insert({
      order_id: orderId,
      product_id: null,
      asset_id: null,
      stock_item_id: null,
      kit_id: kit.id,
      quantity: 1,
      label: kit.name,
    })
    setBusyKey(null)
    if (insertError) {
      setError(lineError(insertError.message, insertError.code))
      return
    }
    setInfo(`${kit.name} quedó en el pedido.`)
    if (swapping) {
      const { error: deleteError } = await supabase.from('order_items').delete().eq('id', swapping.id)
      if (deleteError) {
        setError('El nuevo quedó en el pedido, pero no se pudo quitar el anterior.')
      } else {
        setInfo(`Se cambió ${swapping.label} por ${kit.name}.`)
      }
      setSwapping(null)
    }
    await onChanged()
  }

  async function removeLine(item: OrderItem) {
    setBusyKey(`r-${item.id}`)
    setError(null)
    setInfo(null)
    const { error: deleteError } = await supabase.from('order_items').delete().eq('id', item.id)
    setBusyKey(null)
    if (deleteError) {
      setError(deleteError.message)
      return
    }
    setInfo(`${item.label} salió del pedido.`)
    await onChanged()
  }

  const openProductRow = catalog.find((item) => item.id === openProductId) ?? null

  return (
    <div className="line-editor">
      <h3>Productos del pedido</h3>
      {items.length === 0 && <p className="field__hint">El pedido no tiene productos.</p>}
      {items.length > 0 && (
        <ul className="unit-list">
          {items.map((item) => (
            <li key={item.id} className="unit-item">
              <div>
                <div className="unit-item__name">
                  {item.label} × {item.quantity}
                </div>
              </div>
              <div className="btn-row">
                <button
                  type="button"
                  className="btn btn--secondary"
                  disabled={busyKey === `r-${item.id}`}
                  onClick={() => void removeLine(item)}
                >
                  {busyKey === `r-${item.id}` ? 'Quitando…' : 'Quitar'}
                </button>
                <button
                  type="button"
                  className="btn btn--secondary"
                  aria-pressed={swapping?.id === item.id}
                  onClick={() => {
                    setError(null)
                    setSwapping((current) => (current?.id === item.id ? null : item))
                  }}
                >
                  {swapping?.id === item.id ? 'Cancelar cambio' : 'Cambiar'}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <label className="field">
        <span>{swapping ? `Reemplazar ${swapping.label}` : 'Agregar del catálogo'}</span>
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Nombre del equipo o del kit"
        />
        <span className="field__hint">
          {swapping
            ? 'Elige el equipo o kit que entra en su lugar. El anterior sale del pedido.'
            : 'Escribe al menos dos letras. Solo se agrega lo que está disponible.'}
        </span>
      </label>

      {(productHits.length > 0 || kitHits.length > 0) && (
        <ul className="line-results">
          {productHits.map((product) => (
            <li key={`p-${product.id}`}>
              <button
                type="button"
                className="line-results__btn"
                aria-expanded={openProductId === product.id}
                onClick={() => void openProduct(product)}
              >
                <span>{product.name}</span>
                {product.category && <span className="field__hint">{product.category}</span>}
              </button>
            </li>
          ))}
          {kitHits.map((kit) => (
            <li key={`k-${kit.id}`}>
              <button
                type="button"
                className="line-results__btn"
                disabled={busyKey === `k-${kit.id}`}
                onClick={() => void addKit(kit)}
              >
                <span>{busyKey === `k-${kit.id}` ? 'Agregando…' : kit.name}</span>
                <span className="field__hint">Kit, una línea</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {q.length >= 2 && productHits.length === 0 && kitHits.length === 0 && (
        <p className="field__hint">Nada en el catálogo coincide con esa búsqueda.</p>
      )}

      {detailLoading && <p className="field__hint">Cargando unidades…</p>}
      {openProductRow && !detailLoading && (
        <div className="line-detail">
          <p className="unit-item__name">{openProductRow.name}</p>
          {units.length === 0 && stock.length === 0 && (
            <p className="field__hint">Este producto no tiene unidades ni existencias.</p>
          )}
          {units.length > 0 && (
            <ul className="unit-list">
              {units.map((unit) => {
                const reservable = isReservableAssetStatus(unit.status)
                return (
                  <li key={unit.id} className="unit-item">
                    <div>
                      <div className="unit-item__name">
                        {unit.serial_number?.trim() || `ID ${unit.id}`}
                      </div>
                      <StatusBadge status={unit.status} />
                      {!reservable && (
                        <p className="field__hint">{assetStatusHint(unit.status, unit.notes)}</p>
                      )}
                    </div>
                    <button
                      type="button"
                      className="btn btn--secondary"
                      disabled={!reservable || busyKey === `a-${unit.id}`}
                      onClick={() => void addAsset(openProductRow, unit)}
                    >
                      {busyKey === `a-${unit.id}`
                        ? 'Agregando…'
                        : reservable
                          ? 'Agregar'
                          : 'No disponible'}
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
          {stock.map((row) => (
            <div key={row.id} className="unit-item">
              <div>
                <div className="unit-item__name">{row.name}</div>
                <p className="field__hint">Existencias {row.quantity}</p>
              </div>
              <button
                type="button"
                className="btn btn--secondary"
                disabled={row.quantity < 1 || busyKey === `s-${row.id}`}
                onClick={() => void addStock(openProductRow, row)}
              >
                {row.quantity < 1 ? 'Sin existencias' : 'Agregar'}
              </button>
            </div>
          ))}
        </div>
      )}

      {error && <p className="form-msg form-msg--error">{error}</p>}
      {info && <p className="form-msg form-msg--info">{info}</p>}
    </div>
  )
}

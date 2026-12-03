import { useMemo, useState, type FormEvent } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { OrderStatusBadge } from '../components/OrderStatusBadge'
import { ScheduleField } from '../components/ScheduleField'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import {
  formatLocalDateTime,
  isDaySelectable,
  parseLocalDateTime,
  currentLineKinds,
  scheduleAllowsSaturday,
} from '../lib/bodegaHours'

function defaultPickup(): string {
  const d = new Date()
  d.setDate(d.getDate() + 1)
  d.setHours(9, 0, 0, 0)
  while (!isDaySelectable(d, false)) d.setDate(d.getDate() + 1)
  return formatLocalDateTime(d)
}

function defaultReturn(pickupLocal: string, allowSaturday: boolean): string {
  const d = parseLocalDateTime(pickupLocal)
  if (!d) return pickupLocal
  if (d.getHours() < 18) {
    d.setHours(18, 0, 0, 0)
    return formatLocalDateTime(d)
  }
  const next = new Date(d)
  next.setDate(next.getDate() + 1)
  next.setHours(9, 0, 0, 0)
  while (!isDaySelectable(next, allowSaturday)) next.setDate(next.getDate() + 1)
  return formatLocalDateTime(next)
}

export function CartPage() {
  const { user, loading: authLoading } = useAuth()
  const { cart, items, loading, removeLine, submitCart } = useCart()
  const [useComment, setUseComment] = useState('')
  const [pickupAt, setPickupAt] = useState(defaultPickup)
  const [returnAt, setReturnAt] = useState(() => defaultReturn(defaultPickup(), false))
  const allowSaturday = scheduleAllowsSaturday(currentLineKinds(items.length))
  const [error, setError] = useState<string | null>(null)
  const [ok, setOk] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const expiresLabel = useMemo(() => {
    if (!cart?.cart_expires_at) return null
    return new Date(cart.cart_expires_at).toLocaleString('es-EC', {
      dateStyle: 'short',
      timeStyle: 'short',
    })
  }, [cart?.cart_expires_at])

  if (!authLoading && !user) return <Navigate to="/login" replace />

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setOk(null)
    setBusy(true)
    const result = await submitCart({ useComment, pickupAt, returnAt })
    setBusy(false)
    if (result) {
      setError(result)
      return
    }
    setOk('Solicitud enviada. Estado: Pendiente de aprobación.')
    setUseComment('')
  }

  return (
    <>
      <section className="page-hero">
        <h1>Carrito</h1>
        <p>
          Pedido multi-ítem. Al enviar, pasa a{' '}
          <strong>Pendiente de aprobación</strong>. Expira a los 60 minutos si no
          lo completas.
        </p>
      </section>

      {loading && <div className="state-block">Cargando carrito…</div>}

      {!loading && items.length === 0 && (
        <div className="state-block">
          <p>{ok ?? 'Tu carrito está vacío.'}</p>
          <p>
            <Link to="/catalogo" className="btn btn--primary">
              Explorar equipos
              <span className="btn__mark" aria-hidden="true">
                →
              </span>
            </Link>
          </p>
        </div>
      )}

      {!loading && items.length > 0 && (
        <div className="cart-layout">
          <div className="panel">
            <div className="panel__head">
              <h2>Artículos</h2>
              {cart && <OrderStatusBadge status={cart.status} />}
            </div>
            {expiresLabel && (
              <p className="panel__meta">Expira: {expiresLabel}</p>
            )}
            <ul className="unit-list">
              {items.map((item) => (
                <li key={item.id} className="unit-item">
                  <div>
                    <div className="unit-item__name">{item.label}</div>
                    <div className="unit-item__serial">
                      Cantidad {item.quantity}
                      {item.asset_id ? ` · unidad #${item.asset_id}` : ''}
                      {item.kit_id ? ` · kit #${item.kit_id}` : ''}
                      {item.stock_item_id
                        ? ` · existencia #${item.stock_item_id}`
                        : ''}
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn btn--secondary"
                    onClick={() => void removeLine(item.id)}
                  >
                    Quitar del carrito
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <form className="panel form-stack" onSubmit={onSubmit}>
            <h2>Enviar solicitud</h2>
            <label className="field">
              <span>Uso o justificación (opcional)</span>
              <textarea
                value={useComment}
                onChange={(e) => setUseComment(e.target.value)}
                rows={4}
                maxLength={280}
                placeholder="Rodaje, documental u otro motivo"
              />
              <span className="field__hint">
                Sirve para que la bodega no tenga que escribirte. {useComment.length}/280
              </span>
            </label>
            <ScheduleField
              id="retiro"
              label="Retiro"
              value={pickupAt}
              allowSaturday={allowSaturday}
              onChange={(next) => {
                setPickupAt(next)
                setReturnAt(defaultReturn(next, allowSaturday))
              }}
            />
            <ScheduleField
              id="devolucion"
              label="Devolución"
              value={returnAt}
              allowSaturday={allowSaturday}
              onChange={setReturnAt}
            />
            {error && <p className="form-msg form-msg--error">{error}</p>}
            {ok && <p className="form-msg form-msg--info">{ok}</p>}
            <button className="btn btn--primary btn--block" type="submit" disabled={busy}>
              {busy ? (
                'Enviando solicitud…'
              ) : (
                <>
                  Enviar a aprobación
                  <span className="btn__mark" aria-hidden="true">
                    →
                  </span>
                </>
              )}
            </button>
          </form>
        </div>
      )}
    </>
  )
}

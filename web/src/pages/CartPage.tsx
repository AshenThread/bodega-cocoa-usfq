import { useMemo, useState, type FormEvent } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { OrderStatusBadge } from '../components/OrderStatusBadge'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'

function defaultPickup(): string {
  const d = new Date()
  d.setDate(d.getDate() + 1)
  while (d.getDay() === 0 || d.getDay() === 6) d.setDate(d.getDate() + 1)
  d.setHours(9, 0, 0, 0)
  return toLocalInput(d)
}

function defaultReturn(pickupLocal: string): string {
  const d = new Date(pickupLocal)
  d.setHours(18, 0, 0, 0)
  return toLocalInput(d)
}

function toLocalInput(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export function CartPage() {
  const { user, loading: authLoading } = useAuth()
  const { cart, items, loading, removeLine, submitCart } = useCart()
  const [useComment, setUseComment] = useState('')
  const [pickupAt, setPickupAt] = useState(defaultPickup)
  const [returnAt, setReturnAt] = useState(() => defaultReturn(defaultPickup()))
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
              <span>Comentario de uso (20–280)</span>
              <textarea
                value={useComment}
                onChange={(e) => setUseComment(e.target.value)}
                rows={4}
                minLength={20}
                maxLength={280}
                placeholder="Ej. Rodaje corto documental COCOA para clase de producción"
                required
              />
              <span className="field__hint">{useComment.length}/280</span>
            </label>
            <label className="field">
              <span>Retiro</span>
              <input
                type="datetime-local"
                value={pickupAt}
                onChange={(e) => {
                  setPickupAt(e.target.value)
                  setReturnAt(defaultReturn(e.target.value))
                }}
                required
              />
            </label>
            <label className="field">
              <span>Devolución</span>
              <input
                type="datetime-local"
                value={returnAt}
                onChange={(e) => setReturnAt(e.target.value)}
                required
              />
            </label>
            <p className="field__hint">
              Retiro y devolución solo lun–vie 09:00–18:00 (formato 24h). Fuera
              de ese horario el envío se rechaza.
            </p>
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

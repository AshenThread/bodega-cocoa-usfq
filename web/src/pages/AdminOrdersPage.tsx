import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { OrderStatusBadge } from '../components/OrderStatusBadge'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'
import type { Order } from '../types/orders'

export function AdminOrdersPage() {
  const { user, isAdmin, loading: authLoading } = useAuth()
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [notes, setNotes] = useState<Record<string, string>>({})
  const [busyId, setBusyId] = useState<string | null>(null)

  async function load() {
    setLoading(true)
    setError(null)
    const { data, error: fetchError } = await supabase
      .from('orders')
      .select('*, order_items(*), profiles!orders_user_id_fkey(email, full_name)')
      .neq('status', 'en_carrito')
      .order('created_at', { ascending: false })

    if (fetchError) {
      setError(fetchError.message)
      setOrders([])
    } else {
      setOrders((data as Order[]) ?? [])
    }
    setLoading(false)
  }

  useEffect(() => {
    if (isAdmin) void load()
  }, [isAdmin])

  if (!authLoading && !user) return <Navigate to="/login" replace />
  if (!authLoading && user && !isAdmin) {
    return (
      <div className="state-block state-block--error">
        Solo administradores pueden ver este panel.
      </div>
    )
  }

  async function decide(orderId: string, status: 'aprobada' | 'rechazada') {
    if (!user) return
    setBusyId(orderId)
    const { error: updError } = await supabase
      .from('orders')
      .update({
        status,
        decided_at: new Date().toISOString(),
        decided_by: user.id,
        admin_note: notes[orderId]?.trim() || null,
      })
      .eq('id', orderId)
      .eq('status', 'pendiente')
    setBusyId(null)
    if (updError) {
      setError(updError.message)
      return
    }
    await load()
  }

  return (
    <>
      <section className="page-hero">
        <h1>Panel de administración</h1>
        <p>
          Revisa cada pedido y aprueba o rechaza de forma manual. Nada
          automatizado.
        </p>
      </section>

      {loading && <div className="state-block">Cargando pedidos…</div>}
      {error && (
        <div className="state-block state-block--error">{error}</div>
      )}
      {!loading && orders.length === 0 && (
        <div className="state-block">No hay pedidos enviados todavía.</div>
      )}

      <div className="order-list">
        {orders.map((order) => (
          <article key={order.id} className="panel">
            <div className="panel__head">
              <h2>
                {order.profiles?.full_name ?? 'Usuario'} ·{' '}
                {order.profiles?.email ?? order.user_id.slice(0, 8)}
              </h2>
              <OrderStatusBadge status={order.status} />
            </div>
            <p className="panel__meta">
              Enviado{' '}
              {new Date(order.created_at).toLocaleString('es-EC', {
                dateStyle: 'short',
                timeStyle: 'short',
              })}
              {order.pickup_at &&
                ` · Retiro ${new Date(order.pickup_at).toLocaleString('es-EC', {
                  dateStyle: 'short',
                  timeStyle: 'short',
                })}`}
              {order.return_at &&
                ` · Dev. ${new Date(order.return_at).toLocaleString('es-EC', {
                  dateStyle: 'short',
                  timeStyle: 'short',
                })}`}
            </p>
            {order.use_comment && <p>{order.use_comment}</p>}
            <ul className="kit-items">
              {(order.order_items ?? []).map((item) => (
                <li key={item.id}>
                  {item.label} × {item.quantity}
                </li>
              ))}
            </ul>

            {order.status === 'pendiente' && (
              <div className="form-stack" style={{ marginTop: 12 }}>
                <label className="field">
                  <span>Nota al usuario (opcional)</span>
                  <input
                    value={notes[order.id] ?? ''}
                    onChange={(e) =>
                      setNotes((prev) => ({ ...prev, [order.id]: e.target.value }))
                    }
                    placeholder="Motivo de rechazo o indicación"
                  />
                </label>
                <div className="btn-row">
                  <button
                    type="button"
                    className="btn btn--primary"
                    disabled={busyId === order.id}
                    onClick={() => void decide(order.id, 'aprobada')}
                  >
                    Aprobar
                  </button>
                  <button
                    type="button"
                    className="btn btn--ghost"
                    disabled={busyId === order.id}
                    onClick={() => void decide(order.id, 'rechazada')}
                  >
                    Rechazar
                  </button>
                </div>
              </div>
            )}
          </article>
        ))}
      </div>
    </>
  )
}

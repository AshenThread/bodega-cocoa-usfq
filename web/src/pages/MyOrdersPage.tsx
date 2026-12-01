import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { OrderStatusBadge } from '../components/OrderStatusBadge'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'
import type { Order } from '../types/orders'

export function MyOrdersPage() {
  const { user, loading: authLoading } = useAuth()
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)

  async function load() {
    if (!user) return
    setLoading(true)
    setError(null)
    const { data, error: fetchError } = await supabase
      .from('orders')
      .select('*, order_items(*)')
      .eq('user_id', user.id)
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
    if (!user) return
    let cancelled = false
    ;(async () => {
      setLoading(true)
      setError(null)
      const { data, error: fetchError } = await supabase
        .from('orders')
        .select('*, order_items(*)')
        .eq('user_id', user.id)
        .neq('status', 'en_carrito')
        .order('created_at', { ascending: false })
      if (cancelled) return
      if (fetchError) {
        setError(fetchError.message)
        setOrders([])
      } else {
        setOrders((data as Order[]) ?? [])
      }
      setLoading(false)
    })()
    return () => {
      cancelled = true
    }
  }, [user])

  if (!authLoading && !user) return <Navigate to="/login" replace />

  async function cancelOrder(order: Order) {
    if (!order.pickup_at) return
    const msLeft = new Date(order.pickup_at).getTime() - Date.now()
    if (msLeft < 60 * 60 * 1000) {
      setError('Solo puedes cancelar con mínimo 60 minutos de anticipación.')
      return
    }
    setBusyId(order.id)
    const { error: updError } = await supabase
      .from('orders')
      .update({ status: 'cancelada' })
      .eq('id', order.id)
      .in('status', ['pendiente', 'aprobada'])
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
        <h1>Mis reservas</h1>
        <p>Historial de pedidos enviados y su estado.</p>
      </section>

      {loading && <div className="state-block">Cargando reservas…</div>}
      {error && (
        <div className="state-block state-block--error">{error}</div>
      )}
      {!loading && orders.length === 0 && (
        <div className="state-block">
          Aún no tienes reservas.{' '}
          <Link to="/catalogo">Explorar equipos</Link>
        </div>
      )}

      <div className="order-list">
        {orders.map((order) => (
          <article key={order.id} className="panel">
            <div className="panel__head">
              <h2>Pedido {order.id.slice(0, 8)}</h2>
              <OrderStatusBadge status={order.status} />
            </div>
            <p className="panel__meta">
              Creado{' '}
              {new Date(order.created_at).toLocaleString('es-EC', {
                dateStyle: 'short',
                timeStyle: 'short',
              })}
              {order.pickup_at &&
                ` · Retiro ${new Date(order.pickup_at).toLocaleString('es-EC', {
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
            {order.admin_note && (
              <p className="panel__meta">
                Nota del administrador: {order.admin_note}
              </p>
            )}
            {(order.status === 'pendiente' || order.status === 'aprobada') && (
              <button
                type="button"
                className="btn btn--danger"
                disabled={busyId === order.id}
                onClick={() => void cancelOrder(order)}
              >
                {busyId === order.id ? 'Cancelando…' : 'Cancelar reserva'}
              </button>
            )}
          </article>
        ))}
      </div>
    </>
  )
}

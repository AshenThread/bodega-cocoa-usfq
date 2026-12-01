import { useEffect, useMemo, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { OrderStatusBadge } from '../components/OrderStatusBadge'
import { useAuth } from '../context/AuthContext'
import { validateBodegaSchedule } from '../lib/bodegaHours'
import { supabase } from '../lib/supabase'
import {
  ORDER_STATUS_LABEL,
  type Order,
  type OrderStatus,
} from '../types/orders'

const TERMINAL: OrderStatus[] = ['rechazada', 'cancelada', 'completada']
const EDITABLE: OrderStatus[] = [
  'pendiente',
  'aprobada',
  'en_prestamo',
  'atrasada',
]

function toLocalInput(iso: string | null): string {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

type EditDraft = {
  pickupAt: string
  returnAt: string
  useComment: string
  adminNote: string
}

function draftFromOrder(order: Order): EditDraft {
  return {
    pickupAt: toLocalInput(order.pickup_at),
    returnAt: toLocalInput(order.return_at),
    useComment: order.use_comment ?? '',
    adminNote: order.admin_note ?? '',
  }
}

export function AdminOrdersPage() {
  const { user, isAdmin, loading: authLoading } = useAuth()
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [notes, setNotes] = useState<Record<string, string>>({})
  const [drafts, setDrafts] = useState<Record<string, EditDraft>>({})
  const [busyId, setBusyId] = useState<string | null>(null)
  const [editingId, setEditingId] = useState<string | null>(null)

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
      const rows = (data as Order[]) ?? []
      setOrders(rows)
      setDrafts(
        Object.fromEntries(rows.map((o) => [o.id, draftFromOrder(o)])),
      )
    }
    setLoading(false)
  }

  useEffect(() => {
    if (isAdmin) void load()
  }, [isAdmin])

  const summary = useMemo(() => {
    const counts = {
      pendiente: 0,
      aprobada: 0,
      rechazada: 0,
      cancelada: 0,
      otros: 0,
      total: orders.length,
    }
    for (const o of orders) {
      if (o.status === 'pendiente') counts.pendiente += 1
      else if (o.status === 'aprobada') counts.aprobada += 1
      else if (o.status === 'rechazada') counts.rechazada += 1
      else if (o.status === 'cancelada') counts.cancelada += 1
      else counts.otros += 1
    }
    return counts
  }, [orders])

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

  async function setStatus(
    order: Order,
    status: OrderStatus,
    extra: Partial<Order> = {},
  ) {
    setBusyId(order.id)
    const { error: updError } = await supabase
      .from('orders')
      .update({ status, ...extra })
      .eq('id', order.id)
    setBusyId(null)
    if (updError) {
      setError(updError.message)
      return
    }
    setEditingId(null)
    await load()
  }

  async function saveEdit(order: Order) {
    const draft = drafts[order.id] ?? draftFromOrder(order)
    const scheduleError = validateBodegaSchedule(draft.pickupAt, draft.returnAt)
    if (scheduleError) {
      setError(scheduleError)
      return
    }
    const comment = draft.useComment.trim()
    if (comment.length > 0 && (comment.length < 20 || comment.length > 280)) {
      setError('El comentario de uso debe tener entre 20 y 280 caracteres')
      return
    }
    setBusyId(order.id)
    const { error: updError } = await supabase
      .from('orders')
      .update({
        pickup_at: new Date(draft.pickupAt).toISOString(),
        return_at: new Date(draft.returnAt).toISOString(),
        use_comment: comment || null,
        admin_note: draft.adminNote.trim() || null,
      })
      .eq('id', order.id)
      .in('status', EDITABLE)
    setBusyId(null)
    if (updError) {
      setError(updError.message)
      return
    }
    setEditingId(null)
    await load()
  }

  function updateDraft(orderId: string, patch: Partial<EditDraft>) {
    setDrafts((prev) => ({
      ...prev,
      [orderId]: { ...(prev[orderId] ?? draftFromOrder(orders.find((o) => o.id === orderId)!)), ...patch },
    }))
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

      {!loading && (
        <div className="admin-summary" aria-label="Resumen de pedidos">
          <div className="admin-summary__item">
            <span className="admin-summary__value">{summary.total}</span>
            <span className="admin-summary__label">Total</span>
          </div>
          <div className="admin-summary__item">
            <span className="admin-summary__value">{summary.pendiente}</span>
            <span className="admin-summary__label">
              {ORDER_STATUS_LABEL.pendiente}
            </span>
          </div>
          <div className="admin-summary__item">
            <span className="admin-summary__value">{summary.aprobada}</span>
            <span className="admin-summary__label">
              {ORDER_STATUS_LABEL.aprobada}
            </span>
          </div>
          <div className="admin-summary__item">
            <span className="admin-summary__value">{summary.rechazada}</span>
            <span className="admin-summary__label">
              {ORDER_STATUS_LABEL.rechazada}
            </span>
          </div>
          <div className="admin-summary__item">
            <span className="admin-summary__value">{summary.cancelada}</span>
            <span className="admin-summary__label">
              {ORDER_STATUS_LABEL.cancelada}
            </span>
          </div>
          {summary.otros > 0 && (
            <div className="admin-summary__item">
              <span className="admin-summary__value">{summary.otros}</span>
              <span className="admin-summary__label">Otros estados</span>
            </div>
          )}
        </div>
      )}

      {loading && <div className="state-block">Cargando pedidos…</div>}
      {error && (
        <div className="state-block state-block--error">{error}</div>
      )}
      {!loading && orders.length === 0 && (
        <div className="state-block">No hay pedidos enviados todavía.</div>
      )}

      <div className="order-list">
        {orders.map((order) => {
          const draft = drafts[order.id] ?? draftFromOrder(order)
          const isEditing = editingId === order.id
          const canEdit = EDITABLE.includes(order.status)

          return (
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
              {order.admin_note && (
                <p className="panel__meta">
                  Nota admin: {order.admin_note}
                </p>
              )}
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
                        setNotes((prev) => ({
                          ...prev,
                          [order.id]: e.target.value,
                        }))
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
                      Aprobar pedido
                    </button>
                    <button
                      type="button"
                      className="btn btn--danger"
                      disabled={busyId === order.id}
                      onClick={() => void decide(order.id, 'rechazada')}
                    >
                      Rechazar pedido
                    </button>
                  </div>
                </div>
              )}

              {canEdit && (
                <div className="form-stack" style={{ marginTop: 12 }}>
                  <div className="btn-row">
                    {order.status === 'aprobada' && (
                      <button
                        type="button"
                        className="btn btn--primary"
                        disabled={busyId === order.id}
                        onClick={() =>
                          void setStatus(order, 'en_prestamo')
                        }
                      >
                        Confirmar retiro
                      </button>
                    )}
                    {(order.status === 'en_prestamo' ||
                      order.status === 'atrasada') && (
                      <button
                        type="button"
                        className="btn btn--primary"
                        disabled={busyId === order.id}
                        onClick={() =>
                          void setStatus(order, 'completada')
                        }
                      >
                        Confirmar devolución
                      </button>
                    )}
                    {(order.status === 'pendiente' ||
                      order.status === 'aprobada') && (
                      <button
                        type="button"
                        className="btn btn--danger"
                        disabled={busyId === order.id}
                        onClick={() =>
                          void setStatus(order, 'cancelada', {
                            admin_note:
                              notes[order.id]?.trim() ||
                              order.admin_note ||
                              'Cancelada por administrador',
                          })
                        }
                      >
                        Cancelar pedido
                      </button>
                    )}
                    <button
                      type="button"
                      className="btn btn--secondary"
                      disabled={busyId === order.id}
                      onClick={() =>
                        setEditingId(isEditing ? null : order.id)
                      }
                    >
                      {isEditing ? 'Cerrar edición' : 'Editar reserva'}
                    </button>
                  </div>

                  {isEditing && (
                    <>
                      <label className="field">
                        <span>Retiro</span>
                        <input
                          type="datetime-local"
                          value={draft.pickupAt}
                          onChange={(e) =>
                            updateDraft(order.id, {
                              pickupAt: e.target.value,
                            })
                          }
                        />
                      </label>
                      <label className="field">
                        <span>Devolución</span>
                        <input
                          type="datetime-local"
                          value={draft.returnAt}
                          onChange={(e) =>
                            updateDraft(order.id, {
                              returnAt: e.target.value,
                            })
                          }
                        />
                      </label>
                      <label className="field">
                        <span>Comentario de uso</span>
                        <textarea
                          rows={3}
                          value={draft.useComment}
                          onChange={(e) =>
                            updateDraft(order.id, {
                              useComment: e.target.value,
                            })
                          }
                          maxLength={280}
                        />
                      </label>
                      <label className="field">
                        <span>Nota del administrador</span>
                        <input
                          value={draft.adminNote}
                          onChange={(e) =>
                            updateDraft(order.id, {
                              adminNote: e.target.value,
                            })
                          }
                        />
                      </label>
                      <p className="field__hint">
                        Horario válido: lun–vie 09:00–18:00
                      </p>
                      <button
                        type="button"
                        className="btn btn--primary"
                        disabled={busyId === order.id}
                        onClick={() => void saveEdit(order)}
                      >
                        {busyId === order.id
                          ? 'Guardando…'
                          : 'Guardar cambios'}
                      </button>
                    </>
                  )}
                </div>
              )}

              {TERMINAL.includes(order.status) && (
                <p className="panel__meta" style={{ marginTop: 12 }}>
                  Estado terminal: sin más acciones.
                </p>
              )}
            </article>
          )
        })}
      </div>
    </>
  )
}

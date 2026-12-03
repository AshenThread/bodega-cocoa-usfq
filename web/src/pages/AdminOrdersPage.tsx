import { useEffect, useMemo, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { AdminNav } from '../components/AdminNav'
import { OrderLineEditor } from '../components/OrderLineEditor'
import { OrderStatusBadge } from '../components/OrderStatusBadge'
import { ScheduleField } from '../components/ScheduleField'
import { useAuth } from '../context/AuthContext'
import { currentLineKinds, scheduleAllowsSaturday, validateBodegaSchedule } from '../lib/bodegaHours'
import {
  downloadOrderReceiptPdf,
  downloadOrdersCsv,
} from '../lib/orderReceipt'
import { supabase } from '../lib/supabase'
import type { Order, OrderStatus } from '../types/orders'
import { ORDER_STATUS_LABEL } from '../types/orders'

const TERMINAL: OrderStatus[] = ['rechazada', 'cancelada', 'completada']
const EDITABLE: OrderStatus[] = [
  'pendiente',
  'aprobada',
  'en_prestamo',
  'atrasada',
]

const FILTER_STATUSES: Array<OrderStatus | 'todas' | 'activas'> = [
  'todas',
  'activas',
  'pendiente',
  'aprobada',
  'en_prestamo',
  'atrasada',
  'completada',
  'rechazada',
  'cancelada',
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

type Freshness = 'hot' | 'warm' | 'cool' | 'old'

function orderFreshness(iso: string): { tone: Freshness; label: string } {
  const hours = (Date.now() - new Date(iso).getTime()) / 3_600_000
  if (hours < 1) return { tone: 'hot', label: 'Última hora' }
  if (hours < 24) return { tone: 'warm', label: 'Hoy' }
  if (hours < 168) return { tone: 'cool', label: 'Esta semana' }
  return { tone: 'old', label: 'Anterior' }
}

function matchesSearch(order: Order, query: string): boolean {
  if (!query) return true
  const hay = [
    order.id,
    order.user_id,
    order.profiles?.full_name ?? '',
    order.profiles?.email ?? '',
    order.use_comment ?? '',
    order.admin_note ?? '',
    ...(order.order_items ?? []).map((i) => i.label),
  ]
    .join(' ')
    .toLowerCase()
  return hay.includes(query)
}

export function AdminOrdersPage() {
  const { user, profile, isAdmin, loading: authLoading } = useAuth()
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [notes, setNotes] = useState<Record<string, string>>({})
  const [drafts, setDrafts] = useState<Record<string, EditDraft>>({})
  const [busyId, setBusyId] = useState<string | null>(null)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [pdfBusyId, setPdfBusyId] = useState<string | null>(null)
  const [statusFilter, setStatusFilter] = useState<(typeof FILTER_STATUSES)[number]>('activas')
  const [search, setSearch] = useState('')
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')

  async function load(silent = false) {
    if (!silent) setLoading(true)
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
      en_prestamo: 0,
      atrasada: 0,
      rechazada: 0,
      cancelada: 0,
      otros: 0,
      total: orders.length,
    }
    for (const o of orders) {
      if (o.status === 'pendiente') counts.pendiente += 1
      else if (o.status === 'aprobada') counts.aprobada += 1
      else if (o.status === 'en_prestamo') counts.en_prestamo += 1
      else if (o.status === 'atrasada') counts.atrasada += 1
      else if (o.status === 'rechazada') counts.rechazada += 1
      else if (o.status === 'cancelada') counts.cancelada += 1
      else counts.otros += 1
    }
    return counts
  }, [orders])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    const fromMs = fromDate ? new Date(`${fromDate}T00:00:00`).getTime() : null
    const toMs = toDate ? new Date(`${toDate}T23:59:59`).getTime() : null

    return orders.filter((order) => {
      if (statusFilter === 'activas') {
        if (TERMINAL.includes(order.status)) return false
      } else if (statusFilter !== 'todas' && order.status !== statusFilter) {
        return false
      }
      if (!matchesSearch(order, q)) return false
      const created = new Date(order.created_at).getTime()
      if (fromMs !== null && created < fromMs) return false
      if (toMs !== null && created > toMs) return false
      return true
    })
  }, [orders, statusFilter, search, fromDate, toDate])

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
    const comment = draft.useComment.trim()
    if (comment.length > 280) {
      setError('El comentario de uso puede tener hasta 280 caracteres')
      return
    }
    const allowSaturday = scheduleAllowsSaturday(
      currentLineKinds(order.order_items?.length ?? 0),
    )
    const scheduleError = validateBodegaSchedule(
      draft.pickupAt,
      draft.returnAt,
      allowSaturday,
    )
    if (scheduleError) {
      setError(scheduleError)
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
      [orderId]: {
        ...(prev[orderId] ??
          draftFromOrder(orders.find((o) => o.id === orderId)!)),
        ...patch,
      },
    }))
  }

  async function downloadReceipt(order: Order) {
    setPdfBusyId(order.id)
    setError(null)
    try {
      await downloadOrderReceiptPdf(order, {
        party: {
          fullName: order.profiles?.full_name,
          email: order.profiles?.email,
        },
        generatedBy: profile?.email ?? user?.email ?? 'admin',
      })
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'No se pudo generar el PDF del recibo',
      )
    } finally {
      setPdfBusyId(null)
    }
  }

  function clearFilters() {
    setStatusFilter('activas')
    setSearch('')
    setFromDate('')
    setToDate('')
  }

  return (
    <>
      <section className="page-hero">
        <h1>Panel de administración</h1>
        <p>
          Revisa, filtra y exporta pedidos. Aprueba o rechaza a mano. Nada
          automatizado.
        </p>
      </section>

      <AdminNav />

      {!loading && (
        <div className="admin-stats" aria-label="Resumen de pedidos">
          <div className="admin-stats__cell">
            <span className="admin-stats__value">{summary.total}</span>
            <span className="admin-stats__label">Total</span>
          </div>
          <div className="admin-stats__cell admin-stats__cell--pendiente">
            <span className="admin-stats__value">{summary.pendiente}</span>
            <span className="admin-stats__label">Pendientes</span>
          </div>
          <div className="admin-stats__cell admin-stats__cell--aprobada">
            <span className="admin-stats__value">{summary.aprobada}</span>
            <span className="admin-stats__label">Aprobadas</span>
          </div>
          <div className="admin-stats__cell">
            <span className="admin-stats__value">{summary.en_prestamo}</span>
            <span className="admin-stats__label">En préstamo</span>
          </div>
          <div className="admin-stats__cell admin-stats__cell--pendiente">
            <span className="admin-stats__value">{summary.atrasada}</span>
            <span className="admin-stats__label">Atrasadas</span>
          </div>
          <div className="admin-stats__cell admin-stats__cell--rechazada">
            <span className="admin-stats__value">{summary.rechazada}</span>
            <span className="admin-stats__label">Rechazadas</span>
          </div>
        </div>
      )}

      <section className="admin-tools panel" aria-label="Herramientas de administración">
        <div className="panel__head">
          <h2>Herramientas</h2>
          <span className="panel__meta" style={{ margin: 0 }}>
            {filtered.length} de {orders.length} pedidos
          </span>
        </div>

        <div className="admin-tools__filters">
          <label className="field">
            <span>Estado</span>
            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(
                  e.target.value as (typeof FILTER_STATUSES)[number],
                )
              }
            >
              {FILTER_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status === 'todas'
                    ? 'Todas'
                    : status === 'activas'
                      ? 'Activas (sin cerrar)'
                      : ORDER_STATUS_LABEL[status]}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Buscar</span>
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Nombre, correo, ítem o ID"
            />
          </label>
          <label className="field">
            <span>Desde</span>
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
            />
          </label>
          <label className="field">
            <span>Hasta</span>
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
            />
          </label>
        </div>

        <div className="btn-row">
          <button
            type="button"
            className="btn btn--secondary"
            onClick={clearFilters}
          >
            Limpiar filtros
          </button>
          <button
            type="button"
            className="btn btn--secondary"
            disabled={filtered.length === 0}
            onClick={() => downloadOrdersCsv(filtered, 'reservas-bodega')}
          >
            Exportar CSV ({filtered.length})
          </button>
          <button
            type="button"
            className="btn btn--secondary"
            disabled={loading}
            onClick={() => void load()}
          >
            Actualizar lista
          </button>
        </div>
        <p className="field__hint">
          El CSV abre en Excel. El recibo PDF por pedido es una plantilla
          básica con los datos actuales (reclamos y devoluciones formales
          siguen pendientes de definir).
        </p>
      </section>

      {loading && <div className="state-block">Cargando pedidos…</div>}
      {error && (
        <div className="state-block state-block--error">{error}</div>
      )}
      {!loading && orders.length === 0 && (
        <div className="state-block">No hay pedidos enviados todavía.</div>
      )}
      {!loading && orders.length > 0 && filtered.length === 0 && (
        <div className="state-block">
          Ningún pedido coincide con los filtros.{' '}
          <button type="button" className="btn btn--secondary" onClick={clearFilters}>
            Ver activas
          </button>
        </div>
      )}

      <div className="order-list">
        {filtered.map((order) => {
          const draft = drafts[order.id] ?? draftFromOrder(order)
          const isEditing = editingId === order.id
          const canEdit = EDITABLE.includes(order.status)
          const freshness = orderFreshness(order.created_at)

          return (
            <article key={order.id} className="panel order-panel">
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
              {!(isEditing && canEdit) && (
                <ul className="kit-items">
                  {(order.order_items ?? []).map((item) => (
                    <li key={item.id}>
                      {item.label} × {item.quantity}
                    </li>
                  ))}
                </ul>
              )}

              <div className="btn-row" style={{ marginTop: 12 }}>
                <button
                  type="button"
                  className="btn btn--secondary"
                  disabled={pdfBusyId === order.id}
                  onClick={() => void downloadReceipt(order)}
                >
                  {pdfBusyId === order.id
                    ? 'Generando PDF…'
                    : 'Descargar recibo PDF'}
                </button>
              </div>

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
                    {order.status === 'en_prestamo' && (
                      <button
                        type="button"
                        className="btn btn--secondary"
                        disabled={busyId === order.id}
                        onClick={() => void setStatus(order, 'atrasada')}
                      >
                        Marcar atrasada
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
                      <OrderLineEditor
                        orderId={order.id}
                        items={order.order_items ?? []}
                        onChanged={() => load(true)}
                      />
                      <label className="field">
                        <span>Uso o justificación (opcional)</span>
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
                      <ScheduleField
                        id={`retiro-${order.id}`}
                        label="RETIRO"
                        prominent
                        value={draft.pickupAt}
                        allowSaturday={scheduleAllowsSaturday(
                          currentLineKinds(order.order_items?.length ?? 0),
                        )}
                        onChange={(pickupAt) =>
                          updateDraft(order.id, { pickupAt })
                        }
                      />
                      <ScheduleField
                        id={`devolucion-${order.id}`}
                        label="DEVOLUCIÓN"
                        prominent
                        value={draft.returnAt}
                        allowSaturday={scheduleAllowsSaturday(
                          currentLineKinds(order.order_items?.length ?? 0),
                        )}
                        onChange={(returnAt) =>
                          updateDraft(order.id, { returnAt })
                        }
                      />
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
                  Estado terminal: sin más acciones de flujo.
                </p>
              )}

              <div
                className={`order-freshness order-freshness--${freshness.tone}`}
                title={`Enviado ${new Date(order.created_at).toLocaleString('es-EC')}`}
              >
                <span className="order-freshness__mark" aria-hidden="true" />
                <span className="order-freshness__label">
                  {freshness.label}
                </span>
              </div>
            </article>
          )
        })}
      </div>
    </>
  )
}

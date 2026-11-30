import { ORDER_STATUS_LABEL, type OrderStatus } from '../types/orders'

const TONE: Record<OrderStatus, string> = {
  en_carrito: 'badge--muted',
  pendiente: 'badge--warning',
  aprobada: 'badge--success',
  rechazada: 'badge--danger',
  cancelada: 'badge--muted',
  en_prestamo: 'badge--success',
  atrasada: 'badge--warning',
  completada: 'badge--success',
}

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span className={`badge ${TONE[status]}`}>
      {ORDER_STATUS_LABEL[status]}
    </span>
  )
}

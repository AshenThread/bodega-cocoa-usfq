export type OrderStatus =
  | 'en_carrito'
  | 'pendiente'
  | 'aprobada'
  | 'rechazada'
  | 'cancelada'
  | 'en_prestamo'
  | 'atrasada'
  | 'completada'

export type Profile = {
  id: string
  email: string
  full_name: string | null
  role: 'usuario' | 'admin'
  blocked_until: string | null
  block_reason: string | null
}

export type OrderItem = {
  id: string
  order_id: string
  product_id: number | null
  asset_id: number | null
  stock_item_id: number | null
  kit_id: number | null
  quantity: number
  label: string
  created_at: string
}

export type Order = {
  id: string
  user_id: string
  status: OrderStatus
  use_comment: string | null
  pickup_at: string | null
  return_at: string | null
  admin_note: string | null
  decided_at: string | null
  decided_by: string | null
  cart_expires_at: string | null
  created_at: string
  updated_at: string
  order_items?: OrderItem[]
  profiles?: Pick<Profile, 'email' | 'full_name'> | null
}

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  en_carrito: 'En carrito',
  pendiente: 'Pendiente de aprobación',
  aprobada: 'Aprobada',
  rechazada: 'Rechazada',
  cancelada: 'Cancelada',
  en_prestamo: 'En préstamo',
  atrasada: 'Atrasada',
  completada: 'Completada',
}

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { currentLineKinds, scheduleAllowsSaturday, validateBodegaSchedule } from '../lib/bodegaHours'
import { supabase } from '../lib/supabase'
import type { Order, OrderItem } from '../types/orders'
import { useAuth } from './AuthContext'

type AddLineInput =
  | { kind: 'asset'; assetId: number; productId: number; label: string }
  | { kind: 'stock'; stockItemId: number; productId: number; label: string; quantity: number }
  | { kind: 'kit'; kitId: number; label: string }

type CartContextValue = {
  cart: Order | null
  items: OrderItem[]
  loading: boolean
  itemCount: number
  /** Se incrementa tras un alta exitosa: el nav anima el enlace Carrito. */
  cartCue: number
  refreshCart: () => Promise<void>
  addLine: (input: AddLineInput) => Promise<string | null>
  removeLine: (itemId: string) => Promise<string | null>
  submitCart: (input: {
    useComment: string
    pickupAt: string
    returnAt: string
  }) => Promise<string | null>
}

const CartContext = createContext<CartContextValue | null>(null)
const CART_TTL_MS = 60 * 60 * 1000

export function CartProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const [cart, setCart] = useState<Order | null>(null)
  const [loading, setLoading] = useState(false)
  const [cartCue, setCartCue] = useState(0)

  const expireIfNeeded = useCallback(async (order: Order) => {
    if (!order.cart_expires_at) return order
    if (new Date(order.cart_expires_at).getTime() > Date.now()) return order
    await supabase.from('orders').delete().eq('id', order.id)
    return null
  }, [])

  const refreshCart = useCallback(async () => {
    if (!user) {
      setCart(null)
      return
    }
    setLoading(true)
    const { data, error } = await supabase
      .from('orders')
      .select('*, order_items(*)')
      .eq('user_id', user.id)
      .eq('status', 'en_carrito')
      .maybeSingle()

    if (error) {
      console.error(error)
      setCart(null)
      setLoading(false)
      return
    }

    if (!data) {
      setCart(null)
      setLoading(false)
      return
    }

    const alive = await expireIfNeeded(data as Order)
    setCart(alive)
    setLoading(false)
  }, [expireIfNeeded, user])

  useEffect(() => {
    void refreshCart()
  }, [refreshCart])

  const ensureCart = useCallback(async (): Promise<Order | null> => {
    if (!user) return null
    await refreshCart()

    const { data: existing } = await supabase
      .from('orders')
      .select('*, order_items(*)')
      .eq('user_id', user.id)
      .eq('status', 'en_carrito')
      .maybeSingle()

    if (existing) {
      const alive = await expireIfNeeded(existing as Order)
      if (alive) {
        setCart(alive)
        return alive
      }
    }

    const expires = new Date(Date.now() + CART_TTL_MS).toISOString()
    const { data: created, error } = await supabase
      .from('orders')
      .insert({
        user_id: user.id,
        status: 'en_carrito',
        cart_expires_at: expires,
      })
      .select('*, order_items(*)')
      .single()

    if (error) {
      console.error(error)
      return null
    }
    setCart(created as Order)
    return created as Order
  }, [expireIfNeeded, refreshCart, user])

  const touchExpiry = useCallback(async (orderId: string) => {
    const expires = new Date(Date.now() + CART_TTL_MS).toISOString()
    await supabase
      .from('orders')
      .update({ cart_expires_at: expires })
      .eq('id', orderId)
  }, [])

  const addLine = useCallback(
    async (input: AddLineInput) => {
      if (!user) return 'Inicia sesión para reservar'
      const order = await ensureCart()
      if (!order) return 'No se pudo crear el carrito'

      const row =
        input.kind === 'asset'
          ? {
              order_id: order.id,
              product_id: input.productId,
              asset_id: input.assetId,
              stock_item_id: null,
              kit_id: null,
              quantity: 1,
              label: input.label,
            }
          : input.kind === 'stock'
            ? {
                order_id: order.id,
                product_id: input.productId,
                asset_id: null,
                stock_item_id: input.stockItemId,
                kit_id: null,
                quantity: input.quantity,
                label: input.label,
              }
            : {
                order_id: order.id,
                product_id: null,
                asset_id: null,
                stock_item_id: null,
                kit_id: input.kitId,
                quantity: 1,
                label: input.label,
              }

      const { error } = await supabase.from('order_items').insert(row)
      if (error) {
        if (error.code === '23505') return 'Ese artículo ya está en el carrito'
        if (
          error.message.toLowerCase().includes('no está disponible') ||
          error.code === 'P0001'
        ) {
          return 'Esa unidad ya no está disponible. Elige otra o vuelve al catálogo.'
        }
        return error.message
      }
      await touchExpiry(order.id)
      await refreshCart()
      setCartCue((n) => n + 1)
      return null
    },
    [ensureCart, refreshCart, touchExpiry, user],
  )

  const removeLine = useCallback(
    async (itemId: string) => {
      const { error } = await supabase.from('order_items').delete().eq('id', itemId)
      if (error) return error.message
      await refreshCart()
      return null
    },
    [refreshCart],
  )

  const submitCart = useCallback(
    async (input: { useComment: string; pickupAt: string; returnAt: string }) => {
      if (!cart) return 'El carrito está vacío'
      const comment = input.useComment.trim()
      if (comment.length > 280) {
        return 'El comentario de uso puede tener hasta 280 caracteres'
      }
      const allowSaturday = scheduleAllowsSaturday(
        currentLineKinds(cart.order_items?.length ?? 0),
      )
      const scheduleError = validateBodegaSchedule(
        input.pickupAt,
        input.returnAt,
        allowSaturday,
      )
      if (scheduleError) return scheduleError
      if (!cart.order_items?.length) return 'Agrega al menos un artículo'

      const { error } = await supabase
        .from('orders')
        .update({
          status: 'pendiente',
          use_comment: comment || null,
          pickup_at: new Date(input.pickupAt).toISOString(),
          return_at: new Date(input.returnAt).toISOString(),
          cart_expires_at: null,
        })
        .eq('id', cart.id)
        .eq('status', 'en_carrito')

      if (error) return error.message
      setCart(null)
      return null
    },
    [cart],
  )

  const items = cart?.order_items ?? []
  const value = useMemo<CartContextValue>(
    () => ({
      cart,
      items,
      loading,
      itemCount: items.reduce((n, i) => n + i.quantity, 0),
      cartCue,
      refreshCart,
      addLine,
      removeLine,
      submitCart,
    }),
    [addLine, cart, cartCue, items, loading, refreshCart, removeLine, submitCart],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart debe usarse dentro de CartProvider')
  return ctx
}

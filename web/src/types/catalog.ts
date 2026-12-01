export type CatalogItem = {
  id: number
  name: string
  slug: string
  description: string | null
  category: string | null
  vendor: string | null
  model_number: string | null
  serialized_units: number
  stock_units: number
  image_url: string | null
}

export type AssetUnit = {
  id: number
  name: string
  serial_number: string | null
  status:
    | 'disponible'
    | 'ocupado'
    | 'reparacion'
    | 'mantenimiento'
    | 'danado'
    | 'extraviado'
    | 'baja'
  notes: string | null
}

export type StockItem = {
  id: number
  name: string
  quantity: number
  notes: string | null
}

export type KitItem = {
  product_id: number
  product: string
  asset_id: number | null
  quantity: number
}

export type KitRow = {
  id: number
  name: string
  slug: string
  description: string | null
  image_url: string | null
  available_count: number | null
  items: KitItem[]
}

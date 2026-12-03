import { supabase } from './supabase'

export function slugify(value: string): string {
  const base = value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
  return base || 'item'
}

export const CATALOG_PHOTO_HINT =
  'JPG, PNG o WEBP. Conviene que el lado largo ronde los 1200 px: se ve bien en el celular y no pesa de más. Máximo 4 MB. Es una foto del producto, no de cada número de serie.'

const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const PHOTO_MAX_BYTES = 4 * 1024 * 1024

export function assertCatalogPhoto(file: File): void {
  if (!PHOTO_TYPES.includes(file.type)) {
    throw new Error('La foto tiene que ser JPG, PNG o WEBP.')
  }
  if (file.size > PHOTO_MAX_BYTES) {
    throw new Error('La foto pasa de 4 MB. Bájale el tamaño y vuelve a subirla.')
  }
}

export async function uploadCatalogPhoto(file: File, nameHint: string): Promise<string> {
  assertCatalogPhoto(file)
  const ext = file.name.split('.').pop()?.toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg'
  const path = `${slugify(nameHint)}-${Date.now()}.${ext}`
  const { error } = await supabase.storage.from('catalogo').upload(path, file, {
    contentType: file.type || 'image/jpeg',
    upsert: false,
  })
  if (error) throw new Error(error.message)
  const { data } = supabase.storage.from('catalogo').getPublicUrl(path)
  return data.publicUrl
}

export async function setProductPhoto(
  productId: number,
  file: File,
  productName: string,
): Promise<void> {
  const url = await uploadCatalogPhoto(file, productName)
  const storagePath = url.split('/catalogo/').pop() ?? url
  const { error: clearError } = await supabase
    .from('product_images')
    .update({ is_primary: false })
    .eq('product_id', productId)
  if (clearError) throw new Error(clearError.message)
  const { error } = await supabase.from('product_images').insert({
    product_id: productId,
    storage_path: storagePath,
    url,
    is_primary: true,
    sort_order: 0,
    original_filename: file.name,
  })
  if (error) throw new Error(error.message)
}

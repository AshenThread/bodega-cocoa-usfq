import { useEffect, useState, type FormEvent } from 'react'
import { AdminGate } from '../components/AdminGate'
import { AdminNav } from '../components/AdminNav'
import { slugify, uploadCatalogPhoto, CATALOG_PHOTO_HINT } from '../lib/catalogMedia'
import { supabase } from '../lib/supabase'

type KitRow = {
  id: number
  name: string
  description: string | null
  image_url: string | null
  published_on_web: boolean
}

type Piece = {
  id: number
  kit_id: number
  product_id: number
  quantity: number
  product_name: string
}

type ProductOption = { id: number; name: string }

export function AdminKitsPage() {
  return (
    <AdminGate>
      <KitTools />
    </AdminGate>
  )
}

function KitTools() {
  const [kits, setKits] = useState<KitRow[]>([])
  const [pieces, setPieces] = useState<Piece[]>([])
  const [products, setProducts] = useState<ProductOption[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [info, setInfo] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [confirmId, setConfirmId] = useState<number | null>(null)

  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [photo, setPhoto] = useState<File | null>(null)
  const [addProduct, setAddProduct] = useState<Record<number, string>>({})
  const [addQty, setAddQty] = useState<Record<number, string>>({})

  async function reload() {
    const [kitRows, pieceRows, productRows] = await Promise.all([
      supabase.from('kits').select('id, name, description, image_url, published_on_web').order('name'),
      supabase.from('kit_items').select('id, kit_id, product_id, quantity, products(name)'),
      supabase.from('products').select('id, name').order('name'),
    ])
    if (kitRows.error || pieceRows.error || productRows.error) {
      setError(kitRows.error?.message ?? pieceRows.error?.message ?? productRows.error?.message ?? 'No se pudieron cargar los kits')
      return
    }
    setKits((kitRows.data ?? []) as KitRow[])
    setPieces(
      ((pieceRows.data ?? []) as Array<Piece & { products: { name: string } | { name: string }[] | null }>).map(
        (row) => {
          const related = Array.isArray(row.products) ? row.products[0] : row.products
          return {
            id: row.id,
            kit_id: row.kit_id,
            product_id: row.product_id,
            quantity: row.quantity,
            product_name: related?.name ?? `Producto ${row.product_id}`,
          }
        },
      ),
    )
    setProducts((productRows.data ?? []) as ProductOption[])
  }

  useEffect(() => {
    let cancelled = false
    void (async () => {
      setLoading(true)
      await reload()
      if (!cancelled) setLoading(false)
    })()
    return () => {
      cancelled = true
    }
  }, [])

  async function createKit(event: FormEvent) {
    event.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) {
      setError('El kit necesita un nombre')
      return
    }
    setBusy(true)
    setError(null)
    setInfo(null)
    let imageUrl: string | null = null
    let imagePath: string | null = null
    if (photo) {
      try {
        imageUrl = await uploadCatalogPhoto(photo, trimmed)
        imagePath = imageUrl.split('/catalogo/').pop() ?? null
      } catch (err) {
        setBusy(false)
        setError(err instanceof Error ? err.message : 'No se pudo subir la foto')
        return
      }
    }
    const { error: insertError } = await supabase.from('kits').insert({
      name: trimmed,
      slug: `${slugify(trimmed)}-${Date.now().toString(36)}`,
      description: description.trim() || null,
      published_on_web: true,
      image_url: imageUrl,
      image_path: imagePath,
    })
    setBusy(false)
    if (insertError) {
      setError(insertError.message)
      return
    }
    setName('')
    setDescription('')
    setPhoto(null)
    setInfo(`${trimmed} ya se puede armar.`)
    await reload()
  }

  async function addPiece(kitId: number) {
    const productId = Number(addProduct[kitId])
    const quantity = Number(addQty[kitId] || '1')
    if (!productId || quantity < 1) {
      setError('Elige un producto y una cantidad mayor a cero')
      return
    }
    setBusy(true)
    setError(null)
    const { error: insertError } = await supabase.from('kit_items').insert({
      kit_id: kitId,
      product_id: productId,
      quantity,
      source: 'admin',
    })
    setBusy(false)
    if (insertError) {
      setError(insertError.message)
      return
    }
    setInfo('Pieza agregada.')
    await reload()
  }

  async function removePiece(pieceId: number) {
    setBusy(true)
    setError(null)
    const { error: deleteError } = await supabase.from('kit_items').delete().eq('id', pieceId)
    setBusy(false)
    if (deleteError) {
      setError(deleteError.message)
      return
    }
    setInfo('Pieza quitada.')
    await reload()
  }

  async function disassemble(kit: KitRow) {
    if (confirmId !== kit.id) {
      setConfirmId(kit.id)
      return
    }
    setBusy(true)
    setError(null)
    const { error: itemsError } = await supabase.from('kit_items').delete().eq('kit_id', kit.id)
    if (itemsError) {
      setBusy(false)
      setError(itemsError.message)
      return
    }
    const { error: kitError } = await supabase
      .from('kits')
      .update({ published_on_web: false })
      .eq('id', kit.id)
    setBusy(false)
    setConfirmId(null)
    if (kitError) {
      setError(kitError.message)
      return
    }
    setInfo(`${kit.name} quedó desarmado y ya no se ofrece en el catálogo.`)
    await reload()
  }

  async function kitPhoto(kit: KitRow, file: File) {
    setBusy(true)
    setError(null)
    try {
      const imageUrl = await uploadCatalogPhoto(file, kit.name)
      const { error: updateError } = await supabase
        .from('kits')
        .update({
          image_url: imageUrl,
          image_path: imageUrl.split('/catalogo/').pop() ?? null,
        })
        .eq('id', kit.id)
      if (updateError) throw new Error(updateError.message)
      setInfo(`Foto de ${kit.name} actualizada.`)
      await reload()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo subir la foto')
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <section className="page-hero">
        <h1>Kits</h1>
        <p>Crear un kit, sumar o quitar piezas, cambiar la foto o desarmarlo.</p>
      </section>
      <AdminNav />
      {loading && <div className="state-block">Cargando kits…</div>}
      {error && <p className="form-msg form-msg--error">{error}</p>}
      {info && <p className="form-msg form-msg--info">{info}</p>}

      {!loading && (
        <>
          <form className="panel form-stack" onSubmit={(event) => void createKit(event)}>
            <h2>Kit nuevo</h2>
            <label className="field">
              <span>Nombre</span>
              <input value={name} onChange={(event) => setName(event.target.value)} required />
            </label>
            <label className="field">
              <span>Descripción</span>
              <textarea rows={3} value={description} onChange={(event) => setDescription(event.target.value)} />
            </label>
            <label className="field">
              <span>Foto</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(event) => setPhoto(event.target.files?.[0] ?? null)}
              />
              <span className="field__hint">{CATALOG_PHOTO_HINT}</span>
            </label>
            <button className="btn btn--primary" type="submit" disabled={busy}>
              Crear kit
            </button>
          </form>

          <div className="order-list" style={{ marginTop: 24 }}>
            {kits.map((kit) => {
              const kitPieces = pieces.filter((piece) => piece.kit_id === kit.id)
              return (
                <article key={kit.id} className="panel">
                  <div className="panel__head">
                    <h2>{kit.name}</h2>
                    {!kit.published_on_web && <span className="badge badge--muted">Desarmado</span>}
                  </div>
                  {kit.description && <p>{kit.description}</p>}
                  {kit.image_url && <img src={kit.image_url} alt="" width={160} height={120} />}
                  {kitPieces.length === 0 && <p className="field__hint">Sin piezas.</p>}
                  <ul className="unit-list">
                    {kitPieces.map((piece) => (
                      <li key={piece.id} className="unit-item">
                        <div className="unit-item__name">
                          {piece.product_name} × {piece.quantity}
                        </div>
                        <button
                          type="button"
                          className="btn btn--secondary"
                          disabled={busy}
                          onClick={() => void removePiece(piece.id)}
                        >
                          Quitar
                        </button>
                      </li>
                    ))}
                  </ul>
                  {kit.published_on_web && (
                    <div className="form-stack">
                      <label className="field">
                        <span>Agregar pieza</span>
                        <select
                          value={addProduct[kit.id] ?? ''}
                          onChange={(event) =>
                            setAddProduct((prev) => ({ ...prev, [kit.id]: event.target.value }))
                          }
                        >
                          <option value="">Elige un producto</option>
                          {products.map((product) => (
                            <option key={product.id} value={product.id}>
                              {product.name}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="field">
                        <span>Cantidad</span>
                        <input
                          type="number"
                          min={1}
                          value={addQty[kit.id] ?? '1'}
                          onChange={(event) =>
                            setAddQty((prev) => ({ ...prev, [kit.id]: event.target.value }))
                          }
                        />
                      </label>
                      <div className="btn-row">
                        <button
                          type="button"
                          className="btn btn--primary"
                          disabled={busy}
                          onClick={() => void addPiece(kit.id)}
                        >
                          Agregar pieza
                        </button>
                        <label className="field">
                          <span>Foto del kit</span>
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={(event) => {
                              const file = event.target.files?.[0]
                              if (file) void kitPhoto(kit, file)
                            }}
                          />
                          <span className="field__hint">{CATALOG_PHOTO_HINT}</span>
                        </label>
                        <button
                          type="button"
                          className="btn btn--danger"
                          disabled={busy}
                          onClick={() => void disassemble(kit)}
                        >
                          {confirmId === kit.id ? 'Confirmar desarmar' : 'Desarmar'}
                        </button>
                      </div>
                    </div>
                  )}
                </article>
              )
            })}
          </div>
        </>
      )}
    </>
  )
}

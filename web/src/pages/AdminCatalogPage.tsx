import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { AdminGate } from '../components/AdminGate'
import { AdminNav } from '../components/AdminNav'
import { setProductPhoto, slugify, CATALOG_PHOTO_HINT } from '../lib/catalogMedia'
import { supabase } from '../lib/supabase'
import type { CatalogItem } from '../types/catalog'

type Category = { id: number; name: string }

export function AdminCatalogPage() {
  return (
    <AdminGate>
      <CatalogTools />
    </AdminGate>
  )
}

function CatalogTools() {
  const [catalog, setCatalog] = useState<CatalogItem[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [info, setInfo] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const [name, setName] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [vendor, setVendor] = useState('')
  const [model, setModel] = useState('')
  const [description, setDescription] = useState('')
  const [serial, setSerial] = useState('')
  const [photo, setPhoto] = useState<File | null>(null)

  const [query, setQuery] = useState('')
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [unitSerial, setUnitSerial] = useState('')
  const [unitNotes, setUnitNotes] = useState('')
  const [unitPhoto, setUnitPhoto] = useState<File | null>(null)

  async function reload() {
    const [products, cats] = await Promise.all([
      supabase.from('v_catalogo').select('id, name, category, image_url').order('name'),
      supabase.from('categories').select('id, name').order('name'),
    ])
    if (products.error || cats.error) {
      setError(products.error?.message ?? cats.error?.message ?? 'No se pudo cargar el catálogo')
      return
    }
    setCatalog((products.data ?? []) as CatalogItem[])
    setCategories((cats.data ?? []) as Category[])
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

  const hits = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (q.length < 2) return []
    return catalog.filter((item) => item.name.toLowerCase().includes(q)).slice(0, 8)
  }, [catalog, query])

  const selected = catalog.find((item) => item.id === selectedId) ?? null

  async function createProduct(event: FormEvent) {
    event.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) {
      setError('El nombre del producto es obligatorio')
      return
    }
    setBusy(true)
    setError(null)
    setInfo(null)
    const slug = `${slugify(trimmed)}-${Date.now().toString(36)}`
    const { data, error: insertError } = await supabase
      .from('products')
      .insert({
        name: trimmed,
        slug,
        description: description.trim() || null,
        category_id: categoryId ? Number(categoryId) : null,
        vendor: vendor.trim() || null,
        model_number: model.trim() || null,
      })
      .select('id')
      .single()
    if (insertError || !data) {
      setBusy(false)
      setError(insertError?.message ?? 'No se pudo crear el producto')
      return
    }
    const productId = data.id as number
    if (serial.trim()) {
      const { error: assetError } = await supabase.from('assets').insert({
        product_id: productId,
        name: trimmed,
        serial_number: serial.trim(),
        status: 'disponible',
        published_on_web: true,
      })
      if (assetError) {
        setBusy(false)
        setError(assetError.message)
        return
      }
    }
    if (photo) {
      try {
        await setProductPhoto(productId, photo, trimmed)
      } catch (err) {
        setBusy(false)
        setError(err instanceof Error ? err.message : 'No se pudo subir la foto')
        return
      }
    }
    setBusy(false)
    setName('')
    setVendor('')
    setModel('')
    setDescription('')
    setSerial('')
    setPhoto(null)
    setInfo(`${trimmed} ya está en el catálogo.`)
    await reload()
  }

  async function addUnit(event: FormEvent) {
    event.preventDefault()
    if (!selected) return
    setBusy(true)
    setError(null)
    setInfo(null)
    const { error: assetError } = await supabase.from('assets').insert({
      product_id: selected.id,
      name: selected.name,
      serial_number: unitSerial.trim() || null,
      notes: unitNotes.trim() || null,
      status: 'disponible',
      published_on_web: true,
    })
    if (assetError) {
      setBusy(false)
      setError(assetError.message)
      return
    }
    if (unitPhoto) {
      try {
        await setProductPhoto(selected.id, unitPhoto, selected.name)
      } catch (err) {
        setBusy(false)
        setError(err instanceof Error ? err.message : 'La unidad se creó, pero la foto no se subió')
        return
      }
    }
    setBusy(false)
    setUnitSerial('')
    setUnitNotes('')
    setUnitPhoto(null)
    setInfo(`Nueva unidad de ${selected.name}.`)
    await reload()
  }

  async function replacePhoto(event: FormEvent) {
    event.preventDefault()
    if (!selected || !unitPhoto) {
      setError('Elige una foto')
      return
    }
    setBusy(true)
    setError(null)
    setInfo(null)
    try {
      await setProductPhoto(selected.id, unitPhoto, selected.name)
      setUnitPhoto(null)
      setInfo(`Foto de ${selected.name} actualizada.`)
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
        <h1>Catálogo</h1>
        <p>Un producto nuevo, o una unidad más dentro de un producto que ya existe. La foto es del producto.</p>
      </section>
      <AdminNav />
      {loading && <div className="state-block">Cargando catálogo…</div>}
      {error && <p className="form-msg form-msg--error">{error}</p>}
      {info && <p className="form-msg form-msg--info">{info}</p>}

      {!loading && (
        <div className="cart-layout">
          <form className="panel form-stack" onSubmit={(event) => void createProduct(event)}>
            <h2>Producto nuevo</h2>
            <label className="field">
              <span>Nombre</span>
              <input value={name} onChange={(event) => setName(event.target.value)} required />
            </label>
            <label className="field">
              <span>Categoría</span>
              <select value={categoryId} onChange={(event) => setCategoryId(event.target.value)}>
                <option value="">Sin categoría</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>Marca</span>
              <input value={vendor} onChange={(event) => setVendor(event.target.value)} />
            </label>
            <label className="field">
              <span>Modelo</span>
              <input value={model} onChange={(event) => setModel(event.target.value)} />
            </label>
            <label className="field">
              <span>Descripción</span>
              <textarea rows={3} value={description} onChange={(event) => setDescription(event.target.value)} />
            </label>
            <label className="field">
              <span>Serie de la primera unidad (opcional)</span>
              <input value={serial} onChange={(event) => setSerial(event.target.value)} />
            </label>
            <label className="field">
              <span>Foto del producto</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(event) => setPhoto(event.target.files?.[0] ?? null)}
              />
              <span className="field__hint">{CATALOG_PHOTO_HINT}</span>
            </label>
            <button className="btn btn--primary" type="submit" disabled={busy}>
              {busy ? 'Guardando…' : 'Guardar producto'}
            </button>
          </form>

          <form className="panel form-stack" onSubmit={(event) => void addUnit(event)}>
            <h2>Unidad en un producto existente</h2>
            <label className="field">
              <span>Buscar producto</span>
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Nombre, al menos dos letras"
              />
            </label>
            {hits.length > 0 && (
              <ul className="line-results">
                {hits.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      className="line-results__btn"
                      aria-pressed={selectedId === item.id}
                      onClick={() => setSelectedId(item.id)}
                    >
                      <span>{item.name}</span>
                      {item.category && <span className="field__hint">{item.category}</span>}
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {selected && (
              <>
                <p className="unit-item__name">{selected.name}</p>
                {selected.image_url && (
                  <img src={selected.image_url} alt="" width={160} height={120} />
                )}
                <label className="field">
                  <span>Serie de la unidad nueva</span>
                  <input value={unitSerial} onChange={(event) => setUnitSerial(event.target.value)} />
                </label>
                <label className="field">
                  <span>Nota</span>
                  <input value={unitNotes} onChange={(event) => setUnitNotes(event.target.value)} />
                </label>
                <label className="field">
                  <span>Foto del producto (opcional)</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(event) => setUnitPhoto(event.target.files?.[0] ?? null)}
                  />
                  <span className="field__hint">
                    Si la subes aquí, reemplaza la foto del producto entero. {CATALOG_PHOTO_HINT}
                  </span>
                </label>
                <div className="btn-row">
                  <button className="btn btn--primary" type="submit" disabled={busy}>
                    Agregar unidad
                  </button>
                  <button
                    className="btn btn--secondary"
                    type="button"
                    disabled={busy || !unitPhoto}
                    onClick={(event) => void replacePhoto(event)}
                  >
                    Solo subir foto
                  </button>
                </div>
              </>
            )}
          </form>
        </div>
      )}
    </>
  )
}

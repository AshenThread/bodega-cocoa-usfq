import { useEffect, useMemo, useState } from 'react'
import { ProductCard } from '../components/ProductCard'
import { supabase } from '../lib/supabase'
import type { CatalogItem } from '../types/catalog'

export function CatalogPage() {
  const [items, setItems] = useState<CatalogItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('todas')

  useEffect(() => {
    let cancelled = false

    async function load() {
      setLoading(true)
      setError(null)
      const { data, error: fetchError } = await supabase
        .from('v_catalogo')
        .select('*')
        .order('name')

      if (cancelled) return

      if (fetchError) {
        setError(fetchError.message)
        setItems([])
      } else {
        setItems((data ?? []) as CatalogItem[])
      }
      setLoading(false)
    }

    void load()
    return () => {
      cancelled = true
    }
  }, [])

  const categories = useMemo(() => {
    const set = new Set<string>()
    for (const item of items) {
      if (item.category) set.add(item.category)
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'es'))
  }, [items])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return items.filter((item) => {
      if (category !== 'todas' && item.category !== category) return false
      if (!q) return true
      return (
        item.name.toLowerCase().includes(q) ||
        (item.vendor?.toLowerCase().includes(q) ?? false) ||
        (item.model_number?.toLowerCase().includes(q) ?? false)
      )
    })
  }, [items, query, category])

  return (
    <>
      <section className="page-hero">
        <h1>Catálogo de equipos</h1>
        <p>
          Inventario COCOA de demostración: 30 productos del catálogo de
          estudiantes, con estado de unidades y fotos desde Supabase.
        </p>
      </section>

      <div className="toolbar">
        <div className="field">
          <label htmlFor="search">Buscar</label>
          <input
            id="search"
            type="search"
            placeholder="Nombre, marca o modelo"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor="category">Categoría</label>
          <select
            id="category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="todas">Todas</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="meta-row">
        <span>
          {filtered.length} de {items.length} productos
        </span>
      </div>

      {loading && <div className="state-block">Cargando catálogo…</div>}
      {error && (
        <div className="state-block state-block--error">
          No se pudo cargar el catálogo: {error}
        </div>
      )}
      {!loading && !error && filtered.length === 0 && (
        <div className="state-block">No hay productos con ese filtro.</div>
      )}

      <div className="grid">
        {filtered.map((item) => (
          <ProductCard key={item.id} item={item} />
        ))}
      </div>
    </>
  )
}

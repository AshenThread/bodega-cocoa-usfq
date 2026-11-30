import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import type { KitRow } from '../types/catalog'

export function KitsPage() {
  const [kits, setKits] = useState<KitRow[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    async function load() {
      setLoading(true)
      setError(null)
      const { data, error: fetchError } = await supabase
        .from('v_kits')
        .select('*')
        .order('name')

      if (cancelled) return

      if (fetchError) {
        setError(fetchError.message)
        setKits([])
      } else {
        setKits((data ?? []) as KitRow[])
      }
      setLoading(false)
    }

    void load()
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <>
      <section className="page-hero">
        <h1>Kits</h1>
        <p>
          Conjuntos prestables del catálogo demo. Cada kit muestra su contenido
          (producto × cantidad).
        </p>
      </section>

      {loading && <div className="state-block">Cargando kits…</div>}
      {error && (
        <div className="state-block state-block--error">
          No se pudieron cargar los kits: {error}
        </div>
      )}
      {!loading && !error && kits.length === 0 && (
        <div className="state-block">No hay kits en el catálogo.</div>
      )}

      <div className="grid">
        {kits.map((kit) => (
          <article key={kit.id} className="card">
            <div className="card__media">
              {kit.image_url ? (
                <img src={kit.image_url} alt={kit.name} loading="lazy" />
              ) : (
                <div className="card__placeholder">Sin foto</div>
              )}
            </div>
            <div className="card__body">
              <span className="card__category">Kit</span>
              <h2 className="card__title">{kit.name}</h2>
              {kit.description && (
                <p style={{ margin: 0, color: '#555', fontSize: '14px' }}>
                  {kit.description}
                </p>
              )}
              <div className="card__stats">
                {typeof kit.available_count === 'number' && (
                  <span className="badge badge--success">
                    Disponibles {kit.available_count}
                  </span>
                )}
                <span className="badge badge--muted">
                  {kit.items?.length ?? 0} componentes
                </span>
              </div>
              {kit.items?.length > 0 && (
                <ul className="kit-items">
                  {kit.items.map((item, idx) => (
                    <li key={`${kit.id}-${item.product_id}-${idx}`}>
                      {item.product} × {item.quantity}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </article>
        ))}
      </div>
    </>
  )
}

import { useEffect, useMemo, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { AdminNav } from '../components/AdminNav'
import { StatusBadge } from '../components/StatusBadge'
import { useAuth } from '../context/AuthContext'
import {
  ADMIN_ASSET_STATUSES,
  ASSET_STATUS_LABEL,
  type AssetStatus,
} from '../lib/assetStatus'
import { supabase } from '../lib/supabase'

type ProductImage = {
  url: string
  is_primary: boolean
  sort_order: number
}

type InventoryRow = {
  id: number
  name: string
  serial_number: string | null
  status: AssetStatus
  notes: string | null
  product_id: number
  products: {
    name: string
    slug: string
    categories: { name: string } | null
    product_images: ProductImage[] | null
  } | null
}

type StatusFilter = 'todas' | AssetStatus

function pickImageUrl(row: InventoryRow): string | null {
  const images = row.products?.product_images ?? []
  if (images.length === 0) return null
  const primary = images.find((img) => img.is_primary)
  if (primary?.url) return primary.url
  return [...images].sort((a, b) => a.sort_order - b.sort_order)[0]?.url ?? null
}

function normalizeStatus(status: string): AssetStatus {
  if (status === 'mantenimiento') return 'reparacion'
  if (
    status === 'disponible' ||
    status === 'ocupado' ||
    status === 'reparacion' ||
    status === 'danado' ||
    status === 'extraviado' ||
    status === 'baja'
  ) {
    return status
  }
  return 'disponible'
}

export function AdminInventoryPage() {
  const { user, isAdmin, loading: authLoading } = useAuth()
  const [rows, setRows] = useState<InventoryRow[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [ok, setOk] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('todas')
  const [busyId, setBusyId] = useState<number | null>(null)
  const [drafts, setDrafts] = useState<
    Record<number, { status: AssetStatus; notes: string }>
  >({})

  async function load() {
    setLoading(true)
    setError(null)
    const { data, error: fetchError } = await supabase
      .from('assets')
      .select(
        `
        id,
        name,
        serial_number,
        status,
        notes,
        product_id,
        products(
          name,
          slug,
          categories(name),
          product_images(url, is_primary, sort_order)
        )
      `,
      )
      .order('name')

    if (fetchError) {
      setError(fetchError.message)
      setRows([])
    } else {
      const list = (data as unknown as InventoryRow[]) ?? []
      setRows(list)
      setDrafts(
        Object.fromEntries(
          list.map((row) => [
            row.id,
            {
              status: normalizeStatus(row.status),
              notes: row.notes ?? '',
            },
          ]),
        ),
      )
    }
    setLoading(false)
  }

  useEffect(() => {
    if (isAdmin) void load()
  }, [isAdmin])

  const summary = useMemo(() => {
    const counts: Record<string, number> = {
      total: rows.length,
      disponible: 0,
      ocupado: 0,
      reparacion: 0,
      danado: 0,
      extraviado: 0,
      otros: 0,
    }
    for (const row of rows) {
      const st = normalizeStatus(row.status)
      if (st in counts) counts[st] += 1
      else counts.otros += 1
    }
    return counts
  }, [rows])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return rows.filter((row) => {
      const st = normalizeStatus(row.status)
      if (statusFilter !== 'todas' && st !== statusFilter) return false
      if (!q) return true
      const hay = [
        row.name,
        row.serial_number ?? '',
        String(row.id),
        row.products?.name ?? '',
        row.products?.categories?.name ?? '',
        row.notes ?? '',
      ]
        .join(' ')
        .toLowerCase()
      return hay.includes(q)
    })
  }, [rows, search, statusFilter])

  if (!authLoading && !user) return <Navigate to="/login" replace />
  if (!authLoading && user && !isAdmin) {
    return (
      <div className="state-block state-block--error">
        Solo administradores pueden gestionar inventario.
      </div>
    )
  }

  async function saveStatus(row: InventoryRow) {
    const draft = drafts[row.id]
    if (!draft) return
    setBusyId(row.id)
    setError(null)
    setOk(null)
    const { error: updError } = await supabase
      .from('assets')
      .update({
        status: draft.status,
        notes: draft.notes.trim() || null,
      })
      .eq('id', row.id)

    setBusyId(null)
    if (updError) {
      setError(updError.message)
      return
    }

    if (draft.status === 'disponible' || draft.status === 'ocupado') {
      await supabase.rpc('sync_asset_status_from_holds', {
        p_asset_id: row.id,
      })
    }

    setOk(
      `Unidad #${row.id} actualizada a ${ASSET_STATUS_LABEL[draft.status]}.`,
    )
    await load()
  }

  async function quickSetStatus(row: InventoryRow, status: AssetStatus) {
    updateDraft(row.id, { status })
    setBusyId(row.id)
    setError(null)
    setOk(null)
    const notes = drafts[row.id]?.notes ?? row.notes ?? ''
    const { error: updError } = await supabase
      .from('assets')
      .update({
        status,
        notes: notes.trim() || null,
      })
      .eq('id', row.id)

    setBusyId(null)
    if (updError) {
      setError(updError.message)
      return
    }

    if (status === 'disponible' || status === 'ocupado') {
      await supabase.rpc('sync_asset_status_from_holds', {
        p_asset_id: row.id,
      })
    }

    setOk(`Unidad #${row.id} → ${ASSET_STATUS_LABEL[status]}.`)
    await load()
  }

  function updateDraft(
    id: number,
    patch: Partial<{ status: AssetStatus; notes: string }>,
  ) {
    setDrafts((prev) => ({
      ...prev,
      [id]: {
        status: prev[id]?.status ?? 'disponible',
        notes: prev[id]?.notes ?? '',
        ...patch,
      },
    }))
  }

  function toggleFilter(next: StatusFilter) {
    setStatusFilter((prev) => (prev === next ? 'todas' : next))
  }

  return (
    <>
      <section className="page-hero">
        <h1>Inventario</h1>
        <p>
          Vista en tarjetas: identifica cada unidad por foto y cambia su
          estado en un toque.
        </p>
      </section>

      <AdminNav />

      {!loading && (
        <div className="admin-stats" aria-label="Resumen de inventario">
          <button
            type="button"
            className={
              statusFilter === 'todas'
                ? 'admin-stats__cell admin-stats__cell--btn admin-stats__cell--active'
                : 'admin-stats__cell admin-stats__cell--btn'
            }
            onClick={() => setStatusFilter('todas')}
          >
            <span className="admin-stats__value">{summary.total}</span>
            <span className="admin-stats__label">Total</span>
          </button>
          {(
            [
              ['disponible', summary.disponible, 'aprobada'],
              ['ocupado', summary.ocupado, ''],
              ['reparacion', summary.reparacion, 'pendiente'],
              ['danado', summary.danado, 'rechazada'],
              ['extraviado', summary.extraviado, 'rechazada'],
            ] as const
          ).map(([status, value, tone]) => (
            <button
              key={status}
              type="button"
              className={[
                'admin-stats__cell',
                'admin-stats__cell--btn',
                tone ? `admin-stats__cell--${tone}` : '',
                statusFilter === status ? 'admin-stats__cell--active' : '',
              ]
                .filter(Boolean)
                .join(' ')}
              onClick={() => toggleFilter(status)}
              aria-pressed={statusFilter === status}
            >
              <span className="admin-stats__value">{value}</span>
              <span className="admin-stats__label">
                {ASSET_STATUS_LABEL[status]}
              </span>
            </button>
          ))}
        </div>
      )}

      <section className="admin-tools panel" aria-label="Filtros de inventario">
        <div className="admin-tools__filters admin-tools__filters--inventory">
          <label className="field">
            <span>Buscar unidad</span>
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Nombre, serie, producto o ID"
            />
          </label>
          <div className="btn-row admin-tools__actions">
            <button
              type="button"
              className="btn btn--secondary"
              disabled={loading}
              onClick={() => void load()}
            >
              Actualizar
            </button>
            {(search || statusFilter !== 'todas') && (
              <button
                type="button"
                className="btn btn--secondary"
                onClick={() => {
                  setSearch('')
                  setStatusFilter('todas')
                }}
              >
                Limpiar filtros
              </button>
            )}
            <span className="panel__meta" style={{ margin: 0 }}>
              {filtered.length} tarjetas
            </span>
          </div>
        </div>
        <p className="field__hint">
          Pulsa un contador arriba para filtrar. Dañado y extraviado quedan
          ocultos del catálogo de estudiantes.
        </p>
      </section>

      {loading && <div className="state-block">Cargando inventario…</div>}
      {error && (
        <div className="state-block state-block--error">{error}</div>
      )}
      {ok && <div className="state-block state-block--ok">{ok}</div>}
      {!loading && filtered.length === 0 && (
        <div className="state-block">No hay unidades con esos filtros.</div>
      )}

      <div className="inventory-grid">
        {filtered.map((row) => {
          const draft = drafts[row.id] ?? {
            status: normalizeStatus(row.status),
            notes: row.notes ?? '',
          }
          const dirty =
            draft.status !== normalizeStatus(row.status) ||
            draft.notes !== (row.notes ?? '')
          const imageUrl = pickImageUrl(row)
          const productName = row.products?.name ?? 'Producto'
          const category = row.products?.categories?.name ?? 'Sin categoría'
          const current = normalizeStatus(row.status)

          return (
            <article
              key={row.id}
              className={`inventory-card inventory-card--${current}`}
            >
              <div className="inventory-card__media">
                {imageUrl ? (
                  <img
                    src={imageUrl}
                    alt={productName}
                    width={480}
                    height={360}
                    loading="lazy"
                    decoding="async"
                  />
                ) : (
                  <div className="card__placeholder">Sin foto</div>
                )}
                <div className="inventory-card__badge">
                  <StatusBadge status={row.status} />
                </div>
                <span className="inventory-card__id">#{row.id}</span>
              </div>

              <div className="inventory-card__body">
                <span className="card__category">{category}</span>
                <h2 className="inventory-card__title">{row.name}</h2>
                <p className="inventory-card__meta">
                  {productName}
                  {row.serial_number ? ` · Serie ${row.serial_number}` : ''}
                </p>

                <div
                  className="inventory-card__quick"
                  role="group"
                  aria-label={`Estado rápido unidad ${row.id}`}
                >
                  {ADMIN_ASSET_STATUSES.map((status) => (
                    <button
                      key={status}
                      type="button"
                      className={
                        draft.status === status
                          ? `inventory-chip inventory-chip--${status} inventory-chip--on`
                          : `inventory-chip inventory-chip--${status}`
                      }
                      disabled={busyId === row.id}
                      onClick={() => void quickSetStatus(row, status)}
                      aria-pressed={draft.status === status}
                      title={ASSET_STATUS_LABEL[status]}
                    >
                      {ASSET_STATUS_LABEL[status]}
                    </button>
                  ))}
                </div>

                <label className="field">
                  <span>Nota</span>
                  <input
                    value={draft.notes}
                    onChange={(e) =>
                      updateDraft(row.id, { notes: e.target.value })
                    }
                    placeholder="Detalle para el equipo…"
                  />
                </label>

                <div className="btn-row">
                  <button
                    type="button"
                    className="btn btn--primary"
                    disabled={!dirty || busyId === row.id}
                    onClick={() => void saveStatus(row)}
                  >
                    {busyId === row.id ? 'Guardando…' : 'Guardar nota'}
                  </button>
                  {dirty && (
                    <button
                      type="button"
                      className="btn btn--secondary"
                      disabled={busyId === row.id}
                      onClick={() =>
                        updateDraft(row.id, {
                          status: normalizeStatus(row.status),
                          notes: row.notes ?? '',
                        })
                      }
                    >
                      Descartar
                    </button>
                  )}
                </div>
              </div>
            </article>
          )
        })}
      </div>
    </>
  )
}

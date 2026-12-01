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

type ProductGroup = {
  productId: number
  productName: string
  category: string
  imageUrl: string | null
  units: InventoryRow[]
  counts: Record<AssetStatus | 'total', number>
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

function emptyCounts(): Record<AssetStatus | 'total', number> {
  return {
    total: 0,
    disponible: 0,
    ocupado: 0,
    reparacion: 0,
    mantenimiento: 0,
    danado: 0,
    extraviado: 0,
    baja: 0,
  }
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
  const [openIds, setOpenIds] = useState<Set<number>>(new Set())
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
    const counts = {
      total: rows.length,
      disponible: 0,
      ocupado: 0,
      reparacion: 0,
      danado: 0,
      extraviado: 0,
    }
    for (const row of rows) {
      const st = normalizeStatus(row.status)
      if (st === 'disponible') counts.disponible += 1
      else if (st === 'ocupado') counts.ocupado += 1
      else if (st === 'reparacion') counts.reparacion += 1
      else if (st === 'danado') counts.danado += 1
      else if (st === 'extraviado') counts.extraviado += 1
    }
    return counts
  }, [rows])

  const groups = useMemo(() => {
    const q = search.trim().toLowerCase()
    const map = new Map<number, ProductGroup>()

    for (const row of rows) {
      const st = normalizeStatus(row.status)
      if (statusFilter !== 'todas' && st !== statusFilter) continue

      if (q) {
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
        if (!hay.includes(q)) continue
      }

      const existing = map.get(row.product_id)
      if (existing) {
        existing.units.push(row)
        existing.counts.total += 1
        existing.counts[st] += 1
      } else {
        const counts = emptyCounts()
        counts.total = 1
        counts[st] = 1
        map.set(row.product_id, {
          productId: row.product_id,
          productName: row.products?.name ?? row.name,
          category: row.products?.categories?.name ?? 'Sin categoría',
          imageUrl: pickImageUrl(row),
          units: [row],
          counts,
        })
      }
    }

    return [...map.values()].sort((a, b) =>
      a.productName.localeCompare(b.productName, 'es'),
    )
  }, [rows, search, statusFilter])

  // Al filtrar o buscar, abre los productos que coinciden.
  useEffect(() => {
    if (statusFilter === 'todas' && !search.trim()) return
    setOpenIds(new Set(groups.map((g) => g.productId)))
  }, [statusFilter, search, groups])

  if (!authLoading && !user) return <Navigate to="/login" replace />
  if (!authLoading && user && !isAdmin) {
    return (
      <div className="state-block state-block--error">
        Solo administradores pueden gestionar inventario.
      </div>
    )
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

  async function persistStatus(
    row: InventoryRow,
    status: AssetStatus,
    notes: string,
  ) {
    setBusyId(row.id)
    setError(null)
    setOk(null)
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

  async function saveNotes(row: InventoryRow) {
    const draft = drafts[row.id]
    if (!draft) return
    await persistStatus(row, draft.status, draft.notes)
  }

  async function quickSetStatus(row: InventoryRow, status: AssetStatus) {
    const notes = drafts[row.id]?.notes ?? row.notes ?? ''
    updateDraft(row.id, { status })
    await persistStatus(row, status, notes)
  }

  function toggleGroup(productId: number) {
    setOpenIds((prev) => {
      const next = new Set(prev)
      if (next.has(productId)) next.delete(productId)
      else next.add(productId)
      return next
    })
  }

  function expandAll() {
    setOpenIds(new Set(groups.map((g) => g.productId)))
  }

  function collapseAll() {
    setOpenIds(new Set())
  }

  function toggleFilter(next: StatusFilter) {
    setStatusFilter((prev) => (prev === next ? 'todas' : next))
  }

  const unitCount = groups.reduce((n, g) => n + g.units.length, 0)

  return (
    <>
      <section className="page-hero">
        <h1>Inventario</h1>
        <p>
          Una tarjeta por producto. Despliega para gestionar cada unidad
          (serie / estado) sin repetir la foto.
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
            <span>Buscar producto o unidad</span>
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
              disabled={loading || groups.length === 0}
              onClick={expandAll}
            >
              Expandir todo
            </button>
            <button
              type="button"
              className="btn btn--secondary"
              disabled={loading || openIds.size === 0}
              onClick={collapseAll}
            >
              Contraer todo
            </button>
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
              {groups.length} productos · {unitCount} unidades
            </span>
          </div>
        </div>
        <p className="field__hint">
          Pulsa la fila del producto para ver sus unidades. Dañado y
          extraviado quedan ocultos del catálogo de estudiantes.
        </p>
      </section>

      {loading && <div className="state-block">Cargando inventario…</div>}
      {error && (
        <div className="state-block state-block--error">{error}</div>
      )}
      {ok && <div className="state-block state-block--ok">{ok}</div>}
      {!loading && groups.length === 0 && (
        <div className="state-block">No hay unidades con esos filtros.</div>
      )}

      <div className="inventory-accordion">
        {groups.map((group) => {
          const open = openIds.has(group.productId)
          const panelId = `inventory-panel-${group.productId}`
          const buttonId = `inventory-trigger-${group.productId}`

          return (
            <section
              key={group.productId}
              className={
                open
                  ? 'inventory-group inventory-group--open'
                  : 'inventory-group'
              }
            >
              <h2 className="inventory-group__heading">
                <button
                  type="button"
                  id={buttonId}
                  className="inventory-group__trigger"
                  aria-expanded={open}
                  aria-controls={panelId}
                  onClick={() => toggleGroup(group.productId)}
                >
                  <span className="inventory-group__thumb" aria-hidden="true">
                    {group.imageUrl ? (
                      <img
                        src={group.imageUrl}
                        alt=""
                        width={96}
                        height={72}
                        loading="lazy"
                        decoding="async"
                      />
                    ) : (
                      <span className="inventory-group__thumb-empty">Sin foto</span>
                    )}
                  </span>

                  <span className="inventory-group__copy">
                    <span className="card__category">{group.category}</span>
                    <span className="inventory-group__title">
                      {group.productName}
                    </span>
                    <span className="inventory-group__summary">
                      {group.counts.total} unidad
                      {group.counts.total === 1 ? '' : 'es'}
                      {group.counts.disponible > 0
                        ? ` · ${group.counts.disponible} disp.`
                        : ''}
                      {group.counts.ocupado > 0
                        ? ` · ${group.counts.ocupado} ocup.`
                        : ''}
                      {group.counts.reparacion > 0
                        ? ` · ${group.counts.reparacion} rep.`
                        : ''}
                      {group.counts.danado + group.counts.extraviado > 0
                        ? ` · ${group.counts.danado + group.counts.extraviado} baja`
                        : ''}
                    </span>
                  </span>

                  <span className="inventory-group__chevron" aria-hidden="true">
                    {open ? '−' : '+'}
                  </span>
                </button>
              </h2>

              <div
                id={panelId}
                role="region"
                aria-labelledby={buttonId}
                hidden={!open}
                className="inventory-group__panel"
              >
                <ul className="inventory-unit-list">
                  {group.units.map((row) => {
                    const draft = drafts[row.id] ?? {
                      status: normalizeStatus(row.status),
                      notes: row.notes ?? '',
                    }
                    const dirty =
                      draft.status !== normalizeStatus(row.status) ||
                      draft.notes !== (row.notes ?? '')

                    return (
                      <li key={row.id} className="inventory-unit">
                        <div className="inventory-unit__head">
                          <div>
                            <div className="inventory-unit__name">
                              #{row.id} · {row.name}
                            </div>
                            <p className="inventory-unit__meta">
                              {row.serial_number
                                ? `Serie ${row.serial_number}`
                                : 'Sin número de serie'}
                            </p>
                          </div>
                          <StatusBadge status={row.status} />
                        </div>

                        <div
                          className="inventory-card__quick"
                          role="group"
                          aria-label={`Estado unidad ${row.id}`}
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
                            onClick={() => void saveNotes(row)}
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
                      </li>
                    )
                  })}
                </ul>
              </div>
            </section>
          )
        })}
      </div>
    </>
  )
}

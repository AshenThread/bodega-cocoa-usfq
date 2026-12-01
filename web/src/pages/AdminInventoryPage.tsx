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
  } | null
}

type StatusFilter = 'todas' | AssetStatus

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
        'id, name, serial_number, status, notes, product_id, products(name, slug, categories(name))',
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

    // Si el admin deja disponible/ocupado, re-sincroniza con reservas activas.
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

  return (
    <>
      <section className="page-hero">
        <h1>Inventario</h1>
        <p>
          Controla el estado de cada unidad: disponible, ocupado, en
          reparación, dañado o extraviado. Ocupado se activa solo al
          reservar.
        </p>
      </section>

      <AdminNav />

      {!loading && (
        <div className="admin-stats" aria-label="Resumen de inventario">
          <div className="admin-stats__cell">
            <span className="admin-stats__value">{summary.total}</span>
            <span className="admin-stats__label">Total</span>
          </div>
          <div className="admin-stats__cell admin-stats__cell--aprobada">
            <span className="admin-stats__value">{summary.disponible}</span>
            <span className="admin-stats__label">Disponibles</span>
          </div>
          <div className="admin-stats__cell">
            <span className="admin-stats__value">{summary.ocupado}</span>
            <span className="admin-stats__label">Ocupados</span>
          </div>
          <div className="admin-stats__cell admin-stats__cell--pendiente">
            <span className="admin-stats__value">{summary.reparacion}</span>
            <span className="admin-stats__label">Reparación</span>
          </div>
          <div className="admin-stats__cell admin-stats__cell--rechazada">
            <span className="admin-stats__value">{summary.danado}</span>
            <span className="admin-stats__label">Dañados</span>
          </div>
          <div className="admin-stats__cell admin-stats__cell--rechazada">
            <span className="admin-stats__value">{summary.extraviado}</span>
            <span className="admin-stats__label">Extraviados</span>
          </div>
        </div>
      )}

      <section className="admin-tools panel" aria-label="Filtros de inventario">
        <div className="admin-tools__filters">
          <label className="field">
            <span>Estado</span>
            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as StatusFilter)
              }
            >
              <option value="todas">Todos</option>
              {ADMIN_ASSET_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {ASSET_STATUS_LABEL[status]}
                </option>
              ))}
            </select>
          </label>
          <label className="field" style={{ gridColumn: 'span 3' }}>
            <span>Buscar</span>
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Nombre, serie, producto o ID"
            />
          </label>
        </div>
        <div className="btn-row">
          <button
            type="button"
            className="btn btn--secondary"
            disabled={loading}
            onClick={() => void load()}
          >
            Actualizar lista
          </button>
          <span className="panel__meta" style={{ margin: 0 }}>
            {filtered.length} unidades
          </span>
        </div>
        <p className="field__hint">
          Dañado y extraviado quedan ocultos del catálogo de estudiantes.
          Ocupado se pone solo cuando hay una reserva activa (carrito,
          pendiente, aprobada o en préstamo).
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

      <div className="order-list">
        {filtered.map((row) => {
          const draft = drafts[row.id] ?? {
            status: normalizeStatus(row.status),
            notes: row.notes ?? '',
          }
          const dirty =
            draft.status !== normalizeStatus(row.status) ||
            draft.notes !== (row.notes ?? '')

          return (
            <article key={row.id} className="panel">
              <div className="panel__head">
                <h2>
                  #{row.id} · {row.name}
                </h2>
                <StatusBadge status={row.status} />
              </div>
              <p className="panel__meta">
                {row.products?.name ?? 'Producto'}
                {row.products?.categories?.name
                  ? ` · ${row.products.categories.name}`
                  : ''}
                {row.serial_number ? ` · Serie ${row.serial_number}` : ''}
              </p>

              <div className="form-stack">
                <label className="field">
                  <span>Estado</span>
                  <select
                    value={draft.status}
                    onChange={(e) =>
                      updateDraft(row.id, {
                        status: e.target.value as AssetStatus,
                      })
                    }
                  >
                    {ADMIN_ASSET_STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {ASSET_STATUS_LABEL[status]}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="field">
                  <span>Nota (visible según estado)</span>
                  <input
                    value={draft.notes}
                    onChange={(e) =>
                      updateDraft(row.id, { notes: e.target.value })
                    }
                    placeholder="Ej. lente rayado, en taller, reportado el…"
                  />
                </label>
                <div className="btn-row">
                  <button
                    type="button"
                    className="btn btn--primary"
                    disabled={!dirty || busyId === row.id}
                    onClick={() => void saveStatus(row)}
                  >
                    {busyId === row.id ? 'Guardando…' : 'Guardar estado'}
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

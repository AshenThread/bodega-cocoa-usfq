import { useEffect, useState } from 'react'
import { AdminGate } from '../components/AdminGate'
import { AdminNav } from '../components/AdminNav'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'
import type { Profile } from '../types/orders'

export function AdminUsersPage() {
  return (
    <AdminGate>
      <UserTools />
    </AdminGate>
  )
}

function UserTools() {
  const { user } = useAuth()
  const [rows, setRows] = useState<Profile[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [info, setInfo] = useState<string | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [days, setDays] = useState<Record<string, string>>({})
  const [reason, setReason] = useState<Record<string, string>>({})

  async function reload() {
    const { data, error: fetchError } = await supabase
      .from('profiles')
      .select('id, email, full_name, role, blocked_until, block_reason')
      .order('email')
    if (fetchError) {
      setError(fetchError.message)
      return
    }
    setRows((data ?? []) as Profile[])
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

  async function setRole(profile: Profile, role: Profile['role']) {
    setBusyId(profile.id)
    setError(null)
    const { error: updateError } = await supabase.from('profiles').update({ role }).eq('id', profile.id)
    setBusyId(null)
    if (updateError) {
      setError(updateError.message)
      return
    }
    setInfo(`${profile.email} ahora es ${role === 'admin' ? 'administrador' : 'usuario'}.`)
    await reload()
  }

  async function block(profile: Profile) {
    const why = (reason[profile.id] ?? '').trim()
    const count = Number(days[profile.id] || '7')
    if (!why) {
      setError('Escribe la razón del bloqueo')
      return
    }
    if (!Number.isFinite(count) || count < 1) {
      setError('El plazo tiene que ser de al menos 1 día')
      return
    }
    const until = new Date()
    until.setDate(until.getDate() + count)
    setBusyId(profile.id)
    setError(null)
    const { error: updateError } = await supabase
      .from('profiles')
      .update({ blocked_until: until.toISOString(), block_reason: why })
      .eq('id', profile.id)
    setBusyId(null)
    if (updateError) {
      setError(updateError.message)
      return
    }
    setInfo(`${profile.email} queda bloqueado ${count} días.`)
    await reload()
  }

  async function unblock(profile: Profile) {
    setBusyId(profile.id)
    setError(null)
    const { error: updateError } = await supabase
      .from('profiles')
      .update({ blocked_until: null, block_reason: null })
      .eq('id', profile.id)
    setBusyId(null)
    if (updateError) {
      setError(updateError.message)
      return
    }
    setInfo(`${profile.email} puede volver a entrar.`)
    await reload()
  }

  return (
    <>
      <section className="page-hero">
        <h1>Usuarios</h1>
        <p>
          Quien entra con correo USFQ crea su cuenta. Desde aquí se cambia el rol y se bloquea con una razón.
          El plazo, si no lo cambias, es de 7 días.
        </p>
      </section>
      <AdminNav />
      {loading && <div className="state-block">Cargando usuarios…</div>}
      {!loading && rows.length === 0 && <div className="state-block">No hay usuarios.</div>}
      {error && <p className="form-msg form-msg--error">{error}</p>}
      {info && <p className="form-msg form-msg--info">{info}</p>}
      <div className="order-list">
        {rows.map((profile) => {
          const mine = profile.id === user?.id
          const blocked =
            profile.blocked_until !== null && new Date(profile.blocked_until).getTime() > Date.now()
          return (
            <article key={profile.id} className="panel">
              <div className="panel__head">
                <h2>{profile.full_name?.trim() || profile.email}</h2>
                <span className={profile.role === 'admin' ? 'badge badge--warning' : 'badge badge--muted'}>
                  {profile.role === 'admin' ? 'Administrador' : 'Usuario'}
                </span>
              </div>
              <p className="panel__meta">{profile.email}</p>
              {blocked && (
                <p>
                  Bloqueado hasta{' '}
                  {new Date(profile.blocked_until as string).toLocaleString('es-EC', {
                    dateStyle: 'medium',
                    timeStyle: 'short',
                  })}
                  {profile.block_reason ? `. ${profile.block_reason}` : ''}
                </p>
              )}
              {mine ? (
                <p className="field__hint">Esta es tu cuenta. No se bloquea desde aquí.</p>
              ) : (
                <div className="form-stack">
                  <label className="field">
                    <span>Rol</span>
                    <select
                      value={profile.role}
                      disabled={busyId === profile.id}
                      onChange={(event) => void setRole(profile, event.target.value as Profile['role'])}
                    >
                      <option value="usuario">Usuario</option>
                      <option value="admin">Administrador</option>
                    </select>
                  </label>
                  {blocked ? (
                    <button
                      type="button"
                      className="btn btn--secondary"
                      disabled={busyId === profile.id}
                      onClick={() => void unblock(profile)}
                    >
                      Quitar bloqueo
                    </button>
                  ) : (
                    <>
                      <label className="field">
                        <span>Razón del bloqueo</span>
                        <input
                          value={reason[profile.id] ?? ''}
                          onChange={(event) =>
                            setReason((prev) => ({ ...prev, [profile.id]: event.target.value }))
                          }
                        />
                      </label>
                      <label className="field">
                        <span>Días</span>
                        <input
                          type="number"
                          min={1}
                          value={days[profile.id] ?? '7'}
                          onChange={(event) =>
                            setDays((prev) => ({ ...prev, [profile.id]: event.target.value }))
                          }
                        />
                      </label>
                      <button
                        type="button"
                        className="btn btn--danger"
                        disabled={busyId === profile.id}
                        onClick={() => void block(profile)}
                      >
                        Bloquear
                      </button>
                    </>
                  )}
                </div>
              )}
            </article>
          )
        })}
      </div>
    </>
  )
}

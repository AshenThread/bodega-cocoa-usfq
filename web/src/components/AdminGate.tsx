import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export function AdminGate({ children }: { children: ReactNode }) {
  const { user, isAdmin, loading } = useAuth()
  if (loading) return <div className="state-block">Cargando…</div>
  if (!user) return <Navigate to="/login" replace />
  if (!isAdmin) {
    return (
      <div className="state-block state-block--error">
        Solo administradores pueden ver este panel.
      </div>
    )
  }
  return children
}

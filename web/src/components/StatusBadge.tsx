type Props = {
  status: 'disponible' | 'mantenimiento' | 'baja' | string
}

export function StatusBadge({ status }: Props) {
  if (status === 'disponible') {
    return <span className="badge badge--success">Disponible</span>
  }
  if (status === 'mantenimiento') {
    return <span className="badge badge--warning">En mantenimiento</span>
  }
  return <span className="badge badge--muted">{status}</span>
}

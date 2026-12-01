import {
  ASSET_STATUS_LABEL,
  type AssetStatus,
} from '../lib/assetStatus'

type Props = {
  status: AssetStatus | string
}

function toneClass(status: string): string {
  if (status === 'disponible') return 'badge badge--success'
  if (status === 'ocupado') return 'badge badge--muted'
  if (status === 'reparacion' || status === 'mantenimiento') {
    return 'badge badge--warning'
  }
  if (status === 'danado' || status === 'extraviado' || status === 'baja') {
    return 'badge badge--danger'
  }
  return 'badge badge--muted'
}

export function StatusBadge({ status }: Props) {
  const label =
    ASSET_STATUS_LABEL[status as AssetStatus] ?? status
  return <span className={toneClass(status)}>{label}</span>
}

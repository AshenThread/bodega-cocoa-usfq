export type AssetStatus =
  | 'disponible'
  | 'ocupado'
  | 'reparacion'
  | 'mantenimiento'
  | 'danado'
  | 'extraviado'
  | 'baja'

/** Estados que el admin puede asignar a mano. */
export const ADMIN_ASSET_STATUSES: AssetStatus[] = [
  'disponible',
  'ocupado',
  'reparacion',
  'danado',
  'extraviado',
]

export const ASSET_STATUS_LABEL: Record<AssetStatus, string> = {
  disponible: 'Disponible',
  ocupado: 'Ocupado',
  reparacion: 'En reparación',
  mantenimiento: 'En reparación',
  danado: 'Dañado',
  extraviado: 'Extraviado',
  baja: 'Baja',
}

/** Visible en catálogo de estudiante (no reservable si no es disponible). */
export function isUserVisibleAssetStatus(status: string): boolean {
  return !['danado', 'extraviado', 'baja'].includes(status)
}

export function isReservableAssetStatus(status: string): boolean {
  return status === 'disponible'
}

export function assetStatusHint(status: string, notes?: string | null): string {
  if (status === 'reparacion' || status === 'mantenimiento') {
    return notes?.trim() || 'En reparación, no disponible'
  }
  if (status === 'ocupado') {
    return 'Reservado por un estudiante'
  }
  if (status === 'danado') {
    return notes?.trim() || 'Dañado'
  }
  if (status === 'extraviado') {
    return notes?.trim() || 'Extraviado'
  }
  return notes?.trim() || ''
}

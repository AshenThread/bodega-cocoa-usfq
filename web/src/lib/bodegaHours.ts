/**
 * Horario de la bodega, confirmado el 2 dic 2026.
 * Equipos: lunes a viernes, 09:00 a 18:00. Domingo cerrado. Sábado cerrado.
 * Espacios y aulas: el sábado sí, en el mismo horario. El catálogo demo aún no tiene espacios.
 */

export type ScheduleLineKind = 'equipo' | 'espacio'

const OPEN_HOUR = 9
const CLOSE_HOUR = 18

/** El catálogo demo no tiene espacios. Cada línea de hoy es un equipo. */
export function currentLineKinds(count: number): ScheduleLineKind[] {
  return Array.from({ length: count }, () => 'equipo' as const)
}

/** El sábado solo se abre si todas las líneas son espacios o aulas. */
export function scheduleAllowsSaturday(kinds: ScheduleLineKind[]): boolean {
  return kinds.length > 0 && kinds.every((kind) => kind === 'espacio')
}

export function parseLocalDateTime(value: string): Date | null {
  if (!value) return null
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(value)
  if (match) {
    const date = new Date(
      Number(match[1]),
      Number(match[2]) - 1,
      Number(match[3]),
      Number(match[4]),
      Number(match[5]),
      0,
      0,
    )
    return Number.isNaN(date.getTime()) ? null : date
  }
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : date
}

export function formatLocalDateTime(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

export function isDaySelectable(date: Date, allowSaturday: boolean): boolean {
  const day = date.getDay()
  if (day === 0) return false
  if (day === 6) return allowSaturday
  return true
}

export function isHourSelectable(hour: number): boolean {
  return hour >= OPEN_HOUR && hour <= CLOSE_HOUR
}

export function isMinuteSelectable(hour: number, minute: number): boolean {
  if (!isHourSelectable(hour)) return false
  if (minute < 0 || minute > 59) return false
  if (hour === CLOSE_HOUR) return minute === 0
  return true
}

export function isWithinBodegaHours(date: Date, allowSaturday = false): boolean {
  if (!isDaySelectable(date, allowSaturday)) return false
  return isMinuteSelectable(date.getHours(), date.getMinutes())
}

function momentProblem(
  date: Date,
  allowSaturday: boolean,
  label: 'El retiro' | 'La devolución',
): string | null {
  const day = date.getDay()
  if (day === 0) return `${label} no puede ser domingo. La bodega está cerrada.`
  if (day === 6 && !allowSaturday) {
    return `${label} no puede ser sábado para equipos. El sábado solo se reservan aulas y espacios.`
  }
  if (!isMinuteSelectable(date.getHours(), date.getMinutes())) {
    return `${label} tiene que estar entre 09:00 y 18:00.`
  }
  return null
}

/** Devuelve un mensaje de error, o null si el horario es válido. */
export function validateBodegaSchedule(
  pickupRaw: string,
  returnRaw: string,
  allowSaturday = false,
): string | null {
  const pickup = parseLocalDateTime(pickupRaw)
  const ret = parseLocalDateTime(returnRaw)
  if (!pickup || !ret) return 'Indica fecha y hora de retiro y de devolución'
  if (pickup >= ret) return 'La devolución debe ser después del retiro'
  return (
    momentProblem(pickup, allowSaturday, 'El retiro') ??
    momentProblem(ret, allowSaturday, 'La devolución')
  )
}

export function closedDayReason(date: Date, allowSaturday: boolean): string | null {
  const day = date.getDay()
  if (day === 0) return 'Domingo, cerrado'
  if (day === 6 && !allowSaturday) return 'Sábado, los equipos no se reservan'
  return null
}

/** Horario de atención Bodega COCOA (supuesto PRD): lun–vie 09:00–18:00, Ecuador. */

const OPEN_MINUTES = 9 * 60
const CLOSE_MINUTES = 18 * 60

/** Interpreta `datetime-local` o ISO como instante local del navegador. */
export function parseLocalDateTime(value: string): Date | null {
  if (!value) return null
  const d = new Date(value)
  return Number.isNaN(d.getTime()) ? null : d
}

function minutesOfDay(d: Date): number {
  return d.getHours() * 60 + d.getMinutes()
}

/** true si es lunes–viernes y la hora está entre 09:00 y 18:00 inclusive. */
export function isWithinBodegaHours(d: Date): boolean {
  const day = d.getDay()
  if (day === 0 || day === 6) return false
  const mins = minutesOfDay(d)
  return mins >= OPEN_MINUTES && mins <= CLOSE_MINUTES
}

/**
 * Valida retiro y devolución contra el horario de bodega.
 * Devuelve mensaje de error o null si está OK.
 */
export function validateBodegaSchedule(
  pickupRaw: string,
  returnRaw: string,
): string | null {
  const pickup = parseLocalDateTime(pickupRaw)
  const ret = parseLocalDateTime(returnRaw)
  if (!pickup || !ret) {
    return 'Indica fecha/hora de retiro y devolución'
  }
  if (pickup >= ret) {
    return 'La devolución debe ser después del retiro'
  }
  if (!isWithinBodegaHours(pickup)) {
    return 'El retiro debe ser lunes a viernes entre 09:00 y 18:00'
  }
  if (!isWithinBodegaHours(ret)) {
    return 'La devolución debe ser lunes a viernes entre 09:00 y 18:00'
  }
  return null
}

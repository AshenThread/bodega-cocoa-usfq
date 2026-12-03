import { useMemo, useState } from 'react'
import {
  closedDayReason,
  formatLocalDateTime,
  isDaySelectable,
  isHourSelectable,
  isMinuteSelectable,
  parseLocalDateTime,
} from '../lib/bodegaHours'

type Props = {
  id: string
  label: string
  value: string
  onChange: (next: string) => void
  allowSaturday: boolean
  /** En el admin el título del calendario tiene que leerse de un vistazo. */
  prominent?: boolean
}

const WEEKDAYS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']

function monthCells(cursor: Date): Date[] {
  const first = new Date(cursor.getFullYear(), cursor.getMonth(), 1)
  const lead = (first.getDay() + 6) % 7
  const start = new Date(first)
  start.setDate(first.getDate() - lead)
  return Array.from({ length: 42 }, (_, index) => {
    const day = new Date(start)
    day.setDate(start.getDate() + index)
    return day
  })
}

function sameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  )
}

export function ScheduleField({ id, label, value, onChange, allowSaturday, prominent = false }: Props) {
  const selected = parseLocalDateTime(value)
  const [cursor, setCursor] = useState(() => selected ?? new Date())
  const cells = useMemo(() => monthCells(cursor), [cursor])
  const hour = selected?.getHours() ?? 9
  const minute = selected?.getMinutes() ?? 0

  function commit(date: Date, nextHour: number, nextMinute: number) {
    const next = new Date(date.getFullYear(), date.getMonth(), date.getDate(), nextHour, nextMinute, 0, 0)
    onChange(formatLocalDateTime(next))
  }

  function pickDay(day: Date) {
    if (!isDaySelectable(day, allowSaturday)) return
    const nextMinute = isMinuteSelectable(hour, minute) ? minute : 0
    const nextHour = isHourSelectable(hour) ? hour : 9
    commit(day, nextHour, isMinuteSelectable(nextHour, nextMinute) ? nextMinute : 0)
  }

  function pickHour(nextHour: number) {
    if (!selected || !isHourSelectable(nextHour)) return
    const nextMinute = isMinuteSelectable(nextHour, minute) ? minute : 0
    commit(selected, nextHour, nextMinute)
  }

  function shiftMonth(delta: number) {
    setCursor((current) => new Date(current.getFullYear(), current.getMonth() + delta, 1))
  }

  const monthLabel = cursor.toLocaleDateString('es-EC', {
    month: 'long',
    year: 'numeric',
  })

  return (
    <div className="field schedule-field">
      {prominent ? (
        <h3 id={id} className="schedule-field__title">
          {label}
        </h3>
      ) : (
        <span id={id}>{label}</span>
      )}
      <div className="schedule" role="group" aria-labelledby={id}>
        <div className="schedule-nav">
          <button type="button" className="schedule-nav__btn" onClick={() => shiftMonth(-1)}>
            Mes anterior
          </button>
          <span className="schedule-nav__label">{monthLabel}</span>
          <button type="button" className="schedule-nav__btn" onClick={() => shiftMonth(1)}>
            Mes siguiente
          </button>
        </div>
        <div className="schedule-weekdays" aria-hidden="true">
          {WEEKDAYS.map((name) => (
            <span key={name}>{name}</span>
          ))}
        </div>
        <div className="schedule-days">
          {cells.map((day) => {
            const reason = closedDayReason(day, allowSaturday)
            const outside = day.getMonth() !== cursor.getMonth()
            const pressed = selected ? sameDay(day, selected) : false
            const key = `${day.getFullYear()}-${day.getMonth()}-${day.getDate()}`
            return (
              <button
                key={key}
                type="button"
                className={
                  outside ? 'schedule-day schedule-day--outside' : 'schedule-day'
                }
                disabled={reason !== null}
                aria-pressed={pressed}
                aria-label={
                  reason
                    ? `${day.toLocaleDateString('es-EC', { weekday: 'long', day: 'numeric', month: 'long' })}, ${reason}`
                    : day.toLocaleDateString('es-EC', {
                        weekday: 'long',
                        day: 'numeric',
                        month: 'long',
                      })
                }
                onClick={() => pickDay(day)}
              >
                {day.getDate()}
              </button>
            )
          })}
        </div>
        <div className="schedule-hours" aria-label="Hora">
          {Array.from({ length: 24 }, (_, index) => {
            const open = isHourSelectable(index)
            const pressed = selected ? hour === index : false
            const labelHour = String(index).padStart(2, '0')
            return (
              <button
                key={index}
                type="button"
                className="schedule-hour"
                disabled={!open || !selected}
                aria-pressed={pressed}
                aria-label={
                  open ? `${labelHour}:00` : `${labelHour}:00, fuera de horario`
                }
                onClick={() => pickHour(index)}
              >
                {labelHour}
              </button>
            )
          })}
        </div>
        <label className="schedule-minute" htmlFor={`${id}-minuto`}>
          <span>Minutos</span>
          <select
            id={`${id}-minuto`}
            value={String(minute).padStart(2, '0')}
            disabled={!selected}
            onChange={(event) => {
              if (!selected) return
              const nextMinute = Number(event.target.value)
              if (!isMinuteSelectable(hour, nextMinute)) return
              commit(selected, hour, nextMinute)
            }}
          >
            {Array.from({ length: 60 }, (_, index) => (
              <option key={index} value={String(index).padStart(2, '0')} disabled={!isMinuteSelectable(hour, index)}>
                {String(index).padStart(2, '0')}
              </option>
            ))}
          </select>
        </label>
        <p className="field__hint">
          {allowSaturday
            ? 'En gris: domingo y horas fuera de 09:00 a 18:00. Este horario permite el sábado.'
            : 'En gris: domingo, sábado y horas fuera de 09:00 a 18:00. Los equipos no se reservan el sábado.'}
        </p>
      </div>
    </div>
  )
}

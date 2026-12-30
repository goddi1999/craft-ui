import { useRef, useState } from 'react'

import { HOUR } from './duration-field.constants'
import type { DurationFieldProps, DurationUnit } from './duration-field.types'
import { clamp, nextStep, toParts } from './duration-field.utils'

type Options = Required<Pick<DurationFieldProps, 'step' | 'maxHours' | 'defaultValue'>> &
  Pick<DurationFieldProps, 'value' | 'onValueChange'>

/** The time itself: stepping, setting one unit, and typing digit by digit. */
export function useDuration({ value, defaultValue, onValueChange, step, maxHours }: Options) {
  const [held, setHeld] = useState(defaultValue)
  const max = maxHours * HOUR
  const total = clamp(Math.round(value ?? held), 0, max)
  const { hours, minutes } = toParts(total)
  /** The digits typed since the unit got the focus. */
  const typed = useRef('')

  const [last, setLast] = useState({ total, growing: true })
  if (last.total !== total) setLast({ total, growing: total > last.total })

  const setTotal = (next: number) => {
    const allowed = clamp(next, 0, max)
    if (allowed === total) return
    setHeld(allowed)
    onValueChange?.(allowed)
  }

  const setUnit = (unit: DurationUnit, amount: number) =>
    setTotal(unit === 'hours' ? amount * HOUR + minutes : hours * HOUR + amount)

  const stepBy = (unit: DurationUnit, direction: 1 | -1) => {
    typed.current = ''
    setTotal(unit === 'hours' ? total + direction * HOUR : nextStep(total, step, direction))
  }

  /** Adds a digit to a unit. Returns true when no further digit can fit. */
  const typeDigit = (unit: DurationUnit, digit: string) => {
    const most = unit === 'hours' ? maxHours : HOUR - 1
    const longer = typed.current + digit
    const entry = Number(longer) > most ? digit : longer
    const isFull = entry.length === 2 || Number(entry) * 10 > most
    typed.current = isFull ? '' : entry
    setUnit(unit, Number(entry))
    return isFull
  }

  const clearUnit = (unit: DurationUnit) => {
    typed.current = ''
    setUnit(unit, 0)
  }

  const startEntry = () => {
    typed.current = ''
  }

  return {
    total,
    hours,
    minutes,
    max,
    growing: last.growing,
    setTotal,
    setUnit,
    stepBy,
    typeDigit,
    clearUnit,
    startEntry,
  }
}

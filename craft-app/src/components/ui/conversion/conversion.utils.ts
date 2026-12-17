import { UNITS, type Unit, type UnitKind } from './conversion.units'

const rounded = new Intl.NumberFormat('en-US', { maximumSignificantDigits: 6 })
const money = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

export const toText = (value: number) => rounded.format(value)
export const toMoney = (value: number) => money.format(value)

/** A typed amount as a number, with a comma or a point. Undefined while it is not one. */
export function toNumber(text: string) {
  const value = Number(text.replace(',', '.'))
  return text.trim() === '' || !Number.isFinite(value) ? undefined : value
}

export function findUnit(kind: UnitKind, id: string): Unit {
  const unit = UNITS[kind].find((entry) => entry.id === id)
  if (!unit) throw new Error(`There is no unit "${id}" of ${kind}`)
  return unit
}

/** Every unit is a straight line to its kind's first, so two units share one line as well. */
const toLine = (from: Unit, to: Unit) => ({
  slope: from.factor / to.factor,
  shift: ((from.offset ?? 0) - (to.offset ?? 0)) / to.factor,
})

export function convert(value: number, from: Unit, to: Unit) {
  const { slope, shift } = toLine(from, to)
  return value * slope + shift
}

/** The sum behind a result, such as "30 °C × 1.8 + 32 = 86 °F". */
export function toFormula(value: number, from: Unit, to: Unit) {
  const { slope, shift } = toLine(from, to)
  const steps = [`${toText(value)} ${from.symbol}`]
  if (slope > 1) steps.push(`× ${toText(slope)}`)
  if (slope < 1) steps.push(`÷ ${toText(1 / slope)}`)
  // floating point leaves a speck where two zeros meet
  if (Math.abs(shift) > 1e-9) steps.push(`${shift > 0 ? '+' : '−'} ${toText(Math.abs(shift))}`)
  return `${steps.join(' ')} = ${toText(convert(value, from, to))} ${to.symbol}`
}

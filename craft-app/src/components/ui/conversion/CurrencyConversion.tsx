import { motion, useReducedMotion } from 'motion/react'
import { useId, useState } from 'react'

import { cn } from '@/lib/utils'

import { AmountInput } from './AmountInput'
import type { CurrencyConversionProps } from './conversion.types'
import { toMoney, toText } from './conversion.utils'
import { Formula } from './Formula'
import { MorphPicker } from './MorphPicker'
import { RateChart } from './RateChart'

const SLIDE = { type: 'spring', visualDuration: 0.25, bounce: 0.1 } as const

/** An amount in two currencies. Either side can be typed in; the other follows. */
export function CurrencyConversion({
  currencies,
  rates,
  value,
  from,
  to,
  onAmountChange,
  history,
  asOf,
  className,
  ...props
}: CurrencyConversionProps) {
  const id = useId()
  const reduced = useReducedMotion() === true
  const ranges = Object.keys(history ?? {})
  const [range, setRange] = useState(ranges[Math.floor(ranges.length / 2)])
  const rate = rates[to] / rates[from]
  if (!Number.isFinite(rate)) throw new Error(`There is no rate from "${from}" to "${to}"`)
  const nameOf = (currency: string) => currencies.find((entry) => entry.id === currency)?.name
  const handleSwap = () => onAmountChange({ value, from: to, to: from })

  const rows = [
    {
      label: 'Amount',
      currency: from,
      amount: value,
      handleAmount: (next: number) => onAmountChange({ value: next, from, to }),
      handleCurrency: (next: string) =>
        next === to ? handleSwap() : onAmountChange({ value, from: next, to }),
    },
    {
      label: 'Converted amount',
      currency: to,
      amount: value * rate,
      handleAmount: (next: number) => onAmountChange({ value: next / rate, from, to }),
      handleCurrency: (next: string) =>
        next === from ? handleSwap() : onAmountChange({ value, from, to: next }),
    },
  ]

  return (
    <section
      aria-label="Currency conversion"
      {...props}
      data-slot="conversion"
      className={cn('flex flex-col gap-3', className)}
    >
      <div className="flex flex-col gap-4 rounded-3xl border bg-card p-5 shadow-xs">
        <div>
          <p className="text-sm text-muted-foreground">
            {toText(value)} {nameOf(from)} equals
          </p>
          <p className="text-3xl tracking-tight tabular-nums">
            {toMoney(value * rate)} {nameOf(to)}
          </p>
          {asOf && <p className="mt-1 text-xs text-muted-foreground">{asOf}</p>}
        </div>

        <div className="flex flex-col gap-2">
          {rows.map(({ label, currency, amount, handleAmount, handleCurrency }, i) => (
            <div
              key={label}
              // the upper picker opens over the lower row
              className={cn(
                'relative flex items-center justify-between gap-2 rounded-xl border py-1.5 pr-1.5 pl-3 focus-within:border-ring',
                i === 0 ? 'z-20' : 'z-10',
              )}
            >
              <AmountInput
                label={`${label} in ${nameOf(currency)}`}
                value={amount}
                format={i === 0 ? toText : toMoney}
                onValueChange={handleAmount}
                className="flex-1 max-sm:text-base"
              />
              <MorphPicker
                label={`${label} currency`}
                options={currencies}
                value={currency}
                onValueChange={handleCurrency}
                align="right"
              />
            </div>
          ))}
        </div>

        {history && (
          <>
            <div role="group" aria-label="Range" className="flex flex-wrap">
              {ranges.map((name) => (
                <button
                  key={name}
                  type="button"
                  aria-pressed={name === range}
                  className="relative rounded-full px-2.5 py-1 text-xs text-muted-foreground transition-colors duration-150 outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring aria-pressed:text-foreground"
                  onClick={() => setRange(name)}
                >
                  {name === range && (
                    <motion.span
                      layoutId={`${id}-range`}
                      className="absolute inset-0 rounded-full bg-muted"
                      transition={reduced ? { duration: 0 } : SLIDE}
                    />
                  )}
                  <span className="relative">{name}</span>
                </button>
              ))}
            </div>
            <RateChart points={history[range]} range={range} />
          </>
        )}
      </div>
      <Formula>{`${toText(value)} ${from} × ${toText(rate)} = ${toMoney(value * rate)} ${to}`}</Formula>
    </section>
  )
}

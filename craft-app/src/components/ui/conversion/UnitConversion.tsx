import { cn } from '@/lib/utils'

import { AmountInput } from './AmountInput'
import type { UnitConversionProps } from './conversion.types'
import { UNITS } from './conversion.units'
import { convert, findUnit, toFormula, toText } from './conversion.utils'
import { CopyKey } from './CopyKey'
import { Formula } from './Formula'
import { MorphPicker } from './MorphPicker'
import { SwapCard } from './SwapCard'

const VALUE = 'text-3xl tracking-tight'

/** An amount in two units of one kind, with the sum behind it. */
export function UnitConversion({
  kind,
  value,
  from,
  to,
  onAmountChange,
  className,
  ...props
}: UnitConversionProps) {
  const [source, target] = [findUnit(kind, from), findUnit(kind, to)]
  const result = toText(convert(value, source, target))
  const handleSwap = () => onAmountChange({ value, from: to, to: from })

  return (
    <section
      aria-label={`${kind} conversion`}
      {...props}
      data-slot="conversion"
      className={cn('flex flex-col gap-3', className)}
    >
      <SwapCard
        swapLabel={`Swap ${source.symbol} and ${target.symbol}`}
        onSwap={handleSwap}
        source={
          <>
            <MorphPicker
              label="Convert from"
              options={UNITS[kind]}
              value={from}
              onValueChange={(next) =>
                next === to ? handleSwap() : onAmountChange({ value, from: next, to })
              }
            />
            <label className="flex items-baseline gap-2 px-2 pt-4 pb-1">
              <AmountInput
                label={`Amount in ${source.name}`}
                value={value}
                format={toText}
                onValueChange={(next) => onAmountChange({ value: next, from, to })}
                className={cn(VALUE, 'field-sizing-content max-w-[80%]')}
              />
              <span className="text-muted-foreground">{source.symbol}</span>
            </label>
          </>
        }
        result={
          <>
            <div className="flex items-center justify-between">
              <MorphPicker
                label="Convert to"
                options={UNITS[kind]}
                value={to}
                onValueChange={(next) =>
                  next === from ? handleSwap() : onAmountChange({ value, from, to: next })
                }
              />
              <CopyKey text={result} />
            </div>
            <output className="flex items-baseline gap-2 px-2 pt-4 pb-1 tabular-nums">
              <span className={VALUE}>{result}</span>
              <span className="text-muted-foreground">{target.symbol}</span>
            </output>
          </>
        }
      />
      <Formula>{toFormula(value, source, target)}</Formula>
    </section>
  )
}

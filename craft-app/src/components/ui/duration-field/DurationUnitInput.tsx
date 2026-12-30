import type { FormEvent, KeyboardEvent, RefObject } from 'react'
import { AnimatePresence } from 'motion/react'

import { cn } from '@/lib/utils'

import { DIGIT, PAD } from './duration-field.constants'
import type { DurationUnit } from './duration-field.types'
import { unitWidth } from './duration-field.utils'
import { RollingColumn } from './RollingColumn'
import { RollingDigits } from './RollingDigits'
import { useColumnDrag } from './use-column-drag'

type DurationUnitInputProps = {
  unit: DurationUnit
  amount: number
  most: number
  /** Minutes or hours per row of the column. */
  step: number
  digits: number
  growing: boolean
  disabled: boolean
  spoken: string
  inputRef: RefObject<HTMLInputElement | null>
  onFocusChange: (isFocused: boolean) => void
  onDragChange: (isDragging: boolean) => void
  onPick: (amount: number) => void
  onStep: (direction: 1 | -1) => void
  onDigit: (digit: string) => void
  onClear: () => void
  onLeave: (direction: 1 | -1) => void
}

/** One unit: a real text field, with rolling digits or a rolling column drawn over it. */
export function DurationUnitInput({
  unit,
  amount,
  most,
  step,
  digits,
  growing,
  disabled,
  spoken,
  inputRef,
  onFocusChange,
  onDragChange,
  onPick,
  onStep,
  onDigit,
  onClear,
  onLeave,
}: DurationUnitInputProps) {
  const pad = (number: number) =>
    unit === 'minutes' ? String(number).padStart(2, '0') : `${number}`
  const rows = Array.from({ length: Math.floor(most / step) + 1 }, (_, row) => pad(row * step))
  const text = pad(amount)
  const digitsWidth = digits * DIGIT
  const drag = useColumnDrag({
    at: amount / step,
    rows: rows.length,
    disabled,
    onPick: (row) => onPick(row * step),
    onDragChange,
  })

  // the digits are read one by one, whichever keyboard they come from
  const handleInput = (event: FormEvent<HTMLInputElement>) => {
    const { data, inputType } = event.nativeEvent as InputEvent
    const typed = data?.replace(/\D/g, '') ?? ''
    if (typed) onDigit(typed.slice(-1))
    else if (inputType?.startsWith('delete')) onClear()
  }

  const handleKeyDown = (event: KeyboardEvent) => {
    const step = { ArrowUp: 1, ArrowDown: -1 }[event.key] as 1 | -1 | undefined
    const side = { ArrowRight: 1, ArrowLeft: -1 }[event.key] as 1 | -1 | undefined
    if (!step && !side) return
    event.preventDefault()
    if (step) onStep(step)
    if (side) onLeave(side)
  }

  return (
    <span
      className="group/unit relative flex h-10 items-center"
      style={{ width: unitWidth(unit, digits) }}
    >
      <input
        ref={inputRef}
        type="text"
        role="spinbutton"
        inputMode="numeric"
        autoComplete="off"
        aria-label={unit === 'hours' ? 'Hours' : 'Minutes'}
        aria-valuenow={amount}
        aria-valuemin={0}
        aria-valuemax={most}
        aria-valuetext={spoken}
        disabled={disabled}
        value={text}
        onChange={handleInput}
        onKeyDown={handleKeyDown}
        onFocus={() => onFocusChange(true)}
        onBlur={() => onFocusChange(false)}
        onSelect={(event) => {
          const { selectionStart, value } = event.currentTarget
          // the caret belongs behind the last digit
          if (selectionStart !== value.length) {
            event.currentTarget.setSelectionRange(value.length, value.length)
          }
        }}
        style={{ paddingLeft: PAD + (digits - text.length) * DIGIT }}
        className={cn(
          'peer absolute inset-0 w-full cursor-ns-resize touch-none rounded-xl bg-transparent text-transparent caret-(--duration-accent) outline-none select-none selection:bg-transparent',
          '[@media(hover:hover)]:hover:not-focus:bg-foreground/6',
          drag.isRolling && 'caret-transparent',
        )}
        {...drag.handlers}
      />
      <span
        aria-hidden="true"
        className={cn(
          'pointer-events-none relative flex justify-end',
          drag.isRolling && 'invisible',
        )}
        style={{ marginLeft: PAD, width: digitsWidth }}
      >
        <RollingDigits text={text} growing={growing} />
      </span>
      <AnimatePresence onExitComplete={drag.onRolledBack}>
        {drag.isDragging && (
          <RollingColumn position={drag.position} rows={rows} digitsWidth={digitsWidth} />
        )}
      </AnimatePresence>
      <span
        aria-hidden="true"
        className="pointer-events-none relative ml-0.5 text-muted-foreground"
      >
        {unit === 'hours' ? 'h' : 'm'}
      </span>
    </span>
  )
}

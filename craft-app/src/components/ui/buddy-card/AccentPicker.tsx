import { useId } from 'react'

import { BUDDY_COLORS } from '@/components/ui/mushroom-buddy'

import type { CardAccent } from './buddy-card.types'

type AccentPickerProps = {
  accents: readonly CardAccent[]
  value: CardAccent
  onChange: (accent: CardAccent) => void
}

/** A row of round swatches. They are radio buttons, so the arrow keys move between them. */
export function AccentPicker({ accents, value, onChange }: AccentPickerProps) {
  const name = useId()

  return (
    <fieldset className="flex flex-wrap">
      <legend className="sr-only">Accent colour</legend>
      {accents.map((accent) => (
        <label key={accent} className="grid size-7 cursor-pointer place-items-center">
          <input
            type="radio"
            name={name}
            value={accent}
            aria-label={accent}
            checked={accent === value}
            onChange={() => onChange(accent)}
            className="peer sr-only"
          />
          <span
            aria-hidden
            className="size-5 rounded-full border-2 border-white/70 transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] peer-checked:scale-120 peer-checked:border-white peer-focus-visible:ring-2 peer-focus-visible:ring-current peer-focus-visible:ring-offset-1 peer-active:scale-95 motion-reduce:transition-none"
            style={{ backgroundColor: BUDDY_COLORS[accent] }}
          />
        </label>
      ))}
    </fieldset>
  )
}

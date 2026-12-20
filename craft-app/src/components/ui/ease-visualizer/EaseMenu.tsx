import { ChevronDown } from 'lucide-react'

import { cn } from '@/lib/utils'

import { CORE_EASES, EASE_TYPES, EXTRA_EASES, PACK_EASES } from './ease-visualizer.constants'
import type { EaseChoice, EaseFamily, EaseType } from './ease-visualizer.types'

type EaseMenuProps = {
  value: EaseChoice
  onChange: (next: EaseChoice) => void
}

const ITEM =
  'rounded-md px-1.5 py-1 text-left text-sm text-foreground/80 outline-none transition-colors duration-150 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring aria-pressed:text-[#0ae448]'

/** GSAP's ease menu: the core eases in two columns, then EasePack and the custom eases. */
export function EaseMenu({ value, onChange }: EaseMenuProps) {
  const pick = (family: EaseFamily) => onChange({ ...value, family })

  const button = (family: EaseFamily) => (
    <button
      type="button"
      aria-pressed={value.family === family}
      onClick={() => pick(family)}
      className={ITEM}
    >
      {family}
    </button>
  )

  return (
    <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,1fr)] gap-x-6 gap-y-6">
      <section>
        <h4 className="mb-2 text-sm font-semibold">Core</h4>
        <div className="grid grid-flow-col grid-cols-2 grid-rows-6 gap-x-4">
          {CORE_EASES.map(({ family, adjust }) => (
            <div key={family} className="flex items-center">
              {button(family)}
              {/* the picked adjustable ease shows its direction, which can be changed in place */}
              {adjust && value.family === family && (
                <label className="relative -ml-1 flex items-center text-sm text-[#0ae448]">
                  <span className="underline underline-offset-2">.{value.type}</span>
                  <ChevronDown aria-hidden className="size-3.5" />
                  <select
                    aria-label={`${family} direction`}
                    value={value.type}
                    onChange={(event) =>
                      onChange({ ...value, type: event.target.value as EaseType })
                    }
                    className="absolute inset-0 cursor-pointer opacity-0"
                  >
                    {EASE_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </label>
              )}
            </div>
          ))}
        </div>
      </section>
      <div className="flex flex-col gap-6">
        <section>
          <h4 className="mb-2 text-sm font-semibold">Ease pack</h4>
          <div className={cn('flex flex-col items-start')}>
            {PACK_EASES.map((family) => (
              <div key={family}>{button(family)}</div>
            ))}
          </div>
        </section>
        <section>
          <h4 className="mb-2 text-sm font-semibold">Extra Eases</h4>
          <div className="flex flex-col items-start">
            {EXTRA_EASES.map((family) => (
              <div key={family}>{button(family)}</div>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}

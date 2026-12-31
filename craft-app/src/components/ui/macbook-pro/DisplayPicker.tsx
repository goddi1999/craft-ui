import { Play } from 'lucide-react'
import { useId } from 'react'

import { cn } from '@/lib/utils'

import type { MacBookDisplay } from './macbook-pro.types'

/** Stands for the display's own light: thin columns that fall from the top. */
const OWN_LIGHT =
  'repeating-linear-gradient(90deg, #dbe7ff 0 1px, #2f5fc4 1px 3px, #0a1a3c 3px 6px)'

type DisplayPickerProps = {
  displays: readonly MacBookDisplay[]
  value: string
  onValueChange: (id: string) => void
}

/** A row of small pictures to choose what the display shows. Live ones carry a play mark. */
export function DisplayPicker({ displays, value, onValueChange }: DisplayPickerProps) {
  const name = useId()
  return (
    <fieldset
      data-slot="macbook-display-picker"
      className="flex min-w-0 items-center gap-4 border-t border-white/10 px-4 @2xl:px-6"
    >
      <legend className="sr-only">On the display</legend>
      <div className="flex min-w-0 gap-1 overflow-x-auto px-1 py-3">
        {displays.map(({ id, label, thumbnail, wallpaper, screen }) => {
          const picture = thumbnail ?? wallpaper
          return (
            <label
              key={id}
              className="group flex w-20 shrink-0 cursor-pointer flex-col gap-1.5 p-1"
            >
              <input
                type="radio"
                name={name}
                value={id}
                checked={id === value}
                onChange={() => onValueChange(id)}
                className="peer sr-only"
              />
              <span
                className={cn(
                  'relative block aspect-[1512/982] w-full overflow-hidden rounded-md bg-neutral-900 bg-cover bg-center',
                  'ring-1 ring-white/20 transition-[scale,box-shadow] duration-150 ease-out group-active:scale-[0.97] motion-reduce:transition-none',
                  'peer-checked:ring-2 peer-checked:ring-white',
                  'peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-white/70',
                )}
                style={{ backgroundImage: picture ? `url("${picture}")` : OWN_LIGHT }}
              >
                {screen ? (
                  <span className="absolute right-1 bottom-1 grid size-4 place-items-center rounded-full bg-black/70 text-white">
                    <Play className="size-2 fill-current" />
                  </span>
                ) : null}
              </span>
              <span className="truncate text-center text-xs text-neutral-400 transition-colors duration-150 group-hover:text-white peer-checked:text-white">
                {label}
                {screen ? <span className="sr-only">, live</span> : null}
              </span>
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}

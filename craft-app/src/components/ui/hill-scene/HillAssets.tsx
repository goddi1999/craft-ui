import { useRef, type CSSProperties } from 'react'

import { cn } from '@/lib/utils'

import { HILL_SCENE_ASSETS } from './hill-scene.constants'
import type { HillAssetsProps } from './hill-scene.types'
import { useAssetStage } from './use-asset-stage'
import { useHillTheme } from './use-hill-theme'

/** The parts of the scene on their own: each hill, tree and cloud in a cell with its name. */
export function HillAssets({
  assets = HILL_SCENE_ASSETS,
  theme = 'meadow',
  accent,
  mode = 'auto',
  foliage = 1,
  view = 'front',
  sky = true,
  columns = 4,
  className,
  style,
  ...props
}: HillAssetsProps) {
  const host = useRef<HTMLDivElement>(null)
  const list = useRef<HTMLUListElement>(null)
  const { colors, night } = useHillTheme({ theme, accent, mode })
  const ready = useAssetStage(host, list, { assets, theme: colors, night, foliage, view })

  return (
    <div
      data-slot="hill-assets"
      data-ready={ready}
      className={cn(
        'relative isolate w-full overflow-hidden transition-colors duration-500',
        sky && 'bg-(--hill-sky)',
        className,
      )}
      style={{ '--hill-sky': colors.sky, '--hill-columns': columns, ...style } as CSSProperties}
      {...props}
    >
      <div ref={host} aria-hidden className="absolute inset-0" />
      <ul
        ref={list}
        className="relative grid grid-cols-2 gap-px sm:grid-cols-[repeat(var(--hill-columns),minmax(0,1fr))]"
      >
        {assets.map((name) => (
          <li key={name} className="flex flex-col">
            <div data-cell className="aspect-[4/3]" />
            <span className="bg-background/85 px-3 py-2 font-mono text-xs text-foreground">
              {name}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

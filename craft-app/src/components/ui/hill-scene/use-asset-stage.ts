import { useReducedMotion } from 'motion/react'
import { useEffect, useEffectEvent, useState, type RefObject } from 'react'

import type { AssetView, HillAssetName, HillTheme } from './hill-scene.types'
import type { HillAssetStage } from './stage'

type Options = {
  assets: readonly HillAssetName[]
  theme: HillTheme
  night: boolean
  foliage: number
  view: AssetView
}

/**
 * Draws each asset over its own cell: the elements in `list` marked `data-cell`, in the order of
 * `assets`. All of them share the one canvas in `host`.
 */
export function useAssetStage(
  host: RefObject<HTMLDivElement | null>,
  list: RefObject<HTMLElement | null>,
  { assets, theme, night, foliage, view }: Options,
) {
  const [stage, setStage] = useState<HillAssetStage | null>(null)
  const still = useReducedMotion() === true
  const first = useEffectEvent(() => ({ theme, night, view }))

  useEffect(() => {
    let mounted = true
    let created: HillAssetStage | undefined
    import('./stage')
      .then(({ createAssetStage }) => {
        if (!mounted || !host.current || !list.current) return
        const cells = [...list.current.querySelectorAll<HTMLElement>('[data-cell]')]
        created = createAssetStage({ host: host.current, cells, assets, ...first() })
        setStage(created)
      })
      // without WebGL the names are still a list of what there is
      .catch(() => {})
    return () => {
      mounted = false
      created?.dispose()
      setStage(null)
    }
  }, [host, list, assets])

  useEffect(() => stage?.setTheme(theme, night, !still), [stage, theme, night, still])
  useEffect(() => stage?.setFoliage(foliage), [stage, foliage])
  useEffect(() => stage?.setView(view), [stage, view])

  return stage !== null
}

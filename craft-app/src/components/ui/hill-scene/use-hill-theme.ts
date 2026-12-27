import { useTheme } from 'next-themes'
import { useMemo } from 'react'

import { resolveTheme } from './hill-scene.theme'
import type { HillAccent, HillMode, HillTheme, HillThemeName } from './hill-scene.types'

type Options = { theme: HillThemeName | HillTheme; accent?: HillAccent; mode: HillMode }

/** The colours of a theme, an accent or both, by day or by night. */
export function useHillTheme({ theme, accent, mode }: Options) {
  const { resolvedTheme } = useTheme()
  const night = mode === 'auto' ? resolvedTheme === 'dark' : mode === 'dark'
  // memoized because new colours make the running scene blend over
  const colors = useMemo(() => resolveTheme({ theme, accent, night }), [theme, accent, night])
  return { colors, night }
}

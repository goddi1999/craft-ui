import { useIsEmbedded, useScrollMemory } from '@/hooks'

import { ScrollToTopButton } from './ScrollToTopButton'

/** Lists that reopen where they were left, also when reached with a link. */
const REMEMBERED_PATHS = ['/', '/changelog'] as const

function ScrollMemory() {
  useScrollMemory({ rememberPaths: REMEMBERED_PATHS })
  return null
}

/**
 * App-wide scroll behaviour, mounted once inside the router: new pages open at the top, going
 * back returns to where you were, and a button brings long pages back to the top.
 */
export function AppScroll() {
  const isEmbedded = useIsEmbedded()

  return (
    <>
      {/* A frame shares the window's storage, so it would open at the window's position. */}
      {isEmbedded ? null : <ScrollMemory />}
      <ScrollToTopButton />
    </>
  )
}

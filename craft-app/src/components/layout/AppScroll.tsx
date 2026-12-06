import { useScrollMemory } from '@/hooks'

import { ScrollToTopButton } from './ScrollToTopButton'

/** Lists that reopen where they were left, also when reached with a link. */
const REMEMBERED_PATHS = ['/', '/changelog'] as const

/**
 * App-wide scroll behaviour, mounted once inside the router: new pages open at the top, going
 * back returns to where you were, and a button brings long pages back to the top.
 */
export function AppScroll() {
  useScrollMemory({ rememberPaths: REMEMBERED_PATHS })
  return <ScrollToTopButton />
}

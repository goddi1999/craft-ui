import { TAB_GAP, TAB_METRICS, TAB_SIZE } from './clip-path-tabs.constants'
import type {
  ClipPathTab,
  ClipPathTabsDensity,
  ClipPathTabsLabels,
  TabBox,
  TabState,
} from './clip-path-tabs.types'

type LayoutInput = {
  tabs: readonly ClipPathTab[]
  /** The tab under the pill. */
  current: string | undefined
  labels: ClipPathTabsLabels
  collapsed: boolean
  density: ClipPathTabsDensity
  /** Measured width of each label. */
  labelWidths: ReadonlyMap<string, number>
}

function stateOf(tab: ClipPathTab, input: LayoutInput): TabState {
  const isCurrent = tab.id === input.current
  if (input.collapsed && !isCurrent) return 'gone'
  return input.labels === 'always' || isCurrent || !tab.icon ? 'open' : 'icon'
}

/**
 * Where every tab ends up. Worked out rather than measured, because the row is still moving
 * when the pill has to know its target.
 */
export function layoutTabs(input: LayoutInput): { boxes: TabBox[]; width: number } {
  const metrics = TAB_METRICS[input.density]
  let x = 0
  const boxes = input.tabs.map((tab): TabBox => {
    const state = stateOf(tab, input)
    if (state === 'gone') return { state, left: x, width: 0, padding: 0, margin: 0 }

    const margin = x > 0 ? TAB_GAP : 0
    const icon = tab.icon ? metrics.icon + metrics.gap : 0
    const width =
      state === 'open' ? metrics.pad * 2 + icon + (input.labelWidths.get(tab.id) ?? 0) : TAB_SIZE
    const padding = state === 'open' ? metrics.pad : (TAB_SIZE - metrics.icon) / 2
    const left = x + margin
    x = left + width
    return { state, left, width, padding, margin }
  })
  return { boxes, width: x }
}

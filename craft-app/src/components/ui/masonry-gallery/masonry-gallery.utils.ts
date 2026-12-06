import { FOOTER_WEIGHT } from './masonry-gallery.constants'
import type { MasonryItem } from './masonry-gallery.types'

/** As many columns as fit at `minWidth`, between 2 and `max`. */
export function columnCount(width: number, minWidth: number, gap: number, max: number) {
  const fit = Math.floor((width + gap) / (minWidth + gap))
  return Math.min(max, Math.max(2, fit))
}

/**
 * Shortest-column-first, by each image's height for one unit of width plus the footer.
 * The split of earlier items never depends on later ones, so appending a page never moves a card.
 */
export function distribute(items: readonly MasonryItem[], columns: number) {
  const lanes: MasonryItem[][] = Array.from({ length: columns }, () => [])
  const heights = new Array<number>(columns).fill(0)
  for (const item of items) {
    let shortest = 0
    for (let lane = 1; lane < columns; lane += 1) {
      if (heights[lane] < heights[shortest]) shortest = lane
    }
    lanes[shortest].push(item)
    heights[shortest] += item.height / item.width + FOOTER_WEIGHT
  }
  return lanes
}

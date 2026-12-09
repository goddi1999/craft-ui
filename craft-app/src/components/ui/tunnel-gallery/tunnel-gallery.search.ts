import { STACK_FILL, STACK_STEP, STACK_DEPTH } from './tunnel-gallery.constants'
import type { TunnelGalleryItem } from './tunnel-gallery.types'

/** Every word of the query appears in the title, in any order, ignoring case and accents. */
export function matchesTitle(item: TunnelGalleryItem, query: string) {
  const fold = (text: string) =>
    text
      .normalize('NFD')
      .replace(/\p{Diacritic}/gu, '')
      .toLowerCase()
  const title = fold(item.title)
  return fold(query)
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => title.includes(word))
}

/** The distinct items whose titles match, in their original order, at most `max`. */
export function searchItems(items: readonly TunnelGalleryItem[], query: string, max: number) {
  if (!query.trim()) return []
  const seen = new Set<string>()
  const found: TunnelGalleryItem[] = []
  for (const item of items) {
    if (found.length >= max) break
    if (seen.has(item.id) || !matchesTitle(item, query)) continue
    seen.add(item.id)
    found.push(item)
  }
  return found
}

/** A card's size for a photo of `ratio`, inside the share of the stage the stack may fill. */
export function cardSize(ratio: number, stage: { width: number; height: number }) {
  const maxWidth = Math.min(stage.width * STACK_FILL.width, STACK_FILL.maxWidth)
  const maxHeight = stage.height * STACK_FILL.height
  const width = Math.min(maxWidth, maxHeight * ratio)
  return { width, height: width / ratio }
}

/**
 * Where a card sits for its place `k` from the top card: 0 is on top, 1… are tucked behind it
 * (up, right, tilted, smaller), and negatives have been swiped off to the left.
 */
export function deckPose(k: number, stageWidth: number) {
  if (k < 0) {
    return {
      transform: `translate3d(${-stageWidth * 0.62}px, 24px, 0) rotate(-12deg) scale(0.9)`,
      opacity: 0,
    }
  }
  const { x, y, rotate, scale, fade } = STACK_STEP
  return {
    transform: `translate3d(${k * x}px, ${k * y}px, 0) rotate(${k * rotate}deg) scale(${1 - k * scale})`,
    opacity: k > STACK_DEPTH ? 0 : 1 - k * fade,
  }
}

/** The transform that lays a card of `size`, centred in the stage, over `rect` (stage px). */
export function poseFrom(
  rect: { left: number; top: number; width: number; height: number },
  size: { width: number; height: number },
  stage: { width: number; height: number },
) {
  const dx = rect.left + rect.width / 2 - stage.width / 2
  const dy = rect.top + rect.height / 2 - stage.height / 2
  return `translate3d(${dx}px, ${dy}px, 0) scale(${rect.width / size.width}, ${rect.height / size.height})`
}

// motion interpolates between two transform strings of the same shape; 'none' would read as a zero matrix
export const IDENTITY = 'translate(0px, 0px) scale(1)'

/** A box relative to another element, ignoring scroll. */
export function boxIn(root: Element, element: Element) {
  const outer = root.getBoundingClientRect()
  const inner = element.getBoundingClientRect()
  return { x: inner.left - outer.left, y: inner.top - outer.top, width: inner.width, height: inner.height }
}

/**
 * The transform that puts the article (origin top left) where its hero sits exactly over
 * the card's preview: scale by the width ratio, then shift so the hero's corner meets the card's.
 */
export function zoomFrom(card: ReturnType<typeof boxIn>, hero: ReturnType<typeof boxIn>, article: ReturnType<typeof boxIn>) {
  const scale = card.width / Math.max(1, hero.width)
  const heroX = hero.x - article.x
  const heroY = hero.y - article.y
  const x = card.x - article.x - heroX * scale
  const y = card.y - article.y - heroY * scale
  return `translate(${x}px, ${y}px) scale(${scale})`
}

import {
  DRIFT_EASE_MS,
  DRIFT_STEP_MS,
  ENTER_AT,
  LAUNCH_AT,
  PAIRS,
  PANEL_IN,
  PANEL_OUT,
  RETURN_AT,
  RETURN_PACE,
  RETURN_STAGGER_MS,
  SETTLE_MS,
  SLOW_STAGGER_MS,
  STAGGER_MS,
  STAGGER_SCROLL,
  WORD_FLIGHT_MS,
  WORD_LEAN,
  WORD_OUT,
} from './card-fall.constants'
import type { Box, CardFallMotion, Pose, Side } from './card-fall.types'
import {
  bowOf,
  clamp,
  columnPose,
  farBlur,
  flightMs,
  flightPose,
  landingBounce,
  mix,
  pairLean,
  pairSlot,
  scrollParent,
  smoothstep,
  within,
  wordSlot,
} from './card-fall.utils'

export type CardFallElements = {
  root: HTMLElement
  hero: HTMLElement
  stage: HTMLElement
  word: HTMLElement
  sheet: HTMLElement
  grid: HTMLElement
}

export type CardFallEngine = {
  setMotion: (motion: CardFallMotion) => void
  destroy: () => void
}

type Card = {
  item: HTMLElement
  tile: HTMLElement
  /** The place in its column, or null for the card under the word. */
  pair: number | null
  side: Side
  slot: number
  /** Milliseconds into the flight: 0 is in the column, `ms` is touchdown. */
  time: number
  ms: number
}

/**
 * Scrolling only starts the flight; from there it runs on its own clock. All of it is written
 * straight to the elements from one frame loop, which rests when nothing moves or shows.
 */
export function createCardFall(
  { root, hero, stage, word, sheet, grid }: CardFallElements,
  initial: CardFallMotion,
): CardFallEngine {
  let motion = initial
  const scroller = scrollParent(root)
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  const items = Array.from(grid.children) as HTMLElement[]
  const panel = sheet.firstElementChild as HTMLElement
  const label = sheet.lastElementChild as HTMLElement

  let columns = 0
  let cards: Card[] = []
  let slots: Box[] = []
  let stageBox: Box = { x: 0, y: 0, width: 1, height: 1 }
  let wordBox: Box = { x: 0, y: 0, width: 1, height: 1 }

  let flight: 'column' | 'out' | 'back' = 'column'
  let elapsed = 0
  // every pair one station in: the next one is just outside
  let phase = 1
  let drift = 0
  let visible = false
  let frame = 0
  let last = 0

  const travelled = () =>
    (scroller ? scroller.getBoundingClientRect().top : 0) - root.getBoundingClientRect().top
  let lastTravelled = travelled()

  const place = (card: Card, slot: number) => {
    card.slot = slot
    card.ms = card.pair === null ? WORD_FLIGHT_MS : flightMs(card.pair)
    card.item.style.order = String(slot)
  }

  const deal = () => {
    const middle = wordSlot(columns)
    cards = [
      { item: items[middle], pair: null, side: 1 as Side },
      ...Array.from({ length: PAIRS * 2 }, (_, index) => {
        const pair = Math.floor(index / 2)
        const side: Side = index % 2 ? 1 : -1
        return { item: items[pairSlot(pair, side, columns)], pair, side }
      }),
    ].map((card) => ({
      ...card,
      tile: card.item.firstElementChild as HTMLElement,
      slot: 0,
      time: 0,
      ms: 0,
    }))
    items.forEach((item, index) => (item.style.order = String(index)))
    cards.forEach((card) => place(card, items.indexOf(card.item)))
  }

  const measure = () => {
    const origin = root.getBoundingClientRect()
    const boxOf = (element: Element): Box => {
      const rect = element.getBoundingClientRect()
      return {
        x: rect.left - origin.left + rect.width / 2,
        y: rect.top - origin.top + rect.height / 2,
        width: rect.width,
        height: rect.height,
      }
    }
    const next = getComputedStyle(grid).gridTemplateColumns.split(' ').length
    if (next !== columns) {
      const landed = flight === 'out'
      columns = next
      deal()
      if (landed) cards.forEach((card) => (card.time = card.ms + SETTLE_MS))
    }
    const box = boxOf(stage)
    stageBox = { ...box, x: box.x - box.width / 2, y: box.y - box.height / 2 }
    wordBox = boxOf(word)
    // the sheet is outside the opening, so it cannot follow the size by itself
    sheet.style.fontSize = getComputedStyle(word).fontSize
    slots = []
    // the item itself never moves, only the tile in it
    cards.forEach(({ item, tile, slot }) => {
      const { x, y, width } = boxOf(item)
      const height = tile.offsetHeight
      slots[slot] = { x, y: y - (item.offsetHeight - height) / 2, width, height }
    })
  }

  const draw = (card: Card) => {
    const { tile, pair, side, time, ms } = card
    if (time >= ms + SETTLE_MS) {
      tile.style.cssText = ''
      return
    }
    const slot = slots[card.slot]
    const progress = clamp(time / ms)
    const depth = (pair ?? 0) + phase
    const from =
      pair === null
        ? { x: wordBox.x, y: wordBox.y, scale: wordBox.width / slot.width }
        : columnPose(depth, side, stageBox, slot.width)
    const lean = (pair === null ? WORD_LEAN : pairLean(pair, side)) * motion.tilt
    const bow = pair === null ? 0 : bowOf(side, slot.x, stageBox.width)
    const pose: Pose = flightPose({ from, to: slot, bow, lean }, progress)
    if (pair === null) pose.scale = mix(from.scale, 1, smoothstep(progress))
    if (time > ms) {
      const bounce = landingBounce(time - ms, pair === null ? 1 : -side)
      pose.y += bounce.y
      pose.rotate += bounce.rotate * motion.tilt
    }

    const faded = pair === null ? 0 : 1 - clamp(depth - PAIRS + 1)
    const opacity = pair === null ? Number(progress >= PANEL_OUT[0]) : mix(faded, 1, progress * 4)
    const blur = farBlur(pose.scale)
    const { style } = tile
    style.transform = `translate3d(${(pose.x - slot.x).toFixed(2)}px, ${(pose.y - slot.y).toFixed(2)}px, 0) rotate(${pose.rotate.toFixed(2)}deg) scale(${pose.scale.toFixed(4)})`
    style.opacity = clamp(opacity).toFixed(3)
    style.filter = blur ? `blur(${blur}px)` : ''
    style.zIndex = '1'
    style.pointerEvents = 'none'
    if (pair === null) drawSheet(pose, progress, slot)
  }

  const drawSheet = (pose: Pose, progress: number, slot: Box) => {
    const lifted = progress > 0 && progress < PANEL_OUT[1]
    sheet.style.visibility = lifted ? 'visible' : 'hidden'
    word.style.opacity = progress > 0 ? '0' : ''
    if (!lifted) return
    const grown = smoothstep(progress)
    const width = mix(wordBox.width, slot.width, grown)
    const height = mix(wordBox.height, slot.height, grown)
    sheet.style.width = `${width.toFixed(1)}px`
    sheet.style.height = `${height.toFixed(1)}px`
    sheet.style.transform = `translate3d(${(pose.x - width / 2).toFixed(2)}px, ${(pose.y - height / 2).toFixed(2)}px, 0) rotate(${pose.rotate.toFixed(2)}deg)`
    sheet.style.opacity = (1 - within(progress, PANEL_OUT)).toFixed(3)
    panel.style.opacity = within(progress, PANEL_IN).toFixed(3)
    label.style.opacity = (1 - within(progress, WORD_OUT)).toFixed(3)
  }

  /** Moves the clocks on. Returns whether a card is still on its way. */
  const fly = (ms: number) => {
    if (flight === 'column') return false
    elapsed += ms
    const scrolled = travelled()
    let busy = false
    for (const card of cards) {
      const end = card.ms + SETTLE_MS
      if (flight === 'out') {
        if (card.time >= end) continue
        const due =
          elapsed >= SLOW_STAGGER_MS * card.slot ||
          (elapsed >= STAGGER_MS * card.slot && scrolled >= STAGGER_SCROLL * card.slot)
        if (card.time > 0 || due) card.time = Math.min(end, card.time + ms)
        busy ||= card.time < end
      } else {
        if (card.time === 0) continue
        const airborne = card.time < card.ms
        if (airborne || elapsed >= RETURN_STAGGER_MS * card.slot)
          card.time = Math.max(0, Math.min(card.time, card.ms) - ms / RETURN_PACE)
        busy ||= card.time > 0
      }
    }
    if (!busy && flight === 'back') flight = 'column'
    return busy
  }

  /** Takes the columns a little further away. Returns whether they move. */
  const drive = (ms: number) => {
    const wanted = flight === 'column' && motion.drift && !reduced.matches
    const goal = wanted ? 1 / DRIFT_STEP_MS : 0
    drift += (goal - drift) * (1 - Math.exp(-ms / DRIFT_EASE_MS))
    if (!wanted && drift < 1e-6) drift = 0
    phase += drift * ms
    if (phase >= 1 + ENTER_AT) {
      if (flight === 'column') {
        // the farthest pair, now faded out, comes in again as the nearest
        phase -= 1
        for (const card of cards) {
          if (card.pair === null) continue
          card.pair = (card.pair + 1) % PAIRS
          place(card, pairSlot(card.pair, card.side, columns))
        }
      } else phase = 1 + ENTER_AT
    }
    return wanted || drift > 0
  }

  const tick = (now: number) => {
    const ms = Math.min(50, now - last)
    last = now
    const flying = fly(ms * motion.speed)
    const drifting = drive(ms)
    cards.forEach(draw)
    frame = flying || (visible && drifting) ? requestAnimationFrame(tick) : 0
  }
  const start = () => {
    if (frame) return
    last = performance.now()
    frame = requestAnimationFrame(tick)
  }
  /** Without motion the cards change places at once and fade in. */
  const swap = (out: boolean) => {
    flight = out ? 'out' : 'column'
    cards.forEach((card) => {
      card.time = out ? card.ms + SETTLE_MS : 0
      draw(card)
    })
    sheet.style.visibility = 'hidden'
    word.style.opacity = ''
    grid.animate([{ opacity: 0 }, { opacity: 1 }], 240)
  }

  const handleScroll = () => {
    const scrolled = travelled()
    const down = scrolled > lastTravelled
    const up = scrolled < lastTravelled
    lastTravelled = scrolled
    if (down && scrolled >= LAUNCH_AT && flight !== 'out') {
      if (reduced.matches) return swap(true)
      flight = 'out'
    } else if (up && scrolled < hero.offsetHeight * RETURN_AT && flight === 'out') {
      if (reduced.matches) return swap(false)
      flight = 'back'
    } else return
    elapsed = 0
    start()
  }

  measure()
  // opened further down the page: the cards are already in the grid
  if (lastTravelled > hero.offsetHeight * RETURN_AT) {
    flight = 'out'
    cards.forEach((card) => (card.time = card.ms + SETTLE_MS))
    word.style.opacity = '0'
  }
  cards.forEach(draw)

  const resize = new ResizeObserver(() => {
    measure()
    cards.forEach(draw)
  })
  resize.observe(root)
  resize.observe(stage)
  resize.observe(word)
  const view = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    if (visible) start()
  })
  view.observe(hero)
  const target: HTMLElement | Window = scroller ?? window
  target.addEventListener('scroll', handleScroll, { passive: true })
  reduced.addEventListener('change', start)

  return {
    setMotion(next) {
      motion = next
      start()
    },
    destroy() {
      cancelAnimationFrame(frame)
      resize.disconnect()
      view.disconnect()
      target.removeEventListener('scroll', handleScroll)
      reduced.removeEventListener('change', start)
      items.forEach((item) => (item.style.order = ''))
      cards.forEach(({ tile }) => (tile.style.cssText = ''))
      sheet.style.visibility = 'hidden'
      word.style.opacity = ''
    },
  }
}

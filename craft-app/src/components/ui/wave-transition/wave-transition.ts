import { flushSync } from 'react-dom'

import { takePicture, toPictureScale, warmPicture, whenImagesLoad } from './page-picture'
import { getStage } from './wave-stage'
import { MAX_STEP_MS, SOFT, TINTS } from './wave-transition.constants'
import type { WaveOptions } from './wave-transition.types'
import { toFront, toSettings, toTimeline } from './wave-transition.utils'

import './wave-transition.css'

/** What ends the wave at once: somebody wants the page under it. */
const INPUTS = ['pointerdown', 'wheel', 'keydown'] as const

/** When the new page is made ready for the next wave. */
const WARM_DELAY_MS = 400
/** How many frames the pictures get to come up. Not for a wave that starts out of sight. */
const HOLD_FRAMES = 3

let finish: (() => void) | undefined

/**
 * Makes what the first wave needs, while nobody waits for it. Starting the GPU can take some
 * hundred ms, which would otherwise fall on the first press.
 */
export function prepareWaveTransition() {
  if (finish || !document.startViewTransition) return
  const stage = getStage()
  if (!stage) return
  // a whole frame with pictures, which also loads the icons that are on the page
  const scale = toPictureScale()
  const front = { x: 0, y: 0, start: 1, end: 2 }
  const settings = toSettings('trigger', {})
  stage.setUp({ front, settings, palette: TINTS.sky, banded: false, dark: false, scale })
  const picture = document.createElement('canvas')
  takePicture(picture, scale)
  stage.show(picture, 'before')
  stage.show(picture, 'after')
  stage.draw(toTimeline(front, settings).at(1))
}

/**
 * Turns the page behind a wave of colour. The page is drawn towards what was pressed, then the
 * wave leaves: the old page bends, blurs and dissolves along its front, and the new one is there
 * behind it. With reduced motion, or without view transitions, the page just turns.
 *
 * The idea, its look and the pictures of the page (`dom-snapshot.ts`) are those of Sweep in Liquid
 * Glass UI by Bilal Abdullah Gürşen (MIT, github.com/bilalgursen/liquid-glass) and of Distortion
 * Waves by Jakub Antalik (MIT, libraries.dev/waves). The wave itself is written anew and smaller.
 */
export function waveTransition(options: WaveOptions) {
  const { change, trigger, from = 'trigger', tint = 'sky' } = options
  finish?.()
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (still || !document.startViewTransition) {
    change()
    return
  }

  const root = document.documentElement
  const front = toFront(trigger, from)
  const settings = toSettings(from, options)
  const timeline = toTimeline(front, settings)
  const scale = toPictureScale()
  const stage = getStage()
  const picture = document.createElement('canvas')
  const ended = new AbortController()
  let transition: ViewTransition | undefined
  let turned = false

  const show = (page: 'before' | 'after') => {
    let stale = false
    const handleStale = () => {
      if (stale) return
      stale = true
      // icons that come later, all in one new picture, while the page is only drawn in
      requestAnimationFrame(() => {
        if (!ended.signal.aborted && !transition) show(page)
      })
    }
    // not for the new page: a second picture would hold up the wave, and it is there below
    takePicture(picture, scale, page === 'before' ? handleStale : undefined)
    stage?.show(picture, page)
  }

  const turn = async () => {
    turned = true
    root.dataset.waveStill = ''
    flushSync(change)
    if (stage && !ended.signal.aborted) {
      await whenImagesLoad()
      if (!ended.signal.aborted) show('after')
    }
    delete root.dataset.waveStill
  }

  const place = (radius: number) => root.style.setProperty('--wave-radius', `${radius}px`)

  /** The new page is whole: the browser's pictures go, and it takes presses again. */
  const release = () => {
    transition?.skipTransition()
    delete root.dataset.wave
    for (const name of ['radius', 'x', 'y', 'soft']) root.style.removeProperty(`--wave-${name}`)
  }

  const end = () => {
    if (ended.signal.aborted) return
    ended.abort()
    stage?.canvas.remove()
    // stopped before the page had turned: it still has to
    if (!turned && !transition) void turn()
    release()
    finish = undefined
    window.setTimeout(() => {
      if (!finish) warmPicture()
    }, WARM_DELAY_MS)
  }
  finish = end

  /** Draws a frame after the other from one time to another, then calls back. */
  const play = (start: number, until: number, onDone: () => void) => {
    let time = start
    let last = performance.now()
    const frame = (now: number) => {
      if (ended.signal.aborted) return
      time += Math.min(MAX_STEP_MS, Math.max(0, now - last))
      last = now
      if (time >= until) {
        onDone()
        return
      }
      const moment = timeline.at(time)
      stage?.draw(moment)
      if (transition) place(moment.radius)
      requestAnimationFrame(frame)
    }
    requestAnimationFrame(frame)
  }

  /** The browser's pictures take a moment to come up: the page is held drawn in until they have. */
  const hold = (frames: number) => {
    if (ended.signal.aborted) return
    if (frames) requestAnimationFrame(() => hold(frames - 1))
    else cross()
  }

  const cross = () =>
    play(0, timeline.crossed, () => {
      release()
      play(timeline.crossed, timeline.end, end)
    })

  const start = () => {
    root.dataset.wave = ''
    root.style.setProperty('--wave-x', `${front.x}px`)
    root.style.setProperty('--wave-y', `${front.y}px`)
    root.style.setProperty('--wave-soft', `${SOFT}px`)
    place(front.start)
    transition = document.startViewTransition(turn)
    // rejected when the tab is hidden or another transition takes over: the page has turned anyway
    transition.ready.then(() => hold(from === 'top' ? 0 : HOLD_FRAMES), end)
    transition.finished.catch(() => undefined)
  }

  if (stage) {
    stage.setUp({
      front,
      settings,
      palette: TINTS[tint],
      banded: from === 'top',
      dark: root.classList.contains('dark'),
      scale,
    })
    show('before')
    stage.draw(timeline.at(timeline.start))
    root.append(stage.canvas)
  }
  for (const type of INPUTS) {
    window.addEventListener(type, end, { signal: ended.signal, capture: true, passive: true })
  }
  if (timeline.start < 0) play(timeline.start, 0, start)
  else start()
}

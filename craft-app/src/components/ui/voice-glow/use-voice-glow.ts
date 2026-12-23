import { useReducedMotion } from 'motion/react'
import { useEffect, useRef, type RefObject } from 'react'

import { BUDDY_COLORS } from '@/components/ui/mushroom-buddy'

import {
  CELL,
  COLOR_DRIFT,
  DITHER,
  FOLLOW,
  LISTENING,
  PRESENCE_RATE,
  THINKING,
} from './voice-glow.constants'
import type { VoiceGlowColor, VoiceGlowLook, VoiceGlowState, VoiceLevel } from './voice-glow.types'
import { colorAt, follow, loudness, thinkingShape, toRgb, voiceShape } from './voice-glow.utils'

type GlowInput = {
  state: VoiceGlowState
  stream: MediaStream | null
  level: VoiceLevel | undefined
  look: VoiceGlowLook
  colors: readonly VoiceGlowColor[]
}

/** Listens to a stream and says how loud it is right now. */
function meterOf(stream: MediaStream) {
  const audio = new AudioContext()
  const analyser = audio.createAnalyser()
  analyser.fftSize = 512
  audio.createMediaStreamSource(stream).connect(analyser)
  const samples = new Uint8Array(analyser.fftSize)
  return {
    read: () => {
      analyser.getByteTimeDomainData(samples)
      return loudness(samples)
    },
    close: () => void audio.close(),
  }
}

/**
 * Draws the glow on the canvas, frame by frame, for as long as there is something to see. The
 * newest props are read from a ref, so a change of loudness does not restart the drawing.
 */
export function useVoiceGlow(canvas: RefObject<HTMLCanvasElement | null>, input: GlowInput) {
  const reduced = useReducedMotion() === true
  const latest = useRef(input)
  useEffect(() => {
    latest.current = input
  })

  const { state, stream, look } = input
  useEffect(() => {
    const node = canvas.current
    const context = node?.getContext('2d')
    if (!node || !context) return

    const meter = stream ? meterOf(stream) : null
    const cell = CELL[look]
    let frame = 0
    let last = performance.now()
    let seconds = 0
    let voice = 0
    // how much of the listening and of the thinking shape is there, 0 to 1
    let listening = 0
    let thinking = 0

    const draw = (now: number) => {
      const step = Math.min(0.05, (now - last) / 1000)
      last = now
      // without motion the glow still shows the level, it just stands still
      if (!reduced) seconds += step

      const { state: wanted, level, colors } = latest.current
      const heard = meter ? meter.read() : typeof level === 'function' ? level() : (level ?? 0)
      const target = wanted === 'listening' ? Math.min(1, Math.max(0, heard)) : 0
      voice = follow(voice, target, target > voice ? FOLLOW.rise : FOLLOW.fall, step)
      listening = follow(listening, wanted === 'listening' ? 1 : 0, PRESENCE_RATE, step)
      thinking = follow(thinking, wanted === 'thinking' ? 1 : 0, PRESENCE_RATE, step)

      const ratio = window.devicePixelRatio || 1
      const width = node.clientWidth
      const height = node.clientHeight
      if (node.width !== Math.round(width * ratio)) node.width = Math.round(width * ratio)
      if (node.height !== Math.round(height * ratio)) node.height = Math.round(height * ratio)
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
      context.clearRect(0, 0, width, height)

      const palette = colors.map((name) => toRgb(BUDDY_COLORS[name]))
      const columns = Math.ceil(width / cell.size)
      const rows = Math.ceil(height / cell.size)
      for (let column = 0; column < columns; column += 1) {
        const at = (column + 0.5) / columns
        // the glow thins out towards both ends, so it does not stop at an edge
        const ends = Math.min(1, at * 6, (1 - at) * 6)
        const heard =
          listening * (LISTENING.floor + LISTENING.voice * voice * voiceShape(at, seconds))
        const thought =
          thinking *
          (THINKING.floor +
            THINKING.hill * thinkingShape(at, seconds, THINKING.turnsPerSecond, THINKING.width))
        const top = Math.max(heard, thought) * ends * height
        if (top < 0.5) continue

        const [red, green, blue] = colorAt(palette, at * 0.8 + seconds * COLOR_DRIFT)
        for (let row = 0; row < rows && row * cell.size < top; row += 1) {
          // brightest at the bottom edge, gone at the top of the hill
          const light = (1 - (row * cell.size) / top) ** (look === 'pixel' ? 0.75 : 1.4)
          if (look === 'pixel' && light < DITHER[(column % 4) + (row % 4) * 4]) continue
          context.fillStyle = `rgb(${red} ${green} ${blue} / ${look === 'pixel' ? 0.55 + 0.45 * light : light})`
          context.fillRect(column * cell.size, height - (row + 1) * cell.size, cell.fill, cell.fill)
        }
      }

      const visible = listening + thinking > 0.004 || wanted !== 'idle'
      frame = visible ? requestAnimationFrame(draw) : 0
    }

    frame = requestAnimationFrame(draw)
    return () => {
      cancelAnimationFrame(frame)
      meter?.close()
      context.setTransform(1, 0, 0, 1, 0, 0)
      context.clearRect(0, 0, node.width, node.height)
    }
  }, [canvas, state, stream, look, reduced])
}

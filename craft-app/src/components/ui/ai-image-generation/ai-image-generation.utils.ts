import { DEMO_IMAGES } from './ai-image-generation.constants'
import type { AiGeneratedImage } from './ai-image-generation.types'

export const makeId = () => Math.random().toString(36).slice(2, 10)

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

/**
 * A stand-in generator: waits `seconds` (or a random 3–5 s) and resolves with
 * one of the local demo images. Swap it for a real model call.
 */
export function createDemoGenerator(seconds?: number) {
  let last = -1
  return async (): Promise<AiGeneratedImage> => {
    await wait((seconds ?? 3 + Math.random() * 2) * 1000)
    let next = Math.floor(Math.random() * DEMO_IMAGES.length)
    if (next === last) next = (next + 1) % DEMO_IMAGES.length
    last = next
    return DEMO_IMAGES[next]
  }
}

export const demoGenerate = createDemoGenerator()

/** `#rrggbb` mixed toward white by `amount` (0–1), as `#rrggbb`. */
function tint(hex: string, amount: number) {
  const value = Number.parseInt(hex.slice(1), 16)
  const channel = (shift: number) => {
    const base = (value >> shift) & 255
    return Math.round(base + (255 - base) * amount)
      .toString(16)
      .padStart(2, '0')
  }
  return `#${channel(16)}${channel(8)}${channel(0)}`
}

/** Four shades of one colour for the composer glow, so it reads as one light, not a rainbow. */
export function glowShades(hex: string): [string, string, string, string] {
  return [tint(hex, 0.55), hex, tint(hex, 0.25), tint(hex, 0.6)]
}

/** A file name for the download attribute, from the prompt. */
export function fileName(prompt: string, src: string) {
  const extension = src.split('.').pop() ?? 'png'
  const slug = prompt
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40)
  return `${slug || 'image'}.${extension}`
}

export function excerpt(text: string, max = 72) {
  return text.length > max ? `${text.slice(0, max).trimEnd()}…` : text
}

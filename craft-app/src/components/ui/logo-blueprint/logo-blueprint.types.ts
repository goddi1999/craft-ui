import type { FilmPlayerProps } from '@/components/ui/hello-film'
import type { VoiceSandColor, VoiceSandGrain } from '@/components/ui/voice-sand'

/** Helper lines of a construction, in the units of the logo. */
export type BlueprintLines = { x?: readonly number[]; y?: readonly number[] }

/**
 * A logo as outlines. All paths share one box that starts at 0 0, with the mark on the left. Any
 * path with M, L, H, V, C, Q and Z works, absolute or relative, if each new shape starts with an
 * absolute M.
 */
export type BlueprintLogo = {
  mark: string
  /** One path per letter, already in place next to the mark. */
  letters?: readonly string[]
  height: number
  markWidth: number
  /** Width of the mark and its letters together. */
  width: number
  /** Lines that explain the mark, and lines that explain the word. */
  markLines?: BlueprintLines
  wordLines?: BlueprintLines
}

/** What the outlines are filled with before the light makes them solid. */
export type BlueprintFill = 'light' | 'sand'
/** The stage is dark, so the dark sand is left out. */
export type BlueprintSandColor = Exclude<VoiceSandColor, 'graphite'>
export type BlueprintShow = 'film' | 'mark' | 'word'

export type LogoBlueprintProps = Omit<
  FilmPlayerProps,
  | 'children'
  | 'label'
  | 'from'
  | 'to'
  | 'still'
  | 'crop'
  | 'caption'
  | 'controls'
  | 'accent'
  | 'overlay'
> & {
  logo: BlueprintLogo
  label?: string
  /** The mark alone, the whole logo at once, or the mark first and then its word. */
  show?: BlueprintShow
  /** Light alone, or sand that flies in from a pile first. @default 'light' */
  fill?: BlueprintFill
  /** With sand: characters, round dots or square tiles. @default 'glyph' */
  grain?: VoiceSandGrain
  /** With sand. @default 'white' */
  sandColor?: BlueprintSandColor
  /** Helper lines behind the drawing. */
  guides?: boolean
  /** The square points of the pen tool. */
  points?: boolean
  /** The bar of light that fills the shapes. Without it they still fill along the same edge. */
  light?: boolean
}

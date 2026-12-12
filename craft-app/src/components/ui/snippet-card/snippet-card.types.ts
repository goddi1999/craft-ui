import type { ComponentProps } from 'react'

import type {
  SNIPPET_BACKGROUNDS,
  SNIPPET_COLORS,
  SNIPPET_LANGUAGES,
  SNIPPET_THEMES,
} from './snippet-card.constants'

/** A palette key (the app's chart / bot colours). */
export type SnippetColor = keyof typeof SNIPPET_COLORS
/** One of the bundled Shiki themes. */
export type SnippetTheme = keyof typeof SNIPPET_THEMES
/** One of the bundled Shiki grammars. */
export type SnippetLanguage = keyof typeof SNIPPET_LANGUAGES
/** A stage background preset built from the palette. */
export type SnippetBackground = keyof typeof SNIPPET_BACKGROUNDS

/** A 1-based line, or an inclusive `[from, to]` range of lines. */
export type SnippetLineRange = number | readonly [number, number]

export type SnippetStep = {
  /** The code at this step. Tokens shared with the previous step slide; the rest fade. */
  code: string
  /** Explainer heading, e.g. `Step 2: Import the client`. */
  title?: string
  /** Explainer body, shown under the heading. */
  description?: string
  /** Lines that matter at this step; every other line is muted. Omit to mute nothing. */
  focus?: readonly SnippetLineRange[]
  /** Lines that get the highlight band. */
  highlight?: readonly SnippetLineRange[]
  /** How long this step stays up while playing, in ms. Falls back to `stepDuration`. */
  duration?: number
  /** Title bar text for this step (crossfades). Falls back to `title` on the card. */
  fileName?: string
}

/**
 * - `overlay`: a caption on the stage under the window, like a video subtitle.
 * - `below`: heading and body under the stage, in the page's own colours.
 * - `side`: a list of every step beside the stage; the current one opens.
 * - `none`: no explainer.
 */
/** Watch the walkthrough, or edit its steps. */
export type SnippetCardMode = 'preview' | 'edit'

export type SnippetExplainerPosition = 'overlay' | 'below' | 'side' | 'none'

export type SnippetCardProps = Omit<
  ComponentProps<'div'>,
  'children' | 'title' | 'onAnimationStart' | 'onDrag' | 'onDragStart' | 'onDragEnd'
> & {
  /** The tutorial, one entry per step, when controlled. Pair it with `onStepsChange` to edit. */
  steps?: readonly SnippetStep[]
  /** The tutorial when uncontrolled; edits in the Edit tab are kept inside the card. */
  defaultSteps?: readonly SnippetStep[]
  /** Called with every step list the Edit tab makes: typing, adding or removing a step. */
  onStepsChange?: (steps: SnippetStep[]) => void
  /** Controlled step index (0-based). */
  step?: number
  /** Starting step when uncontrolled. @default 0 */
  defaultStep?: number
  /** Called with the next index on autoplay, the step dots, ←/→, or a step tab in the editor. */
  onStepChange?: (step: number) => void
  /** Show the Preview / Edit tabs, so each step can be edited and new ones added. @default false */
  editable?: boolean
  /** Controlled view. */
  mode?: SnippetCardMode
  /** Starting view when uncontrolled. @default 'preview' */
  defaultMode?: SnippetCardMode
  onModeChange?: (mode: SnippetCardMode) => void
  /** Step through on a timer. @default true */
  autoPlay?: boolean
  /** Time per step while playing, in ms. @default 3000 */
  stepDuration?: number
  /** Go back to the first step after the last. @default true */
  loop?: boolean
  /** Grammar for every step. @default 'tsx' */
  language?: SnippetLanguage
  /** Shiki theme; the window takes its colours. @default 'github-dark' */
  theme?: SnippetTheme
  /** Stage behind the window. @default 'plain' */
  background?: SnippetBackground
  /** Space between the stage edge and the window, in px. @default 56 */
  padding?: number
  /** Window corner radius in px; the stage uses 1.5×. @default 16 */
  radius?: number
  /** Shadow size in px (0 for none); layered soft shadows scale with it. @default 24 */
  shadow?: number
  /** Shadow tint. @default 'ink' */
  shadowColor?: SnippetColor
  /** A frame around the window, in px. @default 0 */
  borderWidth?: number
  /** Frame colour, or `glass` for a translucent bezel. @default 'glass' */
  borderColor?: SnippetColor | 'glass'
  /** Window background: the theme's own, or a palette colour. @default 'theme' */
  editorBackground?: SnippetColor | 'theme'
  /** Red, amber and green dots in the title bar. @default true */
  windowControls?: boolean
  /** File name in the title bar. Steps can override it with `fileName`. */
  title?: string
  /** Language badge on the right of the title bar. @default true */
  showLanguage?: boolean
  /** Show how many lines the current step has, next to the badge. @default false */
  lineCount?: boolean
  /** Line numbers in a gutter. @default true */
  lineNumbers?: boolean
  /** Highlight band colour. @default 'blue' */
  highlightColor?: SnippetColor
  /** Opacity of muted lines, 0–1. @default 0.35 */
  mutedOpacity?: number
  /** Where the explainer text goes. @default 'overlay' */
  explainerPosition?: SnippetExplainerPosition
  /** Play / pause and one dot per step under the stage (Autoplay Tabs). Hidden, autoplay still runs. @default true */
  controls?: boolean
  /** Length of one step change (resize, slide, fade out, fade in), in ms. @default 800 */
  duration?: number
  /** Extra delay per token, in ms, for a cascading morph. @default 0 */
  stagger?: number
  /** CSS easing for sliding and entering tokens. @default 'cubic-bezier(0.25, 0.1, 0.25, 1)' (CSS ease) */
  easing?: string
  /** Code font size in px; rows are 1.7× this. @default 13 */
  fontSize?: number
  /** Window width: fit the widest step, or fill the stage. @default 'auto' */
  width?: 'auto' | 'fill'
}

import { pickColors } from '@/lib/colors'

import type { SwarmProgress } from './swarm-build.types'

export const SWARM_CURSORS = ['named', 'tool'] as const

export const CREW = 18
export const MIN_CREW = 8
/** One cursor for this many px of width, so a phone is not covered by them. */
export const PX_PER_CURSOR = 60

/** The cursors circle for this long before they start, in seconds. */
export const GATHER_SECONDS = 1.1
/** The measured tempo of the original at 1x. */
export const BASE_TEMPO = 2.1
export const MAX_TEMPO = 4.5
/** Work this far below the screen is already unlocked, in px. */
export const LOOK_AHEAD = 250
/** The last pictures are still being wiped in when the last step ends. */
export const SETTLE_SECONDS = 0.7
export const RULER = 20
/** Text from this size is typed small, then stepped up like a font size. */
export const GROW_FROM = 28
export const GROW_START = 18
export const FONT_STEPS = [24, 32, 40, 48, 56, 64, 72, 88, 104]

/** Where the tip of the named cursor is inside its box, in px. */
export const NAMED_TIP = { x: 1.6, y: 2.2 }

export const CREW_NAMES = [
  'Ada',
  'Linus',
  'Grace',
  'Alan',
  'Margaret',
  'Ken',
  'Barbara',
  'Dennis',
  'Radia',
  'Guido',
  'Frances',
  'Hedy',
  'Tim',
  'Katherine',
  'Edsger',
  'Joan',
  'Sophie',
  'Anita',
]

export const CREW_COLORS = Object.values(
  pickColors([
    'tangerine',
    'purple',
    'sky',
    'green',
    'coral',
    'amber',
    'indigo',
    'rose',
    'leaf',
    'blue',
    'orange',
    'cyan',
  ]),
)

/** The colours of the drawing tool itself: selection, guides and rulers. */
export const TOOL_COLORS = pickColors(['sky', 'red', 'charcoal', 'grey'])

const ARROW =
  'M4.6 3.9 C4.2 3.1 4.9 2.4 5.7 2.8 L20.6 9.4 C21.5 9.8 21.4 11.1 20.4 11.3 L13.9 12.9 C13.4 13 13 13.4 12.9 13.9 L11.3 20.4 C11.1 21.4 9.8 21.5 9.4 20.6 Z'

/**
 * Cursor outlines on a 24 px grid. `hot` is the point that touches the page, `fills` are solid with
 * a white edge, `strokes` are lines on a wider white line, and `behind` is a second, white arrow.
 */
export const CURSOR_SHAPES = {
  arrow: { hot: [5, 3.5], fills: [ARROW], strokes: [], hasCopy: false },
  copy: { hot: [5, 3.5], fills: [ARROW], strokes: [], hasCopy: true },
  pen: {
    hot: [3, 3],
    fills: [
      'M17.4 10.6 L20.6 13.8 L13.8 20.6 L10.6 17.4 Z',
      'M3 3 L13.1 6.3 L17.4 10.6 L10.6 17.4 L6.3 13.1 Z',
    ],
    strokes: [],
    hasCopy: false,
  },
  cross: { hot: [12, 12], fills: [], strokes: ['M12 3.5 V20.5 M3.5 12 H20.5'], hasCopy: false },
  ibeam: {
    hot: [12, 12],
    fills: [],
    strokes: [
      'M8.5 4.5 H10.5 Q12 4.5 12 6 Q12 4.5 13.5 4.5 H15.5 M12 6 V18 M8.5 19.5 H10.5 Q12 19.5 12 18 Q12 19.5 13.5 19.5 H15.5',
    ],
    hasCopy: false,
  },
  resize: {
    hot: [12, 12],
    fills: ['M2.5 12 L7 7.5 V10.4 H17 V7.5 L21.5 12 L17 16.5 V13.6 H7 V16.5 Z'],
    strokes: [],
    hasCopy: false,
  },
} as const

export const NO_PROGRESS: SwarmProgress = {
  phase: 'idle',
  done: 0,
  total: 0,
  crew: 0,
  busy: [],
  needsScroll: false,
  seconds: 0,
}

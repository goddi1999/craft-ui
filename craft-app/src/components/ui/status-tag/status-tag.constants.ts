import type { StatusTagLook, StatusTagTone } from './status-tag.types'

const CHECK = { strokes: [{ d: 'M7.9 12.4l2.7 2.7 5.4-5.8' }] }
const RETRY = {
  strokes: [
    { d: 'M12.2 7.9a4.4 4.4 0 1 0 4.2 3.2' },
    { d: 'M11.9 5.9l2.9 2-2.9 2.2z', width: 1, solid: true },
  ],
  turn: -200,
}

/** Every step of a post, in the order it can go through them. */
export const STATUSES = {
  draft: {
    label: 'Draft',
    tone: 'grey',
    fill: 'ring',
    edge: 'dashed',
    glyph: { strokes: [{ d: 'M9.7 14.3l4.6-4.6', width: 3 }] },
  },
  'in-approval': {
    label: 'In approval',
    tone: 'yellow',
    fill: 'ring',
    glyph: { strokes: [{ d: 'M8 12h7.6' }, { d: 'M13 9.4l2.7 2.6-2.7 2.6' }] },
  },
  'changes-requested': {
    label: 'Changes requested',
    tone: 'pink',
    fill: 'ring',
    glyph: {
      strokes: [
        { d: 'M15 15.4h-1.8M8.4 10.6h5.2a2.4 2.4 0 0 1 0 4.8h-1.8' },
        { d: 'M10.6 8.2l-2.6 2.4 2.6 2.4' },
      ],
    },
  },
  approved: { label: 'Approved', tone: 'blue', fill: 'full', glyph: CHECK },
  queued: {
    label: 'Queued',
    tone: 'indigo',
    fill: 'ring',
    glyph: {
      strokes: [
        { d: 'M8.3 12h.01', width: 2.5 },
        { d: 'M12 12h.01', width: 2.5 },
        { d: 'M15.7 12h.01', width: 2.5 },
      ],
    },
  },
  scheduled: {
    label: 'Scheduled',
    tone: 'violet',
    fill: 'ring',
    glyph: { strokes: [{ d: 'M12 7.8V12.2l2.9 1.9' }], turn: -360 },
  },
  posting: {
    label: 'Posting',
    tone: 'blue',
    fill: 'ring',
    edge: 'beam',
    busy: true,
    glyph: { strokes: [{ d: 'M12 15.8V9' }, { d: 'M9.4 11l2.6-2.7 2.6 2.7' }] },
  },
  posted: { label: 'Posted', tone: 'green', fill: 'full', glyph: CHECK },
  'partly-posted': { label: 'Partly posted', tone: 'orange', fill: 'half' },
  failed: {
    label: 'Failed',
    tone: 'red',
    fill: 'full',
    glyph: { strokes: [{ d: 'M9.2 9.2l5.6 5.6' }, { d: 'M14.8 9.2l-5.6 5.6' }] },
  },
  'retry-scheduled': { label: 'Retry scheduled', tone: 'violet', fill: 'ring', glyph: RETRY },
  'retry-failed': { label: 'Retry failed', tone: 'red', fill: 'full', glyph: RETRY },
  retried: { label: 'Retried', tone: 'green', fill: 'full', glyph: RETRY },
  paused: {
    label: 'Paused',
    tone: 'cyan',
    fill: 'ring',
    glyph: {
      strokes: [
        { d: 'M10.1 9.2v5.6', width: 2.2 },
        { d: 'M13.9 9.2v5.6', width: 2.2 },
      ],
    },
  },
  skipped: {
    label: 'Skipped',
    tone: 'brown',
    fill: 'full',
    glyph: {
      strokes: [{ d: 'M9 9.2v5.6l4-2.8z', width: 1.4, solid: true }, { d: 'M15.3 9.1v5.8' }],
    },
  },
  ignored: {
    label: 'Ignored',
    tone: 'grey',
    fill: 'full',
    edge: 'solid',
    glyph: { strokes: [{ d: 'M8.9 12h6.2' }] },
  },
} as const satisfies Record<string, StatusTagLook>

/**
 * Ground, text and badge of each tone, light and dark. Text keeps 4.5:1 on its ground
 * and the badge 3:1; the marks inside a filled badge are large shapes on it.
 */
export const TONES: Record<StatusTagTone, string> = {
  green:
    '[--ground:#e6f4ed] [--ink:#067647] [--mark:#23875a] dark:[--ground:#0b251b] dark:[--ink:#3fd58c] dark:[--mark:#2fa56b]',
  orange:
    '[--ground:#feecd2] [--ink:#b04100] [--mark:#d9570a] dark:[--ground:#331d0b] dark:[--ink:#fb9142] dark:[--mark:#f9680f]',
  red: '[--ground:#fbe9e8] [--ink:#c01f2e] [--mark:#dc3a41] dark:[--ground:#330d11] dark:[--ink:#ff7b7f] dark:[--mark:#e5484d]',
  violet:
    '[--ground:#f2edfd] [--ink:#6321cf] [--mark:#6b50cc] dark:[--ground:#291d47] dark:[--ink:#b79cff] dark:[--mark:#8468e6]',
  cyan: '[--ground:#e2f8fa] [--ink:#0a6c83] [--mark:#0a8aa6] dark:[--ground:#052c34] dark:[--ink:#43cbe4] dark:[--mark:#0ea5c4]',
  brown:
    '[--ground:#f3f1ed] [--ink:#87503a] [--mark:#9a6c44] dark:[--ground:#2d2018] dark:[--ink:#dcb390] dark:[--mark:#ad7f58]',
  grey: '[--ground:transparent] [--ink:#5c5c5c] [--mark:#6e6e6e] dark:[--ground:#1b1b1b] dark:[--ink:#b4b4b4] dark:[--mark:#858585]',
  yellow:
    '[--ground:#fdf2cf] [--ink:#8c5600] [--mark:#a87300] dark:[--ground:#2c1f05] dark:[--ink:#ffc72e] dark:[--mark:#dc9c06]',
  pink: '[--ground:#fde8ef] [--ink:#c0155f] [--mark:#dd3079] dark:[--ground:#3a142d] dark:[--ink:#ff80bb] dark:[--mark:#e93d82]',
  blue: '[--ground:#e2f2fe] [--ink:#0a62b0] [--mark:#0a7fe0] dark:[--ground:#0a2744] dark:[--ink:#5aabf2] dark:[--mark:#1493ff]',
  indigo:
    '[--ground:#ededfd] [--ink:#4f49c4] [--mark:#5a55d2] dark:[--ground:#1d2045] dark:[--ink:#a5a7ff] dark:[--mark:#7a78ee]',
}

export const SIZES = {
  sm: { pill: 'h-7 gap-1.5 pr-3 pl-1.5 text-sm', badge: 'size-4.5' },
  md: { pill: 'h-10 gap-2 pr-4 pl-2 text-lg', badge: 'size-6.5' },
  lg: { pill: 'h-14 gap-3 pr-5.5 pl-3.5 text-[1.75rem]', badge: 'size-9' },
} as const

const LOBES = 8

/** A round badge with soft lobes, on the 24 px grid. */
function toScallop(points = 160) {
  const at = Array.from({ length: points }, (_, index) => {
    const turn = (index / points) * Math.PI * 2
    // round outside, with a soft notch between two lobes
    const reach = 9.3 + 1.35 * Math.hypot(Math.cos((turn * LOBES) / 2), 0.2)
    return `${(12 + Math.sin(turn) * reach).toFixed(2)} ${(12 - Math.cos(turn) * reach).toFixed(2)}`
  })
  return `M${at.join('L')}Z`
}

export const SCALLOP = toScallop()

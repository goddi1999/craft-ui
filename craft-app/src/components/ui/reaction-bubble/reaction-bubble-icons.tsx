// filled glyphs drawn for this component; a same-colour round-joined stroke softens their corners
const shared = {
  viewBox: '0 0 24 24',
  fill: 'currentColor',
  stroke: 'currentColor',
  strokeWidth: 1.6,
  strokeLinejoin: 'round',
  'aria-hidden': true,
} as const

export function FlameGlyph() {
  return (
    <svg {...shared}>
      <path d="M11 2c.8 3.2-1.6 5.3-3.4 7.4C6.1 11.1 5 13 5 15.5a7 7 0 0 0 14 0c0-3.3-1.2-5.7-2.6-7.8-.5 1.8-1.3 3-2.6 3.8C14.4 7.6 13.4 4.6 11 2Z" />
    </svg>
  )
}

export function CrownGlyph() {
  return (
    <svg {...shared}>
      <path d="M3.2 7.8 7.6 11.4 12 4.6l4.4 6.8 4.4-3.6-1.5 9.6a2 2 0 0 1-2 1.7H6.7a2 2 0 0 1-2-1.7Z" />
    </svg>
  )
}

export function ToastGlyph() {
  return (
    <svg {...shared}>
      <path d="M4.8 9.2A4.2 4.2 0 0 1 9 5h6a4.2 4.2 0 0 1 4.2 4.2 2.6 2.6 0 0 1-1.5 2.4V18a2 2 0 0 1-2 2H8.3a2 2 0 0 1-2-2v-6.4a2.6 2.6 0 0 1-1.5-2.4Z" />
    </svg>
  )
}

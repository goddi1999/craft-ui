/*
 * The ANSI keyboard, in key units: one unit is one letter key and its gap. Every row is 14.5 wide.
 */

/** Millimetres from key to key, across and down, the gap between two keys, and the well's rim. */
export const PITCH = { x: 19, z: 18.3 } as const
export const KEY_GAP = 2.6
export const WELL_RIM = 1.2
export const UNITS = 14.5
export const ROWS = 6
export const WELL = {
  width: UNITS * PITCH.x + WELL_RIM * 2,
  depth: ROWS * PITCH.z + WELL_RIM * 2,
} as const

export type Key = {
  /** Left edge and width in units, row from the back, and for half-height keys which half. */
  x: number
  width: number
  row: number
  half?: 'upper' | 'lower'
  /** What is printed on it: one line, or the shifted sign over the plain one. */
  label: string
  upper?: string
  /** Small words sit in a lower corner, as on the real keys. */
  corner?: 'left' | 'right' | 'center'
}

type Cell = string | [label: string, width: number, corner?: Key['corner']]

const pairs = (keys: string) => keys.split(' ')

const ROW_CELLS: Cell[][] = [
  [
    ['esc', 1.5, 'left'],
    ...Array.from({ length: 12 }, (_, i): Cell => [`F${i + 1}`, 1, 'center']),
    ['', 1],
  ],
  [...pairs('~` !1 @2 #3 $4 %5 ^6 &7 *8 (9 )0 _- +='), ['delete', 1.5, 'right']],
  [['tab', 1.5, 'left'], ...pairs('Q W E R T Y U I O P {[ }] |\\')],
  [['caps lock', 1.75, 'left'], ...pairs('A S D F G H J K L :; "\''), ['return', 1.75, 'right']],
  [['shift', 2.25, 'left'], ...pairs('Z X C V B N M <, >. ?/'), ['shift', 2.25, 'right']],
  [
    ['fn', 1, 'left'],
    ['control', 1, 'center'],
    ['option', 1, 'center'],
    ['command', 1.25, 'center'],
    ['', 5],
    ['command', 1.25, 'center'],
    ['option', 1, 'center'],
  ],
]

const toKey = (cell: Cell, x: number, row: number): Key => {
  if (typeof cell !== 'string') return { x, row, label: cell[0], width: cell[1], corner: cell[2] }
  // two signs on one key: the shifted one is printed above
  return cell.length === 2
    ? { x, row, width: 1, upper: cell[0], label: cell[1] }
    : { x, row, width: 1, label: cell }
}

export const KEYS: Key[] = [
  ...ROW_CELLS.flatMap((cells, row) => {
    let x = 0
    return cells.map((cell) => {
      const key = toKey(cell, x, row)
      x += key.width
      return key
    })
  }),
  // the arrows: left and right are half keys, up and down share one place
  { x: 11.5, width: 1, row: 5, half: 'lower', label: '◀' },
  { x: 12.5, width: 1, row: 5, half: 'upper', label: '▲' },
  { x: 12.5, width: 1, row: 5, half: 'lower', label: '▼' },
  { x: 13.5, width: 1, row: 5, half: 'lower', label: '▶' },
]

/** A key's rectangle inside the well, in millimetres from the well's back left corner. */
export function keyRect(key: Key) {
  const height = PITCH.z - KEY_GAP
  const half = (height - 0.8) / 2
  const top = WELL_RIM + key.row * PITCH.z + KEY_GAP / 2
  return {
    x: WELL_RIM + key.x * PITCH.x + KEY_GAP / 2,
    z: key.half === 'lower' ? top + height - half : top,
    width: key.width * PITCH.x - KEY_GAP,
    depth: key.half ? half : height,
  }
}

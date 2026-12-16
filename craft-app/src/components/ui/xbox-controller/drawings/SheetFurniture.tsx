import { PART_NAMES } from '../geometry/parts-list'
import { PARTS_LIST } from './annotations'
import { Label } from './DrawingArt'
import { FRONT_SCALE, PLACES, SHEET } from './sheet-layout'

const { width: W, height: H, margin: M, border: B } = SHEET
/** The views stand above this line, the parts below it. */
const DIVIDE = 966
const ZONES = { across: 10, down: 8 } as const

const TECHNICAL: readonly (readonly [string, string])[] = [
  ['Connection', 'Wireless, Bluetooth, USB'],
  ['Power', '2 × AA'],
  ['Feedback', '4 rumble motors'],
  ['Triggers', 'Analog, with impulse'],
  ['Audio', '3.5 mm jack'],
]

/** Frame with zone marks, title band, axes, data and parts tables, and the title block. */
export function SheetFurniture() {
  return (
    <g data-fade fontSize={11} stroke="var(--bp-text)" fill="none">
      <SheetFrame />
      <Axes />
      <Technical />
      <ScaleBar />
      <PartsTable />
      <TitleBlock />
    </g>
  )
}

function SheetFrame() {
  const inner = { width: W - B * 2, height: H - B * 2 }
  const columns = Array.from(
    { length: ZONES.across },
    (_, i) => B + ((i + 0.5) * inner.width) / ZONES.across,
  )
  const rows = Array.from(
    { length: ZONES.down },
    (_, i) => B + ((i + 0.5) * inner.height) / ZONES.down,
  )
  const ticks = [
    ...columns
      .slice(1)
      .map((_, i) => B + ((i + 1) * inner.width) / ZONES.across)
      .flatMap((x) => [`M${x} ${M}V${B}`, `M${x} ${H - B}V${H - M}`]),
    ...rows
      .slice(1)
      .map((_, i) => B + ((i + 1) * inner.height) / ZONES.down)
      .flatMap((y) => [`M${M} ${y}H${B}`, `M${W - B} ${y}H${W - M}`]),
  ]
  const half = (M + B) / 2
  return (
    <>
      <rect x={M} y={M} width={W - M * 2} height={H - M * 2} strokeWidth={0.8} />
      <rect x={B} y={B} width={inner.width} height={inner.height} strokeWidth={2} />
      <path d={ticks.join('')} strokeWidth={0.8} />
      {columns.flatMap((x, i) =>
        [half, H - half].map((y) => (
          <Label key={`${x}${y}`} x={x} y={y}>
            {i + 1}
          </Label>
        )),
      )}
      {rows.flatMap((y, i) =>
        [half, W - half].map((x) => (
          <Label key={`${x}${y}`} x={x} y={y}>
            {String.fromCharCode(65 + i)}
          </Label>
        )),
      )}
      <path d={`M${B} ${B + 40}H${W - B}M${B} ${DIVIDE}H${W - B}`} strokeWidth={1.2} />
      <g fontSize={15} letterSpacing={0.6}>
        <Label x={B + 18} y={B + 20} anchor="start">
          TECHNICAL BLUEPRINT // XBOX ONE CONTROLLER
        </Label>
        <Label x={W - B - 18} y={B + 20} anchor="end">
          DWG. NO. XB-001
        </Label>
      </g>
    </>
  )
}

function Axes() {
  const [x, y, size] = [B + 436, B + 60, 104]
  const [cx, cy] = [x + size / 2, y + size / 2]
  const lines = Array.from({ length: 9 }, (_, i) => (i * size) / 8)
  return (
    <>
      <path
        d={lines.map((off) => `M${x + off} ${y}v${size}M${x} ${y + off}h${size}`).join('')}
        stroke="var(--bp-mesh)"
        strokeWidth={0.6}
      />
      <path
        d={`M${cx} ${cy}V${y + 10}m-4 9l4-9l4 9M${cx} ${cy}H${x + size - 10}m-9-4l9 4l-9 4M${cx} ${cy}L${x + 20} ${y + size - 20}m3-10l-3 10l10-3`}
        strokeWidth={1.4}
      />
      <Label x={cx + 14} y={y + 16}>
        Y
      </Label>
      <Label x={x + size - 16} y={cy - 14}>
        X
      </Label>
      <Label x={x + 10} y={y + size - 12}>
        Z
      </Label>
    </>
  )
}

function Technical() {
  const [x, y, row] = [1510, 812, 24]
  return (
    <g fontSize={10}>
      <g fontSize={12}>
        <Label x={x} y={y} anchor="start">
          TECHNICAL DATA
        </Label>
      </g>
      {TECHNICAL.map(([name, value], i) => (
        <g key={name}>
          <path d={`M${x} ${y + 14 + i * row}h252`} strokeWidth={0.6} opacity={0.6} />
          <Label x={x} y={y + 27 + i * row} anchor="start">
            {name}
          </Label>
          <Label x={x + 252} y={y + 27 + i * row} anchor="end">
            {value}
          </Label>
        </g>
      ))}
    </g>
  )
}

/** 150 mm at the scale of the front view, in steps of 25. */
function ScaleBar() {
  const front = PLACES[0]
  const [x, y, step] = [front.x - 75 * FRONT_SCALE, DIVIDE - 46, 25 * FRONT_SCALE]
  return (
    <g fontSize={10.5}>
      {Array.from({ length: 6 }, (_, i) => (
        <rect
          key={i}
          x={x + i * step}
          y={y}
          width={step}
          height={8}
          strokeWidth={0.8}
          fill={i % 2 ? 'none' : 'var(--bp-text)'}
        />
      ))}
      {Array.from({ length: 4 }, (_, i) => (
        <Label key={i} x={x + i * step * 2} y={y + 20}>
          {i * 50}
        </Label>
      ))}
      <Label x={x + step * 6 + 16} y={y + 4} anchor="start">
        mm
      </Label>
    </g>
  )
}

const TABLE = { x: 1420, right: W - B, y: DIVIDE, row: 28 } as const

function PartsTable() {
  const { x, right, y, row } = TABLE
  const height = (PARTS_LIST.length + 2) * row
  const columns = [x + 34, x + 212, x + 250]
  return (
    <g fontSize={10.5}>
      <path
        d={[
          `M${x} ${y}V${y + height}`,
          ...Array.from(
            { length: PARTS_LIST.length + 1 },
            (_, i) => `M${x} ${y + (i + 1) * row}H${right}`,
          ),
          ...columns.map((at) => `M${at} ${y + row}V${y + height}`),
        ].join('')}
        strokeWidth={0.8}
      />
      <g fontSize={12}>
        <Label x={(x + right) / 2} y={y + row / 2}>
          EXPLODED VIEW: PARTS
        </Label>
      </g>
      {[
        ['NO', 'PART', 'QTY', 'MATERIAL'],
        ...PARTS_LIST.map(({ id, count, material }, i) => [i + 1, PART_NAMES[id], count, material]),
      ].map(([number, name, count, material], i) => {
        const middle = y + (i + 1.5) * row
        return (
          <g key={number}>
            <Label x={x + 17} y={middle}>
              {number}
            </Label>
            <Label x={columns[0] + 8} y={middle} anchor="start">
              {name}
            </Label>
            <Label x={columns[1] + 19} y={middle}>
              {count}
            </Label>
            <Label x={columns[2] + 8} y={middle} anchor="start">
              {material}
            </Label>
          </g>
        )
      })}
    </g>
  )
}

function TitleBlock() {
  const { x, right } = TABLE
  const y = TABLE.y + (PARTS_LIST.length + 2) * TABLE.row
  const bottom = H - B
  const foot = bottom - 44
  const cells = [
    ['UNIT', 'mm'],
    ['PROJECTION', '3rd angle'],
    ['SHEET', '1 / 1'],
    ['REV', 'A'],
  ]
  const wide = (right - x) / cells.length
  return (
    <>
      <path
        d={`M${x} ${y}V${bottom}M${x} ${y}H${right}M${x} ${foot}H${right}${cells
          .slice(1)
          .map((_, i) => `M${x + (i + 1) * wide} ${foot}V${bottom}`)
          .join('')}`}
        strokeWidth={1.2}
      />
      <g fontSize={9}>
        <Label x={x + 10} y={y + 14} anchor="start">
          DESIGNATION
        </Label>
        {cells.map(([name], i) => (
          <Label key={name} x={x + i * wide + 8} y={foot + 12} anchor="start">
            {name}
          </Label>
        ))}
      </g>
      <g fontSize={17}>
        <Label x={(x + right) / 2} y={(y + foot) / 2 + 5}>
          XBOX ONE CONTROLLER
        </Label>
      </g>
      <g fontSize={12}>
        {cells.map(([name, value], i) => (
          <Label key={name} x={x + (i + 0.5) * wide} y={foot + 30}>
            {value}
          </Label>
        ))}
      </g>
    </>
  )
}

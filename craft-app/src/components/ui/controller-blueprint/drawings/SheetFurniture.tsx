import { PART_NAMES } from '../geometry/parts-list'
import { PARTS_LIST } from './annotations'
import { Label } from './DrawingArt'
import { SHEET } from './sheet-layout'

const { width: W, height: H, margin: M, border: B } = SHEET
const ZONES = { across: 6, down: 10 } as const

const TECHNICAL: readonly (readonly [string, string])[] = [
  ['Connection', 'Bluetooth 5.1, USB-C'],
  ['Battery', 'Li-ion, 1560 mAh'],
  ['Touch pad', 'Capacitive, 2 points'],
  ['Feedback', '2 voice coil actuators'],
  ['Triggers', 'Adaptive, variable load'],
  ['Motion', '3-axis gyro and accel.'],
]

/** Frame with zone marks, title band, axes, data and parts tables, and the title block. */
export function SheetFurniture() {
  return (
    <g data-fade fontSize={11} stroke="var(--bp-text)" fill="none">
      <SheetFrame />
      <Axes />
      <Technical />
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
      <path d={`M${B} ${B + 40}H${W - B}`} strokeWidth={1.2} />
      <g fontSize={15} letterSpacing={0.6}>
        <Label x={B + 18} y={B + 20} anchor="start">
          TECHNICAL DRAWING // WIRELESS CONTROLLER
        </Label>
        <Label x={W - B - 18} y={B + 20} anchor="end">
          DWG. NO. CB-001
        </Label>
      </g>
    </>
  )
}

function Axes() {
  const [x, y, size] = [B + 24, B + 64, 150]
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
        d={`M${cx} ${cy}V${y + 14}m-4 9l4-9l4 9M${cx} ${cy}H${x + size - 14}m-9-4l9 4l-9 4M${cx} ${cy}L${x + 26} ${y + size - 26}m3-10l-3 10l10-3`}
        strokeWidth={1.4}
      />
      <Label x={cx + 14} y={y + 16}>
        Y
      </Label>
      <Label x={x + size - 16} y={cy - 14}>
        X
      </Label>
      <Label x={x + 20} y={y + size - 14}>
        Z
      </Label>
    </>
  )
}

function Technical() {
  const [x, y, row] = [W - B - 226, B + 66, 25]
  return (
    <g fontSize={10}>
      <g fontSize={12}>
        <Label x={x} y={y} anchor="start">
          TECHNICAL DATA
        </Label>
      </g>
      {TECHNICAL.map(([name, value], i) => (
        <g key={name}>
          <path d={`M${x} ${y + 14 + i * row}h202`} strokeWidth={0.6} opacity={0.6} />
          <Label x={x} y={y + 27 + i * row} anchor="start">
            {name}
          </Label>
          <Label x={x + 202} y={y + 27 + i * row} anchor="end">
            {value}
          </Label>
        </g>
      ))}
    </g>
  )
}

const TABLE = { x: 776, right: W - B, y: 1588, row: 24 } as const

function PartsTable() {
  const { x, right, y, row } = TABLE
  const height = (PARTS_LIST.length + 2) * row
  const columns = [x + 34, x + 212, x + 250]
  return (
    <g fontSize={10.5}>
      <path
        d={[
          `M${right} ${y}H${x}V${y + height}`,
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
    ['REV', 'C1'],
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
          WIRELESS CONTROLLER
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

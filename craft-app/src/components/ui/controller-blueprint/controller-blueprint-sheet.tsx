import type { ReactNode, SVGProps } from 'react'

import { SHEET } from './controller-blueprint.constants'

// --- shapes, drawn around (0, 0) and placed with a transform -----------------------------------

/** Right half of the body outline; the left half is its mirror. */
const BODY_HALF =
  'M0,-128 L96,-128 C130,-140 186,-142 206,-122 C232,-94 244,-30 240,40 C236,110 222,170 196,178 C170,186 150,150 132,96 C122,66 104,52 80,52 L0,52'
const BUMPER = 'M108,-140 C132,-157 186,-157 209,-131'
const TOUCHPAD =
  'M-92,-126 L92,-126 Q98,-126 96,-118 L84,-52 Q80,-36 62,-36 L-62,-36 Q-80,-36 -84,-52 L-96,-118 Q-98,-126 -92,-126 Z'
const DPAD_KEY = 'M-11,-38 h22 q4,0 4,4 v14 l-15,13 l-15,-13 v-14 q0,-4 4,-4 Z'
const TRIGGER = 'M-208,-126 C-204,-176 -128,-182 -110,-138'
const SIDE_BODY =
  'M-30,-110 C10,-126 40,-100 44,-60 C48,-10 40,60 30,110 C24,140 -6,150 -22,128 C-36,108 -30,60 -34,10 C-38,-40 -50,-82 -30,-110 Z'

const GLYPHS = {
  triangle: 'M0,-7 L6.5,4.5 L-6.5,4.5 Z',
  circle: 'M6,0 A6,6 0 1 1 -6,0 A6,6 0 1 1 6,0',
  cross: 'M-5,-5 L5,5 M5,-5 L-5,5',
  square: 'M-5.5,-5.5 h11 v11 h-11 Z',
} as const

const FACE = [
  ['triangle', 0, -1],
  ['circle', 1, 0],
  ['cross', 0, 1],
  ['square', -1, 0],
] as const

type DrawProps = SVGProps<SVGPathElement> & { part: string; dim?: boolean; fine?: boolean }

/** One stroke. `pathLength` 1 lets every stroke draw in with the same dash animation. */
function Draw({ part, dim, fine, ...props }: DrawProps) {
  return (
    <path
      pathLength={1}
      data-draw=""
      data-part={part}
      data-dim={dim ? '' : undefined}
      data-fine={fine ? '' : undefined}
      {...props}
    />
  )
}

function Ring({
  part,
  r,
  cx = 0,
  cy = 0,
  ...props
}: Omit<DrawProps, 'd'> & { r: number; cx?: number; cy?: number }) {
  return (
    <Draw
      part={part}
      d={`M${cx + r},${cy} A${r},${r} 0 1 1 ${cx - r},${cy} A${r},${r} 0 1 1 ${cx + r},${cy}`}
      {...props}
    />
  )
}

/** Text that types in at the end of the reveal; `data-text` keeps the full string. */
function Label({
  children,
  dim,
  ...props
}: SVGProps<SVGTextElement> & { children: string; dim?: boolean }) {
  return (
    <text data-type="" data-text={children} data-dim={dim ? '' : undefined} {...props}>
      {children}
    </text>
  )
}

function Mirrored({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <g transform="scale(-1,1)">{children}</g>
    </>
  )
}

function FaceButtons({ part, gap, r }: { part: string; gap: number; r: number }) {
  return (
    <>
      {FACE.map(([glyph, dx, dy]) => (
        <g key={glyph} transform={`translate(${dx * gap},${dy * gap})`}>
          <Ring part={part} r={r} />
          <Draw part={part} fine d={GLYPHS[glyph]} transform={`scale(${r / 15})`} />
        </g>
      ))}
    </>
  )
}

function FrontView() {
  return (
    <g transform="translate(368,300)">
      <Mirrored>
        <Draw part="body" d={BODY_HALF} />
        <Draw part="bumpers" d={BUMPER} />
        <Draw part="details" fine d="M104,-122 l8,26" />
        <Draw part="details" fine d="M118,-116 q7,-2 9,5 q2,7 -5,9 q-7,2 -9,-5 q-2,-7 5,-9 Z" />
      </Mirrored>
      <Draw part="touchpad" d={TOUCHPAD} />
      <g transform="translate(-150,-66)">
        {[0, 90, 180, 270].map((turn) => (
          <g key={turn} transform={`rotate(${turn})`}>
            <Draw part="dpad" d={DPAD_KEY} />
            <Draw part="dpad" fine d="M0,-31 l5,7 h-10 Z" />
          </g>
        ))}
      </g>
      <g transform="translate(150,-66)">
        <FaceButtons part="face" gap={36} r={15} />
      </g>
      {[-78, 78].map((x) => (
        <g key={x} transform={`translate(${x},30)`}>
          <Ring part="sticks" r={34} />
          <Ring part="sticks" r={24} />
          <Ring part="sticks" r={29} fine strokeDasharray="0.004 0.008" />
        </g>
      ))}
      {[-25, -15, -5, 5, 15, 25].map((x) => (
        <Ring key={x} part="details" r={2.4} cx={x} cy={-20} fine />
      ))}
      <Draw part="details" fine d="M-8,12 q8,-10 16,0 q-8,10 -16,0 Z M0,6 v12" />
      <Draw part="details" fine d="M-9,36 h18" />
    </g>
  )
}

function RearView() {
  return (
    <g transform="translate(236,650) scale(0.62)">
      <Mirrored>
        <Draw part="rear" d={BODY_HALF} />
        <Draw part="triggers" d={TRIGGER} />
        <Draw part="triggers" d="M-206,-122 L-110,-134" />
        <Draw part="triggers" fine d="M-190,-140 C-180,-160 -140,-162 -126,-144" />
        <Draw part="rear" fine d="M0,40 C40,32 62,-40 72,-128" />
        <Ring part="rear" r={4} cx={122} cy={-18} fine />
        <Ring part="rear" r={4} cx={150} cy={92} fine />
      </Mirrored>
      <Draw part="rear" fine d="M-8,-20 q8,-10 16,0 q-8,10 -16,0 Z M0,-26 v12" />
      <Draw part="rear" fine d="M-10,8 h20" />
    </g>
  )
}

function SideView() {
  return (
    <g transform="translate(590,664) scale(0.84)">
      <Draw part="side" d={SIDE_BODY} />
      <Draw part="side" d="M-34,-96 C-30,-128 6,-136 20,-116" />
      <Draw part="side" fine d="M-36,-30 h-14 q-6,0 -6,-6 v-8 q0,-6 6,-6 h12" />
      <Draw part="side" fine d="M-56,-46 h-6 v12 h6" />
      <Draw part="side" fine d="M-20,-60 C0,-20 2,60 -12,112" />
    </g>
  )
}

function StickDetail() {
  return (
    <g transform="translate(0,900)">
      <g transform="translate(88,0)">
        <Ring part="stick-detail" r={38} />
        <Ring part="stick-detail" r={27} />
        <Ring part="stick-detail" r={32.5} fine strokeDasharray="0.004 0.008" />
      </g>
      <g transform="translate(200,0)">
        <Draw
          part="stick-detail"
          d="M-34,-14 q0,-8 10,-8 h48 q10,0 10,8 q0,6 -10,6 h-48 q-10,0 -10,-6 Z"
        />
        <Draw part="stick-detail" d="M-12,-8 v18 M12,-8 v18" />
        <Draw part="stick-detail" d="M-30,24 q0,-14 18,-14 h24 q18,0 18,14 Z" />
        <Draw part="dims" dim d="M46,-22 h10 M51,-22 V24 M46,24 h10" />
        <Label dim x={60} y={5}>
          12 mm
        </Label>
      </g>
      <Draw part="dims" dim d="M50,48 v8 M50,52 H126 M126,48 v8" />
      <Label dim x={88} y={68} textAnchor="middle">
        ø 18 mm
      </Label>
    </g>
  )
}

function ButtonDetail() {
  return (
    <g transform="translate(372,896)">
      <FaceButtons part="button-detail" gap={32} r={16} />
      <Draw part="dims" dim d="M-16,58 v8 M-16,62 H16 M16,58 v8" />
      <Label dim x={0} y={78} textAnchor="middle">
        ø 10 mm
      </Label>
    </g>
  )
}

const DATA = [
  ['PRODUCT', 'DualSense Wireless'],
  ['PLATFORM', 'PlayStation 5'],
  ['LINK', 'Bluetooth · USB-C'],
  ['SIZE', '160 × 106 × 61 mm'],
  ['WEIGHT', 'approx. 280 g'],
] as const

function DataTable() {
  const row = 22
  return (
    <g transform="translate(470,814)">
      <Draw
        part="table"
        fine
        d={`M0,0 H238 V${row * 6} H0 Z M0,${row} H238 M78,${row} V${row * 6}`}
      />
      <Draw part="table" dim d={[2, 3, 4, 5].map((i) => `M0,${row * i} H238`).join(' ')} />
      <Label x={10} y={15}>
        TECHNICAL DATA
      </Label>
      {DATA.map(([key, value], i) => (
        <g key={key} transform={`translate(0,${row * (i + 1) + 15})`}>
          <Label dim x={10} y={0}>
            {key}
          </Label>
          <Label x={88} y={0}>
            {value}
          </Label>
        </g>
      ))}
    </g>
  )
}

/** A corner of interlaced diamonds, shown by themes that turn `--bp-pattern` on. */
function Pattern({ x, y }: { x: number; y: number }) {
  const cell = 34
  const cells = [0, 1, 2, 3].flatMap((cx) => [0, 1, 2].map((cy) => [cx, cy] as const))
  return (
    <g data-pattern="" transform={`translate(${x},${y})`} fill="none" strokeWidth={1}>
      {cells.map(([cx, cy]) => (
        <path
          key={`${cx}-${cy}`}
          d={`M${cx * cell + cell / 2},${cy * cell} l${cell / 2},${cell / 2} l${-cell / 2},${cell / 2} l${-cell / 2},${-cell / 2} Z M${cx * cell},${cy * cell} h${cell} v${cell} h${-cell} Z`}
        />
      ))}
    </g>
  )
}

/** The whole technical sheet: front, rear and side views, two close-ups and the data table. */
export function Sheet() {
  return (
    <svg
      viewBox={`0 0 ${SHEET.width} ${SHEET.height}`}
      className="block size-full"
      role="img"
      aria-label="Technical drawing of a wireless game controller: front, rear and side views with dimensions"
    >
      <defs>
        <pattern
          id="controller-blueprint-grid"
          width={23}
          height={23}
          patternUnits="userSpaceOnUse"
        >
          <path d="M23,0 H0 V23" fill="none" stroke="var(--bp-grid)" strokeWidth={1} />
        </pattern>
      </defs>
      <rect width={SHEET.width} height={SHEET.height} fill="url(#controller-blueprint-grid)" />
      <Pattern x={600} y={0} />

      <Label x={36} y={50} style={{ fontSize: 26, letterSpacing: '0.12em' }}>
        DUALSENSE WIRELESS CONTROLLER
      </Label>
      <Draw part="header" fine d="M36,62 H500" />
      <Label dim x={36} y={82} style={{ fontSize: 13, letterSpacing: '0.2em' }}>
        PLAYSTATION 5
      </Label>

      <Label x={36} y={122}>
        FRONT VIEW
      </Label>
      <FrontView />
      <Draw part="dims" dim d="M128,128 v-14 M128,121 H608 M608,128 v-14" />
      <Label dim x={368} y={114} textAnchor="middle">
        160 mm
      </Label>
      <Draw part="dims" dim d="M640,172 h14 M647,172 V478 M640,478 h14" />
      <Label dim x={660} y={329}>
        106 mm
      </Label>

      <Label x={36} y={528}>
        REAR VIEW
      </Label>
      <RearView />
      <Draw part="dims" dim d="M96,546 H60 M118,570 H60 M376,546 H412 M354,570 H412" />
      <Label dim x={36} y={550}>
        R2
      </Label>
      <Label dim x={36} y={574}>
        R1
      </Label>
      <Label dim x={418} y={550}>
        L2
      </Label>
      <Label dim x={418} y={574}>
        L1
      </Label>
      <Draw part="dims" dim d="M87,780 v14 M87,787 H385 M385,780 v14" />
      <Label dim x={236} y={806} textAnchor="middle">
        160 mm
      </Label>

      <Label x={500} y={528}>
        SIDE VIEW (RIGHT)
      </Label>
      <SideView />
      <Draw part="dims" dim d="M540,780 v14 M540,787 H634 M634,780 v14" />
      <Label dim x={587} y={806} textAnchor="middle">
        61 mm
      </Label>

      <Label x={36} y={840}>
        ANALOG STICK
      </Label>
      <StickDetail />
      <Label x={300} y={840}>
        BUTTON LAYOUT
      </Label>
      <ButtonDetail />
      <DataTable />
    </svg>
  )
}

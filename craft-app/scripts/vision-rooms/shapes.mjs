import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'

/*
 * The two rooms as three.js geometry, in metres. The camera stands at the origin and looks along
 * -z; plans are written as [x, distance]. Walls, floor and ceiling exist once, with a place in
 * each room, so one room can bend into the other. Furniture belongs to one room.
 */

export const HEIGHT = { loft: 2.95, lagoon: 3.3 }

const LOFT_PLAN = [
  [-6.4, 7],
  [-3.2, 9.3],
  [-0.1, 9.2],
  [7.4, 2.6],
]
/** A point on the window line, from 0 on the left to 1 on the right. */
const PLAN = {
  loft: (t) => {
    const lengths = LOFT_PLAN.slice(1).map(([x, d], i) =>
      Math.hypot(x - LOFT_PLAN[i][0], d - LOFT_PLAN[i][1]),
    )
    let rest = t * lengths.reduce((sum, length) => sum + length)
    let i = 0
    while (i < lengths.length - 1 && rest > lengths[i]) rest -= lengths[i++]
    const [a, b] = [LOFT_PLAN[i], LOFT_PLAN[i + 1]]
    return [0, 1].map((axis) => a[axis] + ((b[axis] - a[axis]) * rest) / lengths[i])
  },
  lagoon: (t) => {
    const angle = THREE.MathUtils.degToRad(150 - 142 * t)
    return [-3.2 + 12.6 * Math.cos(angle), 1.2 + 12.6 * Math.sin(angle)]
  },
}
const ROOMS = ['loft', 'lagoon']

/** A net of points, `place(room, u, v)` says where each one is in either room. */
function net(columns, rows, place) {
  const grid = new THREE.PlaneGeometry(1, 1, columns, rows)
  const uv = grid.attributes.uv
  const [loft, lagoon] = ROOMS.map((room) => {
    const positions = new Float32Array(uv.count * 3)
    for (let i = 0; i < uv.count; i++) {
      const [x, d, y] = place(room, uv.getX(i), uv.getY(i))
      positions.set([x, y, -d], i * 3)
    }
    return positions
  })
  return { index: grid.index.array, loft, lagoon }
}

const lerp = (a, b, t) => a + (b - a) * t
const level = (height) => (room, u, v) => {
  const [x, d] = PLAN[room](u)
  // rows are closer together where the furniture stands
  const back = v ** 1.15
  return [lerp(x, lerp(-14, 14, u), back), lerp(d, -5, back), height(room)]
}
/** An upright strip along the window line, moved `into` the room. */
const upright =
  (from, to, into, wave = 0, waves = 0) =>
  (room, u, v) => {
    const t = lerp(from[room], to[room], u)
    const [x, d] = PLAN[room](t)
    const [nx, nd] = PLAN[room](Math.min(1, t + 0.004))
    const [px, pd] = PLAN[room](Math.max(0, t - 0.004))
    const long = Math.hypot(nx - px, nd - pd) || 1
    const fold = wave * (Math.sin(u * waves) + 0.4 * Math.sin(u * waves * 2.3 + 1))
    const off = into + fold
    return [x + ((nd - pd) / long) * off, d - ((nx - px) / long) * off, v * HEIGHT[room]]
  }

/** Four sides of a post on the window line, `width` wide in each room. */
const post = (at, width) =>
  net(4, 1, (room, u, v) => {
    const [x, d] = PLAN[room](at[room])
    const corner = Math.round(u * 4) % 4
    const half = width[room] / 2
    const dx = corner === 0 || corner === 3 ? -half : half
    const dd = corner < 2 ? -half : half
    return [x + dx, d + dd, v * HEIGHT[room]]
  })
const both = (value) => ({ loft: value, lagoon: value })

const third = (from, to, part) => {
  const length = (i) =>
    Math.hypot(LOFT_PLAN[i + 1][0] - LOFT_PLAN[i][0], LOFT_PLAN[i + 1][1] - LOFT_PLAN[i][1])
  const all = length(0) + length(1) + length(2)
  const before = [0, length(0), length(0) + length(1), all]
  return lerp(before[from], before[to], part) / all
}
const POSTS = [
  third(0, 1, 0.5),
  third(0, 1, 1),
  third(1, 2, 0.5),
  third(1, 2, 1),
  third(2, 3, 0.33),
  third(2, 3, 0.66),
]

/** What both rooms share. `paint` is a colour in the loft and one in the lagoon. */
export const SHELL = [
  {
    name: 'floor',
    paint: ['#8d7c6a', '#77818c'],
    ...net(
      104,
      68,
      level(() => 0),
    ),
  },
  {
    name: 'ceiling',
    paint: ['#aba298', '#8b8f96'],
    ...net(
      64,
      40,
      level((room) => HEIGHT[room]),
    ),
  },
  {
    // the thick edge of the ceiling over the window
    name: 'lintel',
    paint: ['#aba298', '#6d7681'],
    ...net(96, 2, (room, u, v) => {
      const [x, d] = upright(both(0), both(1), 0.12)(room, u, 0)
      return [x, d, HEIGHT[room] - v * (room === 'loft' ? 0.15 : 0.03)]
    }),
  },
  {
    name: 'sill',
    paint: ['#17181a', '#2a3440'],
    ...net(96, 1, (room, u, v) => {
      const [x, d] = upright(both(0), both(1), 0.02)(room, u, 0)
      return [x, d, v * (room === 'loft' ? 0.07 : 0.03)]
    }),
  },
  {
    name: 'wall',
    paint: ['#6b5a49', '#b9a894'],
    ...net(40, 20, (room, u, v) =>
      room === 'loft'
        ? [lerp(-6.5, -4.5, u), -2, v * HEIGHT.loft]
        : upright(both(0.254), both(0.468), 0.05)(room, u, v),
    ),
  },
  {
    name: 'far-wall',
    paint: ['#6b5a49', '#5a4c42'],
    ...net(20, 12, (room, u, v) =>
      room === 'loft'
        ? [-4.5, lerp(-2, -4, u), v * HEIGHT.loft]
        : upright(both(0), both(0.17), 0.05)(room, u, v),
    ),
  },
  {
    name: 'curtain-left',
    paint: ['#c9c2b8', '#c3bdb3'],
    ...net(
      150,
      10,
      upright({ loft: 0, lagoon: 0.254 }, { loft: 0.012, lagoon: 0.312 }, 0.3, 0.05, 80),
    ),
  },
  {
    name: 'curtain-far',
    paint: ['#c9c2b8', '#9fb0be'],
    ...net(
      60,
      10,
      upright({ loft: 0, lagoon: 0.166 }, { loft: 0.01, lagoon: 0.19 }, 0.3, 0.04, 34),
    ),
  },
  {
    name: 'curtain-right',
    paint: ['#c9c2b8', '#9fb0be'],
    ...net(260, 10, upright({ loft: 0.97, lagoon: 0.845 }, both(1), 0.32, 0.06, 150)),
  },
  ...POSTS.map((at, i) => ({
    name: `post-${i}`,
    paint: ['#17181a', '#2a3440'],
    ...post(
      { loft: at, lagoon: i === 4 ? 0.662 : at },
      { loft: 0.075, lagoon: i === 4 ? 0.07 : 0 },
    ),
  })),
]

/** The blinds of the loft, all the way down. In the lagoon they are rolled up. */
export const BLINDS = {
  name: 'blinds',
  paint: ['#a39b97', '#a39b97'],
  ...net(120, 26, upright(both(0), both(1), 0.09)),
}

// --- furniture -------------------------------------------------------------------------------------

const at = (geometry, [x, d, y], turn = 0) => geometry.rotateY(turn).translate(x, y, -d)
/** A box with round edges whose sides swell, like a cushion. */
function soft(width, height, depth, radius, swell = 0.05) {
  const faces = new RoundedBoxGeometry(width, height, depth, 4, radius)
  faces.deleteAttribute('normal')
  faces.deleteAttribute('uv')
  const geometry = mergeVertices(faces, 1e-4)
  const place = geometry.attributes.position
  const half = [width / 2, height / 2, depth / 2]
  for (let i = 0; i < place.count; i++) {
    const p = [place.getX(i), place.getY(i), place.getZ(i)]
    const s = p.map((value, axis) => 1 - (value / half[axis]) ** 2)
    place.setXYZ(
      i,
      p[0] * (1 + swell * s[1] * s[2]),
      p[1] * (1 + swell * 2 * s[0] * s[2]),
      p[2] * (1 + swell * s[0] * s[1]),
    )
  }
  geometry.computeVertexNormals()
  return geometry
}
/** A plain box with faces cut fine enough to hold a shadow. */
const box = (width, height, depth) =>
  new THREE.BoxGeometry(
    width,
    height,
    depth,
    ...[width, height, depth].map((side) => Math.max(1, Math.min(8, Math.round(side * 4)))),
  )
const rod = (radius, height, radiusTop = radius, sides = 20) =>
  new THREE.CylinderGeometry(radiusTop, radius, height, sides, Math.max(1, Math.round(height * 3)))
const wire = (points, radius) =>
  new THREE.TubeGeometry(
    new THREE.CatmullRomCurve3(
      points.map(([x, d, y]) => new THREE.Vector3(x, y, -d)),
      false,
      'catmullrom',
      0.05,
    ),
    24,
    radius,
    6,
  )
/** An oval on the floor, a little irregular like a hide. */
const oval = (x, d, width, depth) =>
  Array.from({ length: 56 }, (_, i) => {
    const angle = (i / 56) * Math.PI * 2
    const reach = 1 + 0.04 * Math.sin(angle * 3 + 1)
    return [x + (width / 2) * reach * Math.cos(angle), d + (depth / 2) * reach * Math.sin(angle)]
  })
const rug = (outline) => {
  const [xs, ds] = [0, 1].map((axis) => outline.map((point) => point[axis]))
  const [left, right, near, far] = [
    Math.min(...xs),
    Math.max(...xs),
    Math.min(...ds),
    Math.max(...ds),
  ]
  // a grid pulled into the outline, row by row, so the shadows on it are fine
  const grid = new THREE.PlaneGeometry(1, 1, 60, 34)
  for (let i = 0; i < grid.attributes.uv.count; i++) {
    const d = lerp(near + 0.001, far - 0.001, grid.attributes.uv.getY(i))
    const cuts = []
    for (let k = 0; k < outline.length; k++) {
      const [a, b] = [outline[k], outline[(k + 1) % outline.length]]
      if (a[1] > d !== b[1] > d) cuts.push(a[0] + ((d - a[1]) / (b[1] - a[1])) * (b[0] - a[0]))
    }
    const x = lerp(Math.min(...cuts, right), Math.max(...cuts, left), grid.attributes.uv.getX(i))
    grid.attributes.position.setXYZ(i, x, 0.012, -d)
  }
  grid.computeVertexNormals()
  return grid
}

function sofa(x, d, turn, { back = true, width = 1.25 } = {}) {
  const parts = [soft(width, 0.42, 1.2, 0.15).translate(0, 0.27, 0)]
  if (back) parts.push(soft(width * 0.98, 0.52, 0.42, 0.19, 0.08).translate(0, 0.66, -0.4))
  return parts.map((part) => at(part, [x, d, 0], turn))
}

const DARK = '#1b1c1f'
const CREAM = '#b9ae9e'
const OLIVE = '#566433'
const piece = (name, paint, geometries, more) => ({ name, paint, geometries, ...more })

const armchair = [
  [soft(0.8, 0.2, 0.76, 0.08), [0, 0, 0.43]],
  [soft(1.04, 0.4, 0.24, 0.11), [0, 0.38, 0.68]],
  ...[-1, 1].flatMap((side) => [
    [soft(0.22, 0.26, 0.92, 0.1), [side * 0.46, 0, 0.62]],
    [soft(0.22, 0.54, 0.24, 0.09), [side * 0.46, -0.33, 0.27]],
    [soft(0.22, 0.54, 0.24, 0.09), [side * 0.46, 0.33, 0.27]],
  ]),
].map(([geometry, [x, d, y]]) => geometry.translate(x - 3, y, -d - 6.6))

const HEADS = [
  [-0.55, 1.72],
  [0.02, 1.56],
  [-0.2, 1.92],
]

export const FURNITURE = {
  loft: [
    piece('column', '#b8ae9f', [at(rod(0.3, 2.95, 0.3, 48), [-1.5, 8.1, 1.475])], {
      grain: 'stone',
    }),
    piece(
      'loft-rug',
      '#968e83',
      [
        rug([
          [-3.9, 7.9],
          [4.6, 6.4],
          [3.6, 2.6],
          [-2.4, 3.4],
        ]),
      ],
      { grain: 'wool' },
    ),
    piece(
      'sofa',
      CREAM,
      [
        ...sofa(-0.95, 7.2, 0.1, { back: false }),
        ...sofa(0.3, 7.1, 0.1),
        ...sofa(1.55, 6.95, 0.1),
        ...sofa(2.78, 6.6, 0.35),
      ],
      { grain: 'wool' },
    ),
    piece(
      'sofa-near',
      CREAM,
      [
        ...sofa(2.05, 4.15, Math.PI - 0.32, { width: 1.38 }),
        ...sofa(3.38, 4.6, Math.PI - 0.32, { width: 1.38 }),
      ],
      { grain: 'wool' },
    ),
    piece(
      'cushions',
      OLIVE,
      [
        at(soft(0.46, 0.44, 0.16, 0.07, 0.12).rotateX(-0.3), [0.75, 6.98, 0.72], 0.1),
        at(soft(0.44, 0.42, 0.16, 0.07, 0.12).rotateX(-0.3), [2.5, 6.45, 0.72], 0.3),
      ],
      { grain: 'wool' },
    ),
    piece(
      'table',
      '#74502f',
      [
        at(box(2.2, 0.09, 1.35), [-0.75, 5.4, 0.33], 0.12),
        at(box(1.4, 0.28, 0.8), [-0.75, 5.4, 0.15], 0.12),
      ],
      { grain: 'wood' },
    ),
    piece('books', '#d8d3c8', [
      at(box(0.42, 0.04, 0.3), [-1.1, 5.2, 0.395], -0.2),
      at(box(0.36, 0.05, 0.27), [-0.75, 5.75, 0.4], -0.1),
    ]),
    piece('tray', DARK, [at(box(0.5, 0.035, 0.34), [-0.2, 5.6, 0.393], 0.2)]),
    piece('armchair', OLIVE, armchair, { grain: 'wool' }),
    piece('lamp-loft', DARK, [
      at(rod(0.17, 0.03), [0.42, 8, 0.015]),
      ...HEADS.flatMap(([dx, y], k) => [
        wire(
          [
            [0.35 + 0.07 * k, 8, 0.02],
            [0.35 + 0.09 * k, 8, 1.4 + 0.13 * k],
            [0.35 + dx, 7.9, y],
          ],
          0.013,
        ),
        at(rod(0.13, 0.17, 0.03, 32), [0.3 + dx, 7.9, y - 0.05]),
      ]),
    ]),
    piece('console', DARK, [
      ...[0.66, 0.35].map((y) => at(box(1.95, 0.045, 0.34), [-4.15, 7.95, y], 0.62)),
      ...[-0.93, 0.93].map((s) =>
        at(box(0.03, 0.66, 0.3), [-4.15 + s * 0.81, 7.95 + s * 0.54, 0.33], 0.62),
      ),
    ]),
    piece('stool', '#96632f', [at(rod(0.14, 0.56, 0.14, 40), [-2.1, 6.9, 0.28])]),
    piece(
      'spots',
      DARK,
      [
        wire(
          [
            [-1.95, 4.3, 2.91],
            [-1.55, 3.85, 2.91],
            [-1.15, 3.4, 2.91],
          ],
          0.018,
        ),
        at(rod(0.045, 0.16), [-1.85, 4.2, 2.8]),
        at(rod(0.045, 0.16), [-1.3, 3.55, 2.8]),
      ],
      { hangs: true },
    ),
  ],
  lagoon: [
    piece('lagoon-rug', '#6f7175', [rug(oval(1, 9.5, 8.4, 3.6))], { grain: 'wool' }),
    piece(
      'bed',
      '#7d8087',
      [
        at(soft(3.4, 0.36, 2, 0.1, 0.02), [1, 9.6, 0.2], 0.07),
        at(soft(3.3, 0.24, 2.02, 0.11, 0.03), [1.02, 9.6, 0.46], 0.07),
        at(soft(1.9, 0.1, 2.08, 0.05, 0.05), [1.5, 9.57, 0.59], 0.07),
        ...[-0.5, 0.5].map((side) =>
          at(soft(0.6, 0.24, 0.86, 0.11, 0.1), [-0.22, 9.7 + side, 0.66], 0.07),
        ),
      ],
      { grain: 'wool' },
    ),
    piece('globe', '#ffe0b2', [at(new THREE.SphereGeometry(0.21, 32, 20), [-2.35, 10.1, 1.36])], {
      glows: 5,
    }),
    piece('globe-stand', DARK, [
      at(rod(0.012, 1.2, 0.012, 8), [-2.35, 10.1, 0.6]),
      at(rod(0.14, 0.02, 0.14, 32), [-2.35, 10.1, 0.01]),
    ]),
    piece('side-table', DARK, [
      at(rod(0.27, 0.045, 0.27, 40), [5.3, 8.8, 0.62]),
      ...[0, 1, 2, 3].map((k) => {
        const angle = k * 1.57 + 0.6
        return at(rod(0.016, 0.6, 0.016, 8), [
          5.3 + 0.21 * Math.cos(angle),
          8.8 + 0.21 * Math.sin(angle),
          0.3,
        ])
      }),
    ]),
    piece('pouf', '#2b2d33', [at(soft(0.72, 0.62, 0.72, 0.14), [-7.2, 9.4, 0.32])], {
      grain: 'wool',
    }),
  ],
}

/** What only the light sees: the sides and the back of the room. */
export function hiddenWalls(room) {
  const [left, right] = [PLAN[room](0), PLAN[room](1)]
  const corners = [left, [-14, -5], [14, -5], right]
  return corners.slice(1).map((to, i) => {
    const from = corners[i]
    const wall = new THREE.PlaneGeometry(1, 1)
    wall.attributes.position.array.set(
      [
        [from, HEIGHT[room]],
        [to, HEIGHT[room]],
        [from, 0],
        [to, 0],
      ].flatMap(([[x, d], y]) => [x, y, -d]),
    )
    return wall
  })
}

const WARM = [1, 0.79, 0.57]
const lamp = (x, d, y, power, more) => ({ at: [x, y, -d], power, color: WARM, size: 0.06, ...more })

/** The light in each room. `sky(up)` is what comes through the window from that height. */
export const LIGHT = {
  day: {
    room: 'loft',
    sky: (up) => (up > 0 ? [2.5 - up * 0.6, 2.7 - up * 0.4, 2.85] : [1.5, 1.6, 1.65]),
    sun: { towards: [0.72, 0.52, -0.62], color: [5.2, 4.7, 4.1] },
    lamps: [],
  },
  evening: {
    room: 'loft',
    blinds: true,
    sky: () => [0.1, 0.12, 0.18],
    lamps: [
      // a line of light behind the lintel
      ...Array.from({ length: 22 }, (_, i) => {
        const [x, d] = upright(both(0), both(1), 0.26)('loft', (i + 0.5) / 22, 0)
        return lamp(x, d, 2.84, 0.5, { size: 0.1 })
      }),
      ...[
        [-0.8, 5.4, 9],
        [1.8, 6.6, 8],
        [2.6, 4.4, 8],
        [-3, 6.6, 6],
        [-1.8, 3.6, 5],
        [0.6, 7.6, 5],
      ].map(([x, d, power]) => lamp(x, d, 2.86, power * 1.9, { cone: 0.62 })),
      ...HEADS.map(([dx, y]) => lamp(0.3 + dx, 7.9, y - 0.18, 0.7, { cone: 0.2 })),
    ],
  },
  lagoon: {
    room: 'lagoon',
    sky: (up) => (up > 0 ? [0.34, 0.54, 0.78] : [0.17, 0.29, 0.44]),
    lamps: [
      lamp(-2.35, 10.1, 1.36, 13, { size: 0.21, glows: true }),
      lamp(-8.6, 8.9, 0.5, 1.3, { color: [1, 0.42, 0.13], size: 0.2 }),
    ],
  },
}

import * as THREE from 'three'

import { CUTS, FOCUS, PICTURE } from '../pixel-dive.rig'
import { COLOUR, type Moment, NOISE, SIZE, toScene } from './shared'

const DUST = 0
const BEAD = 1
const GLASS = 2
const STAR = 3

type Bead = {
  from: readonly [number, number]
  to: readonly [number, number]
  radius: number
  kind: number
  seed: number
  /** Like the depth of a cut: beads float in front of everything. */
  depth: number
}

/** Always the same numbers, so the sequence is the same every time. */
function createRandom(seed: number) {
  let state = seed
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0
    return state / 2 ** 32
  }
}

/** Specks round the cluster, and the beads the dive ends in. Places are pixels of the picture. */
function scatter(): Bead[] {
  const random = createRandom(11)
  const between = (low: number, high: number) => low + (high - low) * random()
  const beads: Bead[] = []

  for (let i = 0; i < 260; i += 1) {
    const turn = random() * Math.PI * 2
    const away = 250 + 480 * random() ** 1.6
    const at = [1000 + Math.cos(turn) * away, 650 + Math.sin(turn) * away * 0.72] as const
    beads.push({
      from: at,
      to: [1000 + (at[0] - 1000) * 1.9, 650 + (at[1] - 650) * 1.9],
      radius: between(1.6, 6) * (random() < 0.08 ? 2.2 : 1),
      kind: DUST,
      seed: random(),
      depth: 0,
    })
  }

  // they come in bunches: a large one with small ones that touch it
  for (let bunch = 0; bunch < 13; bunch += 1) {
    const end = [FOCUS[0] + between(-115, 105), FOCUS[1] + between(-85, 85)] as const
    const start = [end[0] + between(-34, 4), end[1] + between(28, 74)] as const
    const large = between(2.6, 6.4)
    const depth = between(0.1, 0.2)
    const count = 2 + Math.floor(random() * 5)
    for (let i = 0; i < count; i += 1) {
      const radius = i === 0 ? large : large * between(0.25, 0.7)
      const turn = random() * Math.PI * 2
      const apart = i === 0 ? 0 : (large + radius) * between(0.7, 1.15)
      beads.push({
        from: [start[0] + Math.cos(turn) * apart * 0.5, start[1] + Math.sin(turn) * apart * 0.5],
        to: [end[0] + Math.cos(turn) * apart, end[1] + Math.sin(turn) * apart],
        radius,
        kind: BEAD,
        seed: random(),
        depth,
      })
    }
  }
  for (let i = 0; i < 64; i += 1) {
    const end = [FOCUS[0] + between(-170, 170), FOCUS[1] + between(-110, 110)] as const
    beads.push({
      from: [end[0] + between(-24, 6), end[1] + between(16, 60)],
      to: end,
      radius: i % 3 === 0 ? between(1.4, 4.2) : between(0.5, 1.8),
      kind: i % 3 === 0 ? GLASS : BEAD,
      seed: random(),
      depth: between(0.06, 0.18),
    })
  }
  for (const at of [
    [733, 731],
    [848, 612],
    [872, 690],
  ] as const)
    beads.push({ from: at, to: at, radius: 26, kind: STAR, seed: random(), depth: CUTS[7].depth })

  // small ones behind, so that none of them draws over a large one
  return beads.sort((a, b) => (a.kind === STAR ? 1 : 0) - (b.kind === STAR ? 1 : 0) || a.radius - b.radius)
}

/** Everything round: drawn as squares on which the shader paints a ball, so they are sharp at any size. */
export function createBeads(moment: Moment, picture: THREE.Texture) {
  const beads = scatter()
  const geometry = new THREE.InstancedBufferGeometry()
  geometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3),
  )
  geometry.setIndex([0, 1, 2, 0, 2, 3])
  geometry.instanceCount = beads.length
  const way = new Float32Array(beads.length * 4)
  const kind = new Float32Array(beads.length * 4)
  beads.forEach((bead, i) => {
    way.set([...toScene(bead.from), ...toScene(bead.to)], i * 4)
    kind.set([bead.radius / 1000, bead.kind, bead.seed, bead.depth], i * 4)
  })
  geometry.setAttribute('aWay', new THREE.InstancedBufferAttribute(way, 4))
  geometry.setAttribute('aKind', new THREE.InstancedBufferAttribute(kind, 4))

  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthTest: false,
    depthWrite: false,
    premultipliedAlpha: true,
    blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
    uniforms: { ...moment, uPicture: { value: picture } },
    vertexShader: /* glsl */ `
      attribute vec4 aWay;
      attribute vec4 aKind;
      uniform float uTime, uDive, uGather;
      uniform vec2 uFocus;
      varying vec2 vBall;
      varying vec2 vPlace;
      varying vec4 vKind;
      varying float vShown;

      void main() {
        float kind = aKind.y, seed = aKind.z;
        float travel = kind < 0.5 ? 1.0 - uGather : 1.0 - exp(-max(uTime - 4.2, 0.0) * 1.35);
        vec2 place = mix(aWay.xy, aWay.zw, travel);
        float radius = aKind.x;
        if (kind < 0.5) {
          vShown = smoothstep(0.02, 0.35, uGather);
          place += 0.012 * vec2(sin(uTime * 0.9 + seed * 40.0), cos(uTime * 0.7 + seed * 60.0));
        } else if (kind < 2.5) {
          // they well up during the dive and then only float
          float born = smoothstep(4.25 + seed * 0.7, 5.1 + seed * 0.5, uTime);
          radius *= 0.35 + 0.65 * born;
          vShown = min(born * 3.0, 1.0);
          place += 0.0022 * vec2(sin(uTime * 1.3 + seed * 40.0), cos(uTime * 1.1 + seed * 60.0));
        } else {
          vShown = smoothstep(5.3, 5.55, uTime) * (0.55 + 0.45 * sin(uTime * 7.0 + seed * 20.0));
        }
        // nearer than the display: it grows away from the point the camera falls towards
        float nearer = exp(uDive * aKind.w);
        place = uFocus + (place - uFocus) * nearer;
        vBall = position.xy;
        vPlace = place;
        vKind = aKind;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(place + position.xy * radius * nearer, 0.0, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uPicture;
      uniform float uLight, uTime;
      varying vec2 vBall;
      varying vec2 vPlace;
      varying vec4 vKind;
      varying float vShown;
      ${COLOUR}
      ${NOISE}

      void main() {
        float away = length(vBall);
        float soft = fwidth(away);
        float kind = vKind.y, seed = vKind.z;
        vec3 color;
        float alpha;

        if (kind > 2.5) {
          // a star of light: a core and four thin rays, turned a little
          vec2 p = mat2(0.88, 0.47, -0.47, 0.88) * vBall;
          float rays = exp(-abs(p.x) * 60.0) * pow(max(1.0 - abs(p.y), 0.0), 3.0)
            + exp(-abs(p.y) * 60.0) * pow(max(1.0 - abs(p.x), 0.0), 3.0);
          color = vec3(0.8, 0.95, 1.0) * (rays * 0.7 + exp(-away * 22.0) * 1.3) * vShown;
          alpha = 0.0;
        } else {
          alpha = smoothstep(1.0, 1.0 - max(soft * 1.5, 0.02), away) * vShown;
          vec3 normal = vec3(vBall, sqrt(max(1.0 - away * away, 0.0)));
          if (kind > 1.5) {
            // glass: the picture upside down inside, dark at the rim, with a bright crescent
            vec2 through = vPlace - vBall * 0.075 * (0.35 + away * away);
            vec2 uv = through / vec2(${SIZE.width.toFixed(3)}, ${SIZE.height.toFixed(3)}) + 0.5;
            vec3 inside = textureLod(uPicture, uv, 2.0).rgb;
            float rim = smoothstep(0.4, 0.95, away);
            // like chrome: light above, a black horizon that bends with the ball, warm light below
            float level = normal.y + 0.35 * normal.x * normal.x + (noise(vBall * 2.5 + seed * 30.0) - 0.5) * 0.5;
            vec3 chrome = mix(vec3(0.5, 0.42, 0.36), vec3(0.62, 0.7, 0.74), smoothstep(-0.5, 0.5, level));
            chrome *= 0.05 + 0.95 * smoothstep(0.08, 0.5, abs(level - 0.05));
            color = mix(inside * 0.8, chrome, 0.25 + 0.6 * rim) * smoothstep(1.02, 0.86, away);
            color += pow(max(dot(normal, normalize(vec3(-0.45, 0.6, 0.65))), 0.0), 60.0) * 1.4;
          } else {
            // satin: blue where the light is, violet below
            float high = normal.y * 0.5 + 0.5 + (seed - 0.5) * 0.2;
            color = mix(vec3(0.16, 0.03, 0.36), vec3(0.05, 0.12, 0.62), smoothstep(0.1, 0.75, high));
            color = mix(color, vec3(0.08, 0.36, 0.86), smoothstep(0.7, 1.05, high) * 0.8);
            color *= 0.3 + 0.8 * normal.z;
            float shine = pow(max(dot(normal, normalize(vec3(-0.3, 0.72, 0.62))), 0.0), 26.0);
            color += vec3(0.42, 0.55, 0.8) * shine * 0.35;
            color += vec3(0.5, 0.6, 0.95) * step(0.965, hash(floor((vBall + seed * 9.0) * 11.0)))
              * smoothstep(0.06, 0.02, soft) * 0.5;
            if (kind < 0.5) {
              // specks of the cluster take the colours of its objects
              vec3 own = seed < 0.3 ? vec3(0.95, 0.4, 0.02) : seed < 0.55 ? vec3(0.05, 0.5, 0.55)
                : seed < 0.7 ? vec3(0.75, 0.85, 0.9) : vec3(0.1, 0.14, 0.8);
              color = own * (0.15 + 0.75 * max(dot(normal, vec3(-0.3, 0.72, 0.62)), 0.0));
              color *= 0.75 + 0.5 * sin(uTime * 4.0 + seed * 90.0);
            }
          }
        }
        gl_FragColor = vec4(vivid(max(color, 0.0)) * uLight, 1.0);
        #include <colorspace_fragment>
        // a star only adds light; a ball covers what is behind it
        gl_FragColor = kind > 2.5 ? vec4(gl_FragColor.rgb, 0.0) : gl_FragColor * alpha;
      }
    `,
  })

  const mesh = new THREE.Mesh(geometry, material)
  mesh.frustumCulled = false
  mesh.renderOrder = PICTURE.width
  return mesh
}

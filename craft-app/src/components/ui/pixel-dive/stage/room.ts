import * as THREE from 'three'

import { FOCUS } from '../pixel-dive.rig'
import type { Moment } from './shared'
import { SIZE, toScene } from './shared'

const CORNER = 0.03
const MARGIN = 0.03
const FLOOR = { width: 9, depth: 9 }
/** Height of the eye over the floor before the dive. */
const EYE = 0.72
const VIEW = 13

/** The panel's place on the screen, in pixels from the top left. */
export type PanelRect = { left: number; top: number; width: number; height: number }

/** The picture by itself: it covers the screen, and the dive ends in the middle of it. */
export function coverScreen(width: number, height: number, zoom: number): PanelRect {
  const cover = Math.max(width / SIZE.width, height / SIZE.height)
  const [wide, tall] = [SIZE.width * cover, SIZE.height * cover]
  const fall = toScene(FOCUS)
  const [shareX, shareY] = [0.5 + fall.x / SIZE.width, 0.5 - fall.y / SIZE.height]
  /** Where one side starts. It never lets a gap show. */
  const start = (screen: number, side: number, share: number) => {
    const first = (screen - side) / 2 + side * share
    const now = screen / 2 + (first - screen / 2) / zoom
    return Math.min(0, Math.max(screen - side * zoom, now - side * zoom * share))
  }
  return {
    left: start(width, wide, shareX),
    top: start(height, tall, shareY),
    width: wide * zoom,
    height: tall * zoom,
  }
}

/** A display standing on a satin floor in the dark. The floor is lit by `picture` and nothing else. */
export function createRoom(moment: Moment, picture: THREE.Texture) {
  const camera = new THREE.PerspectiveCamera(VIEW, 1, 0.01, 60)
  const half = Math.tan(THREE.MathUtils.degToRad(VIEW / 2))

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(FLOOR.width, FLOOR.depth)
      .rotateX(-Math.PI / 2)
      .translate(0, -0.034, FLOOR.depth / 2),
    new THREE.ShaderMaterial({
      uniforms: { uPicture: { value: picture }, uLight: moment.uLight },
      vertexShader: /* glsl */ `
        varying vec3 vWorld;

        void main() {
          vWorld = position;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform sampler2D uPicture;
        uniform float uLight;
        varying vec3 vWorld;
        const vec2 SIZE = vec2(${SIZE.width.toFixed(3)}, ${SIZE.height.toFixed(3)});

        void main() {
          // where the mirrored line of sight meets the panel
          vec3 way = reflect(normalize(vWorld - cameraPosition), vec3(0.0, 1.0, 0.0));
          float travelled = vWorld.z / max(-way.z, 1e-3);
          vec3 hit = vWorld + way * travelled;
          vec2 uv = vec2(hit.x / SIZE.x + 0.5, hit.y / SIZE.y);

          // the further from the panel, the softer the mirror image
          float spread = clamp(0.03 + travelled * 0.08, 0.03, 0.16);
          float level = clamp(log2(spread * 230.0), 1.0, 5.0);
          vec3 mirror = vec3(0.0);
          float total = 0.0;
          for (int i = 0; i < 16; i++) {
            float turn = float(i) * 2.39996;
            float away = sqrt((float(i) + 0.5) / 16.0);
            vec2 at = uv + vec2(cos(turn), sin(turn) * 1.8) * away * spread;
            vec2 rim = smoothstep(vec2(-0.04), vec2(0.06), at) * smoothstep(vec2(1.04), vec2(0.94), at);
            float weight = 1.0 - 0.6 * away * away;
            mirror += textureLod(uPicture, clamp(at, 0.0, 1.0), level).rgb * rim.x * rim.y * weight;
            total += weight;
          }
          vec3 shed = textureLod(uPicture, vec2(clamp(vWorld.x / SIZE.x + 0.5, 0.1, 0.9), 0.35), 5.0).rgb;
          float side = max(abs(vWorld.x) - SIZE.x * 0.5, 0.0);
          float reach = exp(-vWorld.z * vWorld.z * 3.2 - side * 12.0);
          vec3 color = mirror / total * (0.1 * smoothstep(8.0, 1.5, vWorld.z) + 0.55 * exp(-vWorld.z * 1.2)) + shed * reach * 0.12;
          // the panel's light is in the picture already
          gl_FragColor = vec4(color, 1.0);
          #include <colorspace_fragment>
        }
      `,
    }),
  )

  // laid over the picture: it rounds the corners and draws the hairline round them
  const frame = new THREE.Mesh(
    new THREE.PlaneGeometry(SIZE.width + MARGIN * 2, SIZE.height + MARGIN * 2).translate(
      0,
      SIZE.height / 2,
      0,
    ),
    new THREE.ShaderMaterial({
      transparent: true,
      depthTest: false,
      uniforms: { uLight: moment.uLight },
      vertexShader: /* glsl */ `
        varying vec2 vPlace;

        void main() {
          vPlace = position.xy - vec2(0.0, ${(SIZE.height / 2).toFixed(4)});
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uLight;
        varying vec2 vPlace;
        const vec2 HALF = vec2(${(SIZE.width / 2).toFixed(4)}, ${(SIZE.height / 2).toFixed(4)});

        float box(vec2 half2, float corner) {
          vec2 q = abs(vPlace) - half2 + corner;
          return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - corner;
        }

        void main() {
          float edge = box(HALF, ${CORNER.toFixed(3)});
          float width = fwidth(edge);
          float outside = smoothstep(-width, 0.0, edge);
          float line = box(HALF + 0.018, ${(CORNER + 0.018).toFixed(3)});
          float hair = 1.0 - smoothstep(0.0, max(fwidth(line), 0.0018), abs(line));
          float high = smoothstep(-HALF.y, HALF.y, vPlace.y);
          float body = smoothstep(width, 0.0, line);
          gl_FragColor = vec4(vec3(0.6, 0.64, 0.68) * 0.09 * hair * (0.3 + 0.7 * high) * uLight, max(outside * body, hair));
          #include <colorspace_fragment>
        }
      `,
    }),
  )

  const target = toScene(FOCUS).add(new THREE.Vector2(0, SIZE.height / 2))

  return {
    floor,
    frame,
    camera,
    /** Puts the camera `zoom` times nearer and says where the panel is on the screen. */
    place(width: number, height: number, zoom: number): PanelRect {
      const aspect = width / height
      const share = Math.min(
        Math.max(0.36, Math.min(0.86, 0.58 / aspect)),
        (0.5 * SIZE.width) / SIZE.height / aspect,
      )
      // how much of the screen one unit covers, from the middle to the edge
      const unitX = (share * 2 * zoom) / SIZE.width
      const unitY = unitX * aspect
      const away = 1 / (unitY * half)

      // the point it falls towards slides from its first place into the middle
      const come = 1 - 1 / zoom
      const startX = (target.x * unitX) / zoom
      const startY = ((target.y - SIZE.height * 0.44) * unitY) / zoom
      const screenX = startX * (1 - come)
      const screenY = startY * (1 - come)

      const eye = new THREE.Vector2(target.x * come, THREE.MathUtils.lerp(EYE, target.y, come))
      camera.aspect = aspect
      camera.position.set(eye.x, eye.y, away)
      camera.updateProjectionMatrix()
      // like a shift lens: the picture moves within the frame and its sides stay upright
      camera.projectionMatrix.elements[8] = (target.x - eye.x) * unitX - screenX
      camera.projectionMatrix.elements[9] = (target.y - eye.y) * unitY - screenY
      camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()

      const left = screenX + (-SIZE.width / 2 - target.x) * unitX
      const top = screenY + (SIZE.height - target.y) * unitY
      return {
        left: ((left + 1) / 2) * width,
        top: ((1 - top) / 2) * height,
        width: ((SIZE.width * unitX) / 2) * width,
        height: ((SIZE.height * unitY) / 2) * height,
      }
    },
    dispose() {
      for (const mesh of [floor, frame]) {
        mesh.geometry.dispose()
        mesh.material.dispose()
      }
    },
  }
}

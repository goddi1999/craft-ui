import * as THREE from 'three'

import { PICTURE } from '../butterfly-bloom.rig'

const WIDTH = PICTURE.width / 1000
const HEIGHT = PICTURE.height / 1000
const CORNER = 0.035
/** Room round the display for its edge line. */
const MARGIN = 0.02
const FLOOR = { width: 9, depth: 5 }

/** Colour the display adds on a wide-gamut screen, where the picture's own greens are not the limit. */
const VIVID = /* glsl */ `
  uniform float uVivid;
  vec3 vivid(vec3 color) {
    float light = dot(color, vec3(0.2126, 0.7152, 0.0722));
    float most = max(color.r, max(color.g, color.b));
    float least = min(color.r, min(color.g, color.b));
    float pure = most > 0.0 ? (most - least) / most : 0.0;
    return mix(vec3(light), color, 1.0 + uVivid * pure * pure);
  }
`

/**
 * The display in a dark room: a thin panel hinged on a glossy floor. The panel shows `picture`, and
 * the floor is lit by nothing else.
 */
export function createPanel(picture: THREE.Texture, vivid: number) {
  const shared = {
    uPicture: { value: picture },
    uPower: { value: 1 },
    uRim: { value: 0 },
    uVivid: { value: vivid },
  }

  const face = new THREE.Mesh(
    new THREE.PlaneGeometry(WIDTH + MARGIN * 2, HEIGHT + MARGIN * 2).translate(0, HEIGHT / 2, 0),
    new THREE.ShaderMaterial({
      side: THREE.DoubleSide,
      transparent: true,
      uniforms: { ...shared, uHalf: { value: new THREE.Vector2(WIDTH / 2, HEIGHT / 2) } },
      vertexShader: /* glsl */ `
        uniform vec2 uHalf;
        varying vec2 vPlace;

        void main() {
          vPlace = position.xy - vec2(0.0, uHalf.y);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform sampler2D uPicture;
        uniform vec2 uHalf;
        uniform float uPower, uRim;
        varying vec2 vPlace;
        ${VIVID}

        float box(vec2 half2, float corner) {
          vec2 q = abs(vPlace) - half2 + corner;
          return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - corner;
        }

        void main() {
          float edge = box(uHalf, ${CORNER.toFixed(3)});
          float width = fwidth(edge);
          float inside = smoothstep(width * 0.5, -width * 0.5, edge);
          vec3 color = vivid(texture(uPicture, vPlace / uHalf * 0.5 + 0.5).rgb) * uPower;
          if (!gl_FrontFacing) color = vec3(0.006) + 0.012 * smoothstep(-uHalf.y, uHalf.y, vPlace.y);

          // a hairline of light round the panel
          float line = box(uHalf + 0.011, ${(CORNER + 0.011).toFixed(3)});
          float hair = 1.0 - smoothstep(0.0, max(fwidth(line), 0.0016), abs(line));
          float high = smoothstep(-uHalf.y, uHalf.y, vPlace.y);
          color = mix(color * inside, vec3(0.62, 0.66, 0.68) * uRim * (0.25 + 0.75 * high), hair);
          float body = smoothstep(width, -width, box(uHalf + 0.012, ${(CORNER + 0.012).toFixed(3)}));
          gl_FragColor = vec4(color, max(body, hair));
          #include <colorspace_fragment>
        }
      `,
    }),
  )

  // the front edge has a thickness: closed, it is the only thing to see
  const lip = new THREE.Mesh(
    new THREE.PlaneGeometry(WIDTH + 0.022, 0.0085),
    new THREE.ShaderMaterial({
      uniforms: shared,
      transparent: true,
      vertexShader: /* glsl */ `
        varying vec2 vUv;

        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uRim;
        varying vec2 vUv;

        void main() {
          float ends = smoothstep(0.0, 0.02, vUv.x) * smoothstep(1.0, 0.98, vUv.x);
          float middle = 0.55 + 0.45 * cos((vUv.x - 0.35) * 5.0);
          gl_FragColor = vec4(vec3(0.62, 0.66, 0.68) * uRim * middle * ends, ends);
          #include <colorspace_fragment>
        }
      `,
    }),
  )

  const lid = new THREE.Group()
  lid.add(face)

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(FLOOR.width, FLOOR.depth)
      .rotateX(-Math.PI / 2)
      .translate(0, -0.024, FLOOR.depth / 2 - 0.6),
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        ...shared,
        /** The way up the panel, as a direction in the y-z plane. */
        uRise: { value: new THREE.Vector2(1, 0) },
      },
      vertexShader: /* glsl */ `
        varying vec3 vWorld;

        void main() {
          vWorld = (modelMatrix * vec4(position, 1.0)).xyz;
          gl_Position = projectionMatrix * viewMatrix * vec4(vWorld, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform sampler2D uPicture;
        uniform float uPower;
        uniform vec2 uRise;
        varying vec3 vWorld;
        ${VIVID}
        const vec2 SIZE = vec2(${WIDTH.toFixed(3)}, ${HEIGHT.toFixed(3)});

        void main() {
          // where the mirrored line of sight meets the panel
          vec3 way = reflect(normalize(vWorld - cameraPosition), vec3(0.0, 1.0, 0.0));
          vec3 rise = vec3(0.0, uRise);
          vec3 facing = vec3(0.0, -uRise.y, uRise.x);
          float travelled = dot(-vWorld, facing) / min(dot(way, facing), -1e-3);
          vec3 hit = vWorld + way * travelled;
          vec2 uv = vec2(hit.x / SIZE.x + 0.5, dot(hit, rise) / SIZE.y);

          // a satin floor: the further from the panel, the softer the mirror image
          float spread = clamp(0.012 + travelled * 0.05, 0.012, 0.12);
          float level = clamp(log2(spread * 900.0), 2.0, 6.5);
          vec3 mirror = vec3(0.0);
          float total = 0.0;
          for (int i = 0; i < 12; i++) {
            float turn = float(i) * 2.39996;
            float away = sqrt((float(i) + 0.5) / 12.0);
            vec2 at = uv + vec2(cos(turn), sin(turn) * 1.8) * away * spread;
            vec2 rim = smoothstep(vec2(-0.03), vec2(0.05), at) * smoothstep(vec2(1.03), vec2(0.95), at);
            float weight = 1.0 - 0.6 * away * away;
            mirror += textureLod(uPicture, clamp(at, 0.0, 1.0), level).rgb * rim.x * rim.y * weight;
            total += weight;
          }
          mirror /= total;

          // and the light it sheds on what is near
          vec2 near = vec2(max(abs(vWorld.x) - SIZE.x * 0.5, 0.0), max(vWorld.z, 0.0));
          vec3 shed = textureLod(uPicture, vec2(clamp(vWorld.x / SIZE.x + 0.5, 0.1, 0.9), 0.35), 7.0).rgb;
          float open = smoothstep(0.02, 0.6, uRise.x);
          float reach = exp(-near.y * near.y * 3.2 - near.x * 12.0) * open * step(0.0, vWorld.z + 0.01);

          float glance = 0.16 + 0.5 * exp(-max(vWorld.z, 0.0) * 1.7);
          vec3 color = (mirror * glance * step(0.0, travelled) * step(0.0, vWorld.z) + shed * reach * 0.07) * uPower;
          gl_FragColor = vec4(vivid(color), 1.0);
          #include <colorspace_fragment>
        }
      `,
    }),
  )
  floor.renderOrder = -1

  const object = new THREE.Group()
  object.add(floor, lid, lip)

  return {
    object,
    /** `degrees` between the panel and the floor: 0 is shut, 90 stands. */
    set(degrees: number, power: number, rim: number) {
      const angle = THREE.MathUtils.degToRad(degrees)
      lid.rotation.x = Math.PI / 2 - angle
      const edge = HEIGHT + 0.012
      lip.position.set(0, Math.sin(angle) * edge, Math.cos(angle) * edge)
      // standing up, the edge is the panel's own hairline
      lip.visible = degrees < 80
      floor.material.uniforms.uRise.value.set(Math.sin(angle), Math.cos(angle))
      shared.uPower.value = power
      shared.uRim.value = rim
    },
    dispose() {
      for (const mesh of [face, lip, floor]) {
        mesh.geometry.dispose()
        mesh.material.dispose()
      }
    },
  }
}

/** Height of the eye over the floor: low, so that the shut panel is only a sliver. */
const EYE = 0.62

/** The camera looks straight ahead, far enough back for the open panel and some floor. */
export function placeCamera(camera: THREE.PerspectiveCamera, aspect: number) {
  const half = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))
  const away = Math.max((HEIGHT * 1.36) / 2 / half, (WIDTH * 1.14) / 2 / half / aspect)
  camera.aspect = aspect
  camera.position.set(0, EYE, away)
  camera.updateProjectionMatrix()
  // like a shift lens: the picture moves up in the frame and its sides stay upright
  const middle = HEIGHT * 0.43
  camera.projectionMatrix.elements[9] = (middle - EYE) / (half * away)
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
}

/** Close enough that the standing panel fills the screen, with its round corners just outside. */
export function coverCamera(camera: THREE.PerspectiveCamera, aspect: number) {
  const half = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))
  camera.aspect = aspect
  camera.position.set(0, HEIGHT / 2, (Math.min(HEIGHT, WIDTH / aspect) / 2 - CORNER * 0.4) / half)
  camera.updateProjectionMatrix()
}

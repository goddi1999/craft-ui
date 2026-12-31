import * as THREE from 'three'

import { GLOW_GLSL, LENS_GLSL } from './lens.glsl'

/**
 * The dark front. A photo studio is written into it: one large soft light in front and above, cut
 * off sharply at its lower edge. The bend of the glass turns that into the grey band at the top,
 * and the band wanders over the glass as it turns.
 */
export const createVisorMaterial = () =>
  new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: { clock: { value: 0 } },
    vertexShader: /* glsl */ `
      varying vec3 vNormal;
      varying vec3 vWorld;
      varying vec2 vPlace;
      attribute float border;
      varying float vBorder;
      void main() {
        vBorder = border;
        vPlace = position.xy;
        vNormal = mat3(modelMatrix) * normal;
        vec4 world = modelMatrix * vec4(position, 1.0);
        vWorld = world.xyz;
        gl_Position = projectionMatrix * viewMatrix * world;
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec3 vNormal;
      varying vec3 vWorld;
      varying vec2 vPlace;
      varying float vBorder;
      uniform float clock;
      ${GLOW_GLSL}

      float box(vec3 way, vec2 middle, vec2 size, float soft) {
        vec2 at = vec2(atan(way.x, way.z), asin(clamp(way.y, -1.0, 1.0)));
        vec2 off = abs(at - middle) - size;
        return smoothstep(soft, -soft, max(off.x, off.y));
      }

      void main() {
        vec3 normal = normalize(vNormal);
        vec3 eye = normalize(cameraPosition - vWorld);
        vec3 way = reflect(-eye, normal);
        float up = asin(clamp(way.y, -1.0, 1.0));

        float key = box(way, vec2(0.0, 0.62), vec2(1.25, 0.5), 0.012);
        key *= mix(0.2, 0.36, smoothstep(0.75, 0.12, up));
        float side = box(way, vec2(-2.0, 0.1), vec2(0.35, 0.9), 0.5) * 0.3;
        float floorLight = smoothstep(-0.05, -0.75, up) * 0.012;

        vec3 color = vec3(0.0025) + vec3(1.0, 0.93, 0.9) * (key * 0.62 + side + floorLight);
        color += vec3(0.5, 0.48, 0.47) * pow(1.0 - max(dot(eye, normal), 0.0), 5.0) * 0.5;

        // two cameras behind the glass on each side
        vec2 place = vec2(abs(vPlace.x), vPlace.y);
        float big = length(place - vec2(0.347, 0.215));
        float small = length(place - vec2(0.423, 0.21));
        color *= 1.0 - 0.45 * smoothstep(0.035, 0.012, big) - 0.4 * smoothstep(0.02, 0.006, small);
        float shine = smoothstep(0.009, 0.004, length(place - vec2(0.347, 0.222)))
          + smoothstep(0.005, 0.002, length(place - vec2(0.423, 0.214)));
        color += vec3(0.3, 0.27, 0.26) * shine;

        // a bright line along the border, and its light on the glass beside it
        float line = smoothstep(0.955, 0.985, vBorder);
        float light = pow(smoothstep(0.6, 1.0, vBorder), 2.5) * 0.45;
        color += flowingGlow(vPlace * vec2(0.45, 1.0), clock) * (line + light);

        gl_FragColor = vec4(color, 1.0);
        #include <colorspace_fragment>
      }
    `,
  })

/**
 * A lens cuts a hole into the picture of the glasses, so the page behind the canvas shows through
 * it. Asleep it is pale glass; awake it only adds light.
 */
export const createLensMaterial = () =>
  new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    transparent: true,
    // replaces what is there, alpha too
    blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.ZeroFactor,
    uniforms: { wake: { value: 0 }, clock: { value: 0 } },
    vertexShader: /* glsl */ `
      varying vec2 vPlace;
      varying vec2 vScreen;
      void main() {
        vPlace = uv;
        vec3 side = normalize(vec3(viewMatrix * modelMatrix * vec4(1.0, 0.0, 0.0, 0.0)));
        vScreen = vec2(uv.x * sign(position.x) * sign(side.x), uv.y);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float wake;
      uniform float clock;
      varying vec2 vPlace;
      varying vec2 vScreen;
      ${LENS_GLSL}
      ${GLOW_GLSL}

      void main() {
        float inside = 1.0 - length(vPlace) / lensRadius(vPlace);
        vec3 asleep = mix(vec3(0.17, 0.2, 0.21), vec3(0.42, 0.48, 0.49),
          smoothstep(-0.9, 0.9, vScreen.y - vScreen.x * 0.4));
        asleep *= mix(0.6, 1.0, smoothstep(0.0, 0.25, inside));

        // light opens from the middle like an iris, with a bright front
        float front = wake * 1.5;
        float reach = length(vPlace);
        float open = smoothstep(front, front - 0.3, reach);
        float glow = exp(-pow((reach - front + 0.12) * 5.0, 2.0)) * smoothstep(0.0, 0.1, wake)
          * smoothstep(1.0, 0.6, wake);

        float shade = 1.0 - smoothstep(0.0, 0.07, inside);
        vec3 awake = lensLight(vScreen, inside) * (1.0 - shade);
        vec3 color = mix(asleep, awake, open) + vec3(0.6, 0.85, 0.95) * glow;
        color += flowingGlow(vScreen, clock) * exp(-pow(inside / 0.12, 2.0)) * wake;
        gl_FragColor = vec4(color, mix(1.0, shade, open));
      }
    `,
  })

/**
 * What is left when the glasses touch the face: darkness with a hole for each eye. The holes grow,
 * meet and become one picture. Drawn over the whole canvas; lengths are shares of the picture.
 */
export const createShellMaterial = () =>
  new THREE.ShaderMaterial({
    transparent: true,
    depthTest: false,
    depthWrite: false,
    premultipliedAlpha: true,
    blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
    uniforms: {
      strength: { value: 0 },
      clock: { value: 0 },
      /** Half the width and height of the frame, and how much larger it is drawn. */
      frame: { value: new THREE.Vector3() },
      /** Size of the canvas. */
      size: { value: new THREE.Vector2(1, 1) },
      /** Half the distance between the lenses, how far down they are, and their radius. */
      lens: { value: new THREE.Vector3() },
    },
    vertexShader: /* glsl */ `
      uniform vec2 size;
      varying vec2 vPlace;
      void main() {
        vPlace = position.xy * size * 0.5;
        gl_Position = vec4(position.xy, 0.0, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float strength;
      uniform float clock;
      uniform vec3 frame;
      uniform vec3 lens;
      varying vec2 vPlace;
      ${LENS_GLSL}
      ${GLOW_GLSL}

      /** Distance to the edge of the frame: a rounded box with a notch for the nose. */
      float frameEdge(vec2 at) {
        vec2 size = frame.xy * frame.z;
        // the upper edge dips over the nose
        at.y += 0.13 * size.y * exp(-pow(at.x / (size.x * 0.45), 2.0)) * smoothstep(0.0, size.y, at.y);
        float corner = size.y * 0.96;
        vec2 off = abs(at) - size + corner;
        float box = length(max(off, 0.0)) + min(max(off.x, off.y), 0.0) - corner;
        // nearer to the face the notch sinks out of the view
        float top = -0.02 - (frame.z - 1.0) * 0.12;
        vec2 notch = vec2(size.x * 0.24, max(size.y + top, 1e-3));
        float nose = (1.0 - length((at + vec2(0.0, size.y)) / notch)) * min(notch.x, notch.y);
        return max(box, nose);
      }

      void main() {
        float edge = 1e3;
        vec2 near = vec2(0.0);
        for (int eye = 0; eye < 2; eye++) {
          float side = eye == 0 ? -1.0 : 1.0;
          vec2 at = (vPlace - vec2(side * lens.x, -lens.y)) / lens.z;
          float away = (length(at) / lensRadius(vec2(at.x * side, at.y)) - 1.0) * lens.z;
          if (away < edge) {
            edge = away;
            near = at;
          }
        }
        // the nearer the edge comes to the eye, the softer it is
        float soft = mix(0.0025, 0.06, smoothstep(0.1, 0.6, lens.z));
        float shade = smoothstep(-soft, soft * 0.4, edge);

        // the tube around the lens and the soft inside behind it, barely lit
        float tube = exp(-pow((edge - 0.022) / 0.012, 2.0)) * 0.1;
        float pad = exp(-pow((edge - 0.085) / 0.03, 2.0)) * 0.07 * smoothstep(0.9, -0.9, near.y);
        float brow = exp(-pow((vPlace.y - 0.21 - 0.35 * vPlace.x * vPlace.x) / 0.035, 2.0)) * 0.05
          * smoothstep(0.06, 0.16, abs(vPlace.x)) * smoothstep(0.35, 0.15, lens.z);
        vec3 dark = vec3(0.028, 0.028, 0.033) + vec3(0.95, 0.95, 1.1) * (tube + pad + brow);

        float late = smoothstep(0.5, 0.25, lens.z);
        vec3 light = lensLight(near, -edge / lens.z) * late * (1.0 - shade);
        // padding at the rim, lit from above; out of focus once it is near
        float rim = frameEdge(vPlace + vec2(0.0, lens.y));
        float blur = 0.0015 + 0.012 * (frame.z - 1.0);
        dark += vec3(0.1, 0.1, 0.108) * exp(rim / (0.045 * frame.z))
          * smoothstep(-0.25, 0.2, vPlace.y);
        float solid = smoothstep(blur, -blur, rim) * strength;
        vec4 inner = vec4(dark * shade + light, shade) * solid;

        // round each lens: a bright line and its light on the tube; it opens with the lens
        float width = 0.006 + 0.05 * lens.z;
        float line = exp(-pow(edge / (width * 0.35), 2.0)) + 0.4 * exp(-abs(edge) / width);
        vec3 glow = flowingGlow(near, clock) * line * solid * smoothstep(1.4, 0.35, lens.z);
        // round the frame: it shines past its edge into the room
        float halo = 0.7 * exp(-pow(rim / (blur + 0.004), 2.0)) + 0.35 * exp(-abs(rim) / 0.022);
        glow += flowingGlow(vPlace * vec2(0.45, 1.0), clock) * halo * strength;
        gl_FragColor = inner + vec4(glow, max(glow.r, max(glow.g, glow.b)) * 0.35 * (1.0 - inner.a));
      }
    `,
  })

/** A dark room with three soft lights, for the metal parts. */
export function createStudio(renderer: THREE.WebGLRenderer) {
  const room = new THREE.Scene()
  room.background = new THREE.Color(0x4a484e)
  const light = (power: number, size: [number, number], at: [number, number, number]) => {
    const panel = new THREE.Mesh(
      new THREE.PlaneGeometry(...size),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color().setScalar(power),
        side: THREE.DoubleSide,
      }),
    )
    panel.position.set(...at)
    panel.lookAt(0, 0, 0)
    room.add(panel)
  }
  light(12, [8, 3], [0, 5, 3])
  light(8, [2, 6], [-6, 1, 1])
  light(6, [2, 6], [6, 1, -1])

  const generator = new THREE.PMREMGenerator(renderer)
  const target = generator.fromScene(room, 0.03)
  generator.dispose()
  room.traverse((part) => {
    if (!(part instanceof THREE.Mesh)) return
    part.geometry.dispose()
    part.material.dispose()
  })
  return target
}

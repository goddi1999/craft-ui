import * as THREE from 'three'

import { BODY } from '../butterfly-bloom.rig'
import { toScene } from './part-material'

/**
 * What lies behind the butterfly. The picture is split in two: its soft ground, which lights up,
 * and its lines, which grow out from the body. With every value at 1 it is the picture.
 */
export function createBackdropMaterial() {
  return new THREE.ShaderMaterial({
    depthWrite: false,
    uniforms: {
      uMap: { value: null as THREE.Texture | null },
      /** Where the butterfly was cut out, and so where the picture has no lines of its own. */
      uVeil: { value: null as THREE.Texture | null },
      uBody: { value: toScene(BODY) },
      uGlow: { value: 1 },
      uGround: { value: 0 },
      uField: { value: 0 },
      uWarm: { value: 0 },
      uTime: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec2 vPlace;

      void main() {
        vUv = uv;
        vPlace = position.xy;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap, uVeil;
      uniform vec2 uBody;
      uniform float uGlow, uGround, uField, uWarm, uTime;
      varying vec2 vUv;
      varying vec2 vPlace;

      // the small mip levels are blocky, so four of them are averaged
      vec3 soft(vec2 uv) {
        vec2 step2 = vec2(0.018, 0.027);
        return 0.25 * (textureLod(uMap, uv + step2, 5.0).rgb + textureLod(uMap, uv - step2, 5.0).rgb
          + textureLod(uMap, uv + step2 * vec2(1.0, -1.0), 5.0).rgb
          + textureLod(uMap, uv + step2 * vec2(-1.0, 1.0), 5.0).rgb);
      }

      void main() {
        vec2 out2 = vPlace - uBody;
        float far = length(out2 * vec2(0.85, 1.1));
        float angle = atan(out2.y, out2.x);
        // the front of the growth is uneven: it runs ahead in a few directions
        float front = uField * 1.75 + 0.12 * sin(angle * 3.0 + 1.0) * (1.0 - uField);
        float grown = uField >= 1.0 ? 1.0 : smoothstep(front, front - 0.5, far) * smoothstep(0.0, 0.12, uField);

        // young lines are drawn in towards the body and still sway
        vec2 pull = -out2 * (1.0 - grown) * 0.22;
        pull += 0.02 * (1.0 - uField) * vec2(sin(vPlace.y * 7.0 + uTime * 2.2), cos(vPlace.x * 6.0 - uTime * 1.8));
        vec2 uv = vUv + pull / vec2(2.0, 1.305);
        vec3 ground = soft(vUv);
        vec3 lines = texture(uMap, uv).rgb - soft(uv);

        // pink and amber wait: until then their light is green
        float light = dot(ground, vec3(0.3, 0.6, 0.1));
        vec3 green = light * vec3(0.05, 1.42, 0.5);
        float pink = smoothstep(-0.04, 0.14, ground.r - ground.g * 0.35);
        ground = mix(ground, green, pink * (1.0 - uWarm));
        lines = mix(lines, dot(lines, vec3(0.3, 0.6, 0.1)) * vec3(0.25, 1.5, 0.7), 1.0 - uWarm);

        // lines of its own for the hole the butterfly left
        float bent = far * 1.6 + 0.16 * sin(angle * 2.0 + far * 3.0 - uTime * 0.5) + 0.05 * sin(angle * 5.0 + 2.0);
        float drawn = pow(0.5 + 0.5 * sin(bent * 95.0), 3.0);
        float bundle = smoothstep(0.1, 0.9, sin(angle * 2.0 - 1.1 + far * 2.2) * 0.5 + 0.5);
        float free = max(texture(uVeil, vUv).r, 1.0 - smoothstep(0.35, 0.75, uField));
        lines += vec3(0.05, 0.58, 0.24) * drawn * bundle * free * (1.0 - smoothstep(0.75, 1.0, uField));

        // on a dark ground a line can only be light
        lines = mix(max(lines, 0.0), lines, uGround);

        vec3 night = vec3(0.0008, 0.006, 0.0055);
        vec3 color = mix(night, ground, uGround);
        color += vec3(0.0, 0.105, 0.045) * uGlow * exp(-dot(out2, out2) * 1.6);
        color += lines * grown * mix(0.7, 1.0, uGround);
        gl_FragColor = vec4(max(color, 0.0), 1.0);
      }
    `,
  })
}

import * as THREE from 'three'

import type { Cut } from '../pixel-dive.rig'
import { COLOUR, type Moment, NOISE, SIZE } from './shared'

/**
 * One object of the picture. In the cluster it has volume: a relief lifts it and light falls on it.
 * In the picture it is flat and shows its pixels as they are. In the dive, where those run out, it
 * grows a fine grain of drops that is sharp at any size.
 */
export function createCutMaterial(moment: Moment, relief: THREE.Texture, cut?: Cut) {
  const [left, top, width, height] = cut?.rect ?? [0, 0, SIZE.width * 1000, SIZE.height * 1000]
  return new THREE.ShaderMaterial({
    transparent: Boolean(cut),
    depthTest: false,
    depthWrite: false,
    defines: cut ? {} : { GROUND: 1 },
    uniforms: {
      ...moment,
      uMap: { value: null as THREE.Texture | null },
      uRelief: { value: relief },
      /** Its own share of the cluster: objects leave it one after the other. */
      uOwn: { value: 0 },
      uRect: { value: new THREE.Vector4(left, top, width, height) },
    },
    vertexShader: /* glsl */ `
      uniform sampler2D uRelief;
      uniform vec4 uRect;
      uniform float uOwn;
      varying vec2 vUv;
      varying vec2 vPixel;

      void main() {
        vUv = uv;
        vPixel = uRect.xy + vec2(uv.x, 1.0 - uv.y) * uRect.zw;
        vec3 place = position;
        vec2 at = vec2(vPixel.x / ${(SIZE.width * 1000).toFixed(1)}, 1.0 - vPixel.y / ${(SIZE.height * 1000).toFixed(1)});
        place.z += (texture(uRelief, at).r - 0.5) * 0.3 * uOwn;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(place, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap, uRelief;
      uniform float uOwn, uTime, uDive, uLight, uGather;
      varying vec2 vUv;
      varying vec2 vPixel;
      const vec2 PICTURE = vec2(${(SIZE.width * 1000).toFixed(1)}, ${(SIZE.height * 1000).toFixed(1)});
      ${COLOUR}
      ${NOISE}

      // Catmull-Rom in nine reads: enlarged pixels turn into smooth edges, not into squares
      vec4 enlarged(vec2 uv) {
        vec2 size = vec2(textureSize(uMap, 0));
        vec2 at = uv * size;
        vec2 mid = floor(at - 0.5) + 0.5;
        vec2 f = at - mid;
        vec2 w0 = f * (-0.5 + f * (1.0 - 0.5 * f));
        vec2 w1 = 1.0 + f * f * (-2.5 + 1.5 * f);
        vec2 w2 = f * (0.5 + f * (2.0 - 1.5 * f));
        vec2 w3 = f * f * (-0.5 + 0.5 * f);
        vec2 w12 = w1 + w2;
        vec2 a = (mid - 1.0) / size, b = (mid + w2 / w12) / size, c = (mid + 2.0) / size;
        vec4 sum = textureLod(uMap, a, 0.0) * w0.x * w0.y + textureLod(uMap, vec2(b.x, a.y), 0.0) * w12.x * w0.y
          + textureLod(uMap, vec2(c.x, a.y), 0.0) * w3.x * w0.y + textureLod(uMap, vec2(a.x, b.y), 0.0) * w0.x * w12.y
          + textureLod(uMap, b, 0.0) * w12.x * w12.y + textureLod(uMap, vec2(c.x, b.y), 0.0) * w3.x * w12.y
          + textureLod(uMap, vec2(a.x, c.y), 0.0) * w0.x * w3.y + textureLod(uMap, vec2(b.x, c.y), 0.0) * w12.x * w3.y
          + textureLod(uMap, c, 0.0) * w3.x * w3.y;
        return clamp(sum, 0.0, 1.0);
      }

      // tiny drops on the surface; x and y are the tilt of the drop here, z says whether there is one
      vec3 drops(vec2 pixel, float cell) {
        vec2 at = pixel / cell;
        vec2 home = floor(at);
        vec3 found = vec3(0.0);
        for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
          vec2 id = home + vec2(x, y);
          vec2 way = at - id - 0.15 - 0.7 * hash2(id);
          way *= mix(vec2(0.85, 1.3), vec2(1.25, 0.8), hash(id + 9.0));
          float radius = 0.2 + 0.28 * hash(id + 3.1);
          float here = step(0.35, hash(id + 5.7)) * smoothstep(radius, radius * 0.45, length(way));
          if (here > found.z) found = vec3(way / radius, here);
        }
        return found;
      }

      void main() {
        float grown = fwidth(vPixel.x);
        vec4 texel = grown < 0.7 ? enlarged(vUv) : texture(uMap, vUv);
        vec3 color = texel.rgb;
        float alpha = texel.a;
        float light = dot(color, vec3(0.2126, 0.7152, 0.0722));

        // glitter: what is small and bright comes and goes
        vec3 around = textureLod(uMap, vUv, 3.5).rgb;
        float glint = smoothstep(0.12, 0.5, light - dot(around, vec3(0.2126, 0.7152, 0.0722)));
        float beat = sin(uTime * 5.5 + noise(vPixel / 9.0) * 9.0);
        // close up they are no longer small, so they rest
        color *= 1.0 + 0.55 * glint * beat * smoothstep(0.4, 0.9, grown);

        #ifdef GROUND
          color *= smoothstep(0.4, 0.0, uGather);
          alpha = 1.0;
        #else
          if (uOwn > 0.001) {
            // the picture cuts some objects off; alone, they need a round end there
            vec2 rim = min(vPixel, PICTURE - vPixel);
            float reach = 170.0 * min(uOwn * 1.6, 1.0);
            vec2 near = max(reach - rim, 0.0);
            float end = reach - length(near) + (noise(vPixel / 46.0) - 0.5) * 70.0 * uOwn;
            alpha *= smoothstep(0.0, 5.0, end + (1.0 - smoothstep(0.0, 0.12, uOwn)) * 40.0);

            vec2 at = vec2(vPixel.x, PICTURE.y - vPixel.y) / PICTURE;
            vec2 e = 5.0 / PICTURE;
            vec2 slope = vec2(texture(uRelief, at + vec2(e.x, 0.0)).r - texture(uRelief, at - vec2(e.x, 0.0)).r,
              texture(uRelief, at + vec2(0.0, e.y)).r - texture(uRelief, at - vec2(0.0, e.y)).r);
            float bank = smoothstep(90.0, 0.0, end) * step(1.0, max(near.x, near.y));
            vec3 normal = normalize(vec3(-slope * 9.0, 1.0));
            float lit = 0.5 + 0.95 * max(dot(normal, normalize(vec3(-0.35, 0.75, 0.6))), 0.0);
            lit *= mix(1.0, 0.3, bank);
            float shine = pow(max(dot(normal, normalize(vec3(-0.2, 0.5, 0.95))), 0.0), 40.0);
            color = mix(color, color * lit + shine * 0.1, min(uOwn * 1.5, 1.0));
          }
        #endif

        // the grain appears once a drop is larger than a few pixels of the screen
        float close = smoothstep(0.62, 0.24, grown);
        if (close > 0.0) {
          vec3 drop = drops(vPixel, 3.6);
          vec3 fine = drops(vPixel + 40.0, 1.5);
          float side = dot(drop.xy, vec2(0.45, 0.9)) * drop.z + 0.7 * dot(fine.xy, vec2(0.45, 0.9)) * fine.z;
          float patchy = 0.35 + 0.65 * smoothstep(0.3, 0.7, noise(vPixel / 24.0));
          color *= 1.0 - 0.6 * side * close * patchy;
          // on black each one catches a little coloured light
          float dark = smoothstep(0.06, 0.0, light);
          float hue = noise(vPixel / 30.0 + 7.0);
          vec3 film = mix(vec3(0.5, 0.33, 0.1), vec3(0.08, 0.36, 0.5), smoothstep(0.35, 0.65, hue));
          float spark = smoothstep(0.2, 0.9, -dot(drop.xy, vec2(0.45, 0.9))) * drop.z;
          color += film * spark * dark * close * patchy * (0.35 + 0.65 * hash(floor(vPixel / 3.6)));
        }

        gl_FragColor = vec4(vivid(color) * uLight, alpha);
        #include <colorspace_fragment>
      }
    `,
  })
}

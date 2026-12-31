import * as THREE from 'three'

import { FOCUS, PICTURE } from '../pixel-dive.rig'

/** The picture in scene units: a thousand pixels are one. */
export const SIZE = { width: PICTURE.width / 1000, height: PICTURE.height / 1000 }

/** A pixel of the picture as a place in the scene, whose middle is the middle of the picture. */
export function toScene([x, y]: readonly [number, number]) {
  return new THREE.Vector2((x - PICTURE.width / 2) / 1000, (PICTURE.height / 2 - y) / 1000)
}

/** What every material has to know about the moment. One object, so it is set once. */
export function createMoment(vivid: number) {
  return {
    uTime: { value: 0 },
    /** Logarithm of the zoom. */
    uDive: { value: 0 },
    /** 1 in the cluster, 0 in the picture. */
    uGather: { value: 1 },
    uLight: { value: 1 },
    uVivid: { value: vivid },
    uFocus: { value: toScene(FOCUS) },
  }
}
export type Moment = ReturnType<typeof createMoment>

export const COLOUR = /* glsl */ `
  uniform float uVivid;
  // colour the display adds on a wide-gamut screen, most of it to what is already pure
  vec3 vivid(vec3 color) {
    float light = dot(color, vec3(0.2126, 0.7152, 0.0722));
    float most = max(color.r, max(color.g, color.b));
    float least = min(color.r, min(color.g, color.b));
    float pure = most > 0.0 ? (most - least) / most : 0.0;
    return max(mix(vec3(light), color, 1.0 + uVivid * pure * pure), 0.0);
  }
`

export const NOISE = /* glsl */ `
  float hash(vec2 p) {
    vec3 q = fract(vec3(p.xyx) * 0.1031);
    q += dot(q, q.yzx + 33.33);
    return fract((q.x + q.y) * q.z);
  }
  vec2 hash2(vec2 p) { return vec2(hash(p), hash(p + 71.7)); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.0), f.x), f.y);
  }
`

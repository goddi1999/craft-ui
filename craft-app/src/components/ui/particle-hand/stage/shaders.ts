import { BONE_COUNT } from '../geometry/hand-rig'

/** Every shader writes one number, the amount of light. Colour is added at the very end. */

const SKINNING = /* glsl */ `
  attribute vec4 bones;
  attribute vec4 shares;
  attribute float reach;
  uniform mat4 boneMatrices[${BONE_COUNT}];
  uniform float gather;
  varying float vRim;
  varying float vReach;

  mat4 carry() {
    return boneMatrices[int(bones.x)] * shares.x + boneMatrices[int(bones.y)] * shares.y
      + boneMatrices[int(bones.z)] * shares.z + boneMatrices[int(bones.w)] * shares.w;
  }

  /** Places the skin in view space and measures how far it turns away from the viewer. */
  vec4 placeSkin(mat4 bone, vec3 offset) {
    vec4 view = modelViewMatrix * (bone * vec4(position, 1.0) + vec4(offset, 0.0));
    vec3 facing = normalize(normalMatrix * mat3(bone) * normal);
    // Rounding can push this below zero, which pow() in the fragment shaders turns into NaN.
    vRim = clamp(1.0 - abs(dot(facing, normalize(view.xyz))), 0.001, 1.0);
    vReach = reach;
    return view;
  }
`

/** The arm fades to nothing, so the hand stands alone. */
const FADE = /* glsl */ `
  varying float vRim;
  varying float vReach;
  uniform float strength;
  uniform float gather;
  float armFade() { return smoothstep(0.105, 0.34, vReach); }
  /** Light runs from the wrist to the fingertips as the hand appears. */
  float reveal() { return smoothstep(vReach * 0.75, vReach * 0.75 + 0.25, gather); }
`

export const surfaceVertex = /* glsl */ `
  ${SKINNING}
  void main() {
    gl_Position = projectionMatrix * placeSkin(carry(), vec3(0.0));
  }
`

/** Only the edges of the skin: a clear shell. */
export const rimFragment = /* glsl */ `
  ${FADE}
  void main() {
    float edge = pow(max(vRim, 0.001), 3.2);
    gl_FragColor = vec4(edge * mix(0.12, 0.85, vReach) * armFade() * reveal() * strength);
  }
`

/** A dark hand lit from its edges and fingertips. */
export const solidFragment = /* glsl */ `
  ${FADE}
  void main() {
    float tips = pow(smoothstep(0.42, 1.0, vReach), 1.5);
    float edge = pow(max(vRim, 0.001), 2.4);
    float light = tips * (0.46 + 0.5 * vRim) + edge * mix(0.16, 0.75, vReach);
    gl_FragColor = vec4(light * armFade() * reveal() * strength);
  }
`

export const linesFragment = /* glsl */ `
  ${FADE}
  void main() {
    float light = mix(0.13, 1.0, pow(max(vRim, 0.001), 1.6)) * mix(0.4, 0.8, vReach);
    gl_FragColor = vec4(light * armFade() * reveal() * strength);
  }
`

export const dotsVertex = /* glsl */ `
  attribute vec4 seed;
  uniform float time;
  uniform float loosen;
  uniform float pixelsPerUnit;
  uniform float viewDistance;
  varying float vShine;
  varying float vArrived;
  ${SKINNING}

  void main() {
    // Each dot starts somewhere around the hand and flies in; fingertips arrive last.
    float start = reach * 0.35 + seed.w * 0.25;
    float arrived = clamp((gather - start) / 0.4, 0.0, 1.0);
    arrived = 1.0 - pow(1.0 - arrived, 3.0);
    vec3 away = normalize(seed.xyz - 0.5 + 1e-4);
    float drift = sin(time * (0.6 + seed.x) + seed.y * 6.2832);
    vec3 offset = away * ((1.0 - arrived) * (3.0 + 9.0 * seed.w) + loosen * seed.w * seed.w * 1.6);
    offset += normal * drift * 0.025;

    vec4 view = placeSkin(carry(), offset);
    gl_Position = projectionMatrix * view;
    vArrived = arrived;
    vShine = 0.55 + 0.75 * seed.z * seed.z + 0.2 * drift;
    float size = mix(0.075, 0.12, seed.z) * pixelsPerUnit * viewDistance / -view.z;
    // Dots thinner than a pixel get dimmer instead of smaller.
    gl_PointSize = max(size, 1.5);
    vShine *= min(1.0, pow(size / 1.5, 2.0));
  }
`

export const dotsFragment = /* glsl */ `
  varying float vShine;
  varying float vArrived;
  varying float vRim;
  varying float vReach;
  uniform float strength;
  void main() {
    float dot = smoothstep(0.5, 0.2, length(gl_PointCoord - 0.5));
    float light = mix(0.2, 1.1, pow(max(vRim, 0.001), 1.7)) * mix(0.35, 1.15, vReach);
    float arm = smoothstep(0.105, 0.34, vReach);
    gl_FragColor = vec4(dot * light * arm * vShine * vArrived * strength);
  }
`

/**
 * Sparks as short streaks: both ends follow the same path, one a moment behind.
 * First they widen as a flat ring around the fingertips, then they burst outward.
 */
export const burstVertex = /* glsl */ `
  attribute vec4 seed;
  attribute float tail;
  uniform float age;
  uniform float burstAt;
  varying float vLight;

  vec3 travel(float t) {
    // In the ring the streaks lie along the circle, so they stay visible when it stops growing.
    float angle = seed.x * 6.2832 + tail * 0.06 * (1.0 - step(burstAt, t));
    vec3 ring = vec3(cos(angle), (seed.y - 0.5) * 0.08, sin(angle));
    float spread = 1.0 - pow(1.0 - clamp(t / burstAt, 0.0, 1.0), 2.0);
    float height = seed.y * 2.0 - 1.0;
    vec3 ball = vec3(ring.x * sqrt(1.0 - height * height), height, ring.z * sqrt(1.0 - height * height));
    float flight = 1.0 - exp(-max(t - burstAt, 0.0) * (1.6 + seed.z * 1.2));
    return ring * spread * (3.6 + seed.z * 0.7) + ball * flight * (9.0 + 22.0 * seed.w);
  }

  void main() {
    float lag = tail * mix(0.01, 0.045, step(burstAt, age));
    gl_Position = projectionMatrix * modelViewMatrix * vec4(travel(max(age - lag, 0.0)), 1.0);
    float born = smoothstep(0.0, 0.08, age);
    float gone = 1.0 - smoothstep(burstAt + 0.2, burstAt + 1.1 + seed.z * 0.5, age);
    vLight = born * gone * (1.0 - tail * 0.8 * step(burstAt, age)) * (0.35 + seed.w * 0.6) * mix(2.2, 1.0, step(burstAt, age));
  }
`

export const burstFragment = /* glsl */ `
  varying float vLight;
  void main() { gl_FragColor = vec4(vLight); }
`

export const fullScreenVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`

export const blurFragment = /* glsl */ `
  varying vec2 vUv;
  uniform sampler2D source;
  uniform vec2 stride;
  void main() {
    float sum = texture2D(source, vUv).r * 0.1964;
    sum += (texture2D(source, vUv + stride * 1.41).r + texture2D(source, vUv - stride * 1.41).r) * 0.2969;
    sum += (texture2D(source, vUv + stride * 3.29).r + texture2D(source, vUv - stride * 3.29).r) * 0.0945;
    sum += (texture2D(source, vUv + stride * 5.18).r + texture2D(source, vUv - stride * 5.18).r) * 0.0104;
    gl_FragColor = vec4(sum);
  }
`

/** Adds the halo and turns light into opacity, so the hand sits on any background. */
export const developFragment = /* glsl */ `
  varying vec2 vUv;
  uniform sampler2D sharp;
  uniform sampler2D near;
  uniform sampler2D far;
  uniform float glow;
  void main() {
    float halo = texture2D(near, vUv).r * 0.45 + texture2D(far, vUv).r * 0.5;
    // The halo ends before the canvas does, so its edge never shows.
    vec2 inset = min(vUv, 1.0 - vUv);
    halo *= smoothstep(0.0, 0.12, inset.x) * smoothstep(0.0, 0.12, inset.y);
    float light = 1.0 - exp(-1.5 * (texture2D(sharp, vUv).r + halo * glow));
    // Fine noise hides the steps in the darkest part of the halo.
    float noise = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
    gl_FragColor = vec4(clamp(light + noise / 255.0 * step(0.001, light), 0.0, 1.0));
  }
`

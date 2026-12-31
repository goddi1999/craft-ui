import * as THREE from 'three'

/** The brightest light in the model. The build script saves light as a share of it. */
const BRIGHTEST = 4
const GRAINS = ['none', 'stone', 'wool', 'wood', 'floor'] as const
export type Grain = (typeof GRAINS)[number]

/** What all surfaces of the room follow together. */
export function createRoomState() {
  return {
    /** 0 is the loft, 1 the lagoon. */
    uRoom: { value: 0 },
    /** Lamps of the loft: 0 is day, 1 is evening. */
    uLamps: { value: 0 },
    /** The room upside down, as the floor mirrors it. */
    uMirror: { value: null as THREE.Texture | null },
    uSize: { value: new THREE.Vector2(1, 1) },
    uShine: { value: 0 },
    uBlur: { value: 0 },
  }
}
export type RoomState = ReturnType<typeof createRoomState>

type SurfaceOptions = {
  state: RoomState
  /** Colour in the loft and in the lagoon. */
  paint: readonly [string, string]
  grain: Grain
  /** Lights that are saved in the vertices. */
  lights: { day: boolean; evening: boolean; lagoon: boolean }
  /** Shines by itself, that much brighter than its colour. */
  glows?: number
  /** Cloth with daylight behind it. */
  isCloth?: boolean
}

const flag = (on: boolean) => (on ? 1 : 0)

/** Paint with light that was worked out beforehand. It needs no lamp in the scene. */
export function createSurface({ state, paint, grain, lights, glows, isCloth }: SurfaceOptions) {
  const material = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })
  const own = {
    uPaint: { value: paint.map((color) => new THREE.Color(color)) },
    uGlow: { value: glows ?? 0 },
  }
  material.defines = {
    HAS_DAY: flag(lights.day),
    HAS_EVENING: flag(lights.evening),
    HAS_LAGOON: flag(lights.lagoon),
    IS_CLOTH: flag(isCloth === true),
    GRAIN: GRAINS.indexOf(grain),
  }
  material.customProgramCacheKey = () => JSON.stringify(material.defines)
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, state, own)
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        /* glsl */ `#include <common>
        #if HAS_DAY
          attribute vec3 _day;
        #endif
        #if HAS_EVENING
          attribute vec3 _evening;
        #endif
        #if HAS_LAGOON
          attribute vec3 _lagoon;
        #endif
        uniform float uRoom;
        uniform float uLamps;
        varying vec3 vLight;
        varying vec3 vPlace;
        vec3 toLight(vec3 saved) {
          return pow(saved, vec3(2.2)) * ${BRIGHTEST.toFixed(1)};
        }`,
      )
      .replace(
        '#include <project_vertex>',
        /* glsl */ `#include <project_vertex>
        vPlace = (modelMatrix * vec4(transformed, 1.0)).xyz;
        vec3 loft = vec3(1.0);
        #if HAS_EVENING
          loft = toLight(_evening);
        #endif
        #if HAS_DAY
          loft = mix(toLight(_day), loft, uLamps);
        #elif IS_CLOTH
          loft = mix(vec3(1.75, 1.85, 1.9), loft, uLamps);
        #endif
        vLight = loft;
        #if HAS_LAGOON
          #if HAS_DAY
            vLight = mix(loft, toLight(_lagoon), uRoom);
          #else
            vLight = toLight(_lagoon);
          #endif
        #endif`,
      )
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        /* glsl */ `#include <common>
        uniform vec3 uPaint[2];
        uniform float uGlow;
        uniform float uRoom;
        uniform sampler2D uMirror;
        uniform vec2 uSize;
        uniform float uShine;
        uniform float uBlur;
        varying vec3 vLight;
        varying vec3 vPlace;
        float speck(vec3 p) {
          p = fract(p * 0.3183099 + 0.1);
          p *= 17.0;
          return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
        }
        float cloudy(vec3 x) {
          vec3 i = floor(x);
          vec3 f = fract(x);
          f = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(mix(speck(i), speck(i + vec3(1, 0, 0)), f.x),
                mix(speck(i + vec3(0, 1, 0)), speck(i + vec3(1, 1, 0)), f.x), f.y),
            mix(mix(speck(i + vec3(0, 0, 1)), speck(i + vec3(1, 0, 1)), f.x),
                mix(speck(i + vec3(0, 1, 1)), speck(i + vec3(1, 1, 1)), f.x), f.y), f.z);
        }`,
      )
      .replace(
        '#include <color_fragment>',
        /* glsl */ `#include <color_fragment>
        // what has sunk into the floor is gone, in the room and in its mirror
        if (vPlace.y < -0.004) discard;
        vec3 paint = mix(uPaint[0], uPaint[1], uRoom);
        #if GRAIN == 1 || GRAIN == 4
          float stone = cloudy(vPlace * 1.3) * 0.6 + cloudy(vPlace * 5.0) * 0.3 + cloudy(vPlace * 19.0) * 0.1;
        #endif
        #if GRAIN == 1
          paint *= 0.88 + 0.24 * stone;
        #elif GRAIN == 2
          // threads blur into one colour far away
          float fine = clamp(1.4 - fwidth(vPlace.x) * 160.0, 0.0, 1.0);
          paint *= 0.93 + 0.1 * cloudy(vPlace * 9.0) + 0.16 * (cloudy(vPlace * 95.0) - 0.4) * fine;
        #elif GRAIN == 3
          paint *= 0.8 + 0.4 * cloudy(vPlace * vec3(5.0, 40.0, 46.0));
        #elif GRAIN == 4
          // boards in the loft, polished concrete in the lagoon
          vec2 board = mat2(0.9, 0.436, -0.436, 0.9) * vPlace.xz;
          float row = floor(board.x / 0.19);
          float along = board.y + speck(vec3(row, 1.0, 2.0)) * 7.0;
          float plank = speck(vec3(row, floor(along / 1.9), 3.0));
          float veins = cloudy(vec3(board.x * 34.0, along * 2.2, row));
          float gap = min(fract(board.x / 0.19), 1.0 - fract(board.x / 0.19)) * 0.19;
          float seam = smoothstep(0.0, 0.004 + fwidth(board.x), gap);
          vec3 wood = paint * (0.78 + 0.2 * plank + 0.24 * veins) * mix(0.62, 1.0, seam);
          paint = mix(wood, paint * (0.8 + 0.4 * stone), uRoom);
        #endif
        diffuseColor.rgb = paint * vLight + paint * uGlow;
        #if GRAIN == 4
          vec2 at = gl_FragCoord.xy / uSize;
          at += (vec2(cloudy(vPlace * 21.0), cloudy(vPlace * 23.0 + 9.0)) - 0.5) * 0.006;
          vec3 seen = vec3(0.0);
          // rough floors stretch what they mirror towards the viewer
          for (int i = -3; i <= 3; i++) {
            seen += textureLod(uMirror, at + vec2(0.0, float(i) * 0.009 * uBlur * 0.4), uBlur).rgb;
          }
          vec3 ray = normalize(cameraPosition - vPlace);
          float graze = 0.04 + 0.96 * pow(1.0 - clamp(ray.y, 0.0, 1.0), 5.0);
          diffuseColor.rgb += seen / 7.0 * graze * uShine * (0.85 + 0.3 * cloudy(vPlace * 2.0));
        #endif`,
      )
  }
  return material
}

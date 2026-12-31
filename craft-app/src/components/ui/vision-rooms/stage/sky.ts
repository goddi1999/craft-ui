import * as THREE from 'three'

import type { RoomLook } from '../vision-rooms.constants'

const vertexShader = /* glsl */ `
  varying vec3 vRay;
  uniform mat4 uUnproject;

  void main() {
    // far behind everything, wherever the camera looks
    gl_Position = vec4(position.xy * 2.0, 1.0, 1.0);
    vec4 far = uUnproject * vec4(position.xy * 2.0, 1.0, 1.0);
    vRay = far.xyz / far.w - cameraPosition;
  }
`

const fragmentShader = /* glsl */ `
  varying vec3 vRay;
  uniform vec3 uColors[6];
  uniform float uCover;
  uniform float uScale;
  uniform float uSoft;
  uniform float uSea;
  uniform float uCity;
  uniform float uTime;

  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }
  float layers(vec2 p) {
    float sum = 0.0;
    float size = 0.5;
    for (int i = 0; i < 5; i++) {
      sum += noise(p) * size;
      p = mat2(1.6, 1.2, -1.2, 1.6) * p + 7.1;
      size *= 0.5;
    }
    return sum;
  }
  float cloud(vec2 p) {
    vec2 q = p * vec2(uScale, uScale * 2.2) + vec2(uTime * 0.012, 0.0);
    float bend = layers(q * 0.7 + vec2(0.0, uTime * 0.008));
    float edge = 1.0 - uCover;
    return smoothstep(edge, edge + uSoft, layers(q + bend * 1.1));
  }

  void main() {
    // p.x runs along the horizon, p.y is the height above it
    vec2 p = vRay.xy / max(0.05, -vRay.z);
    vec3 color = mix(uColors[0], uColors[1], smoothstep(0.0, 0.62, p.y));
    float body = cloud(p);
    float shade = clamp(0.55 + (body - cloud(p + vec2(0.05, 0.07))) * 1.3 + p.y * 0.4, 0.0, 1.0);
    color = mix(color, mix(uColors[3], uColors[2], shade), body);
    // haze lies on the horizon
    color = mix(color, uColors[0], 0.6 * exp(-abs(p.y) * 11.0));

    if (p.y < 0.0) {
      float down = -p.y;
      float wave = noise(vec2(p.x * 16.0 / (down * 6.0 + 0.2), 9.0 / (down + 0.03) + uTime * 0.25));
      vec3 water = mix(uColors[0], uColors[4], smoothstep(0.0, 0.09, down));
      water += (wave - 0.5) * 0.05 * smoothstep(0.0, 0.04, down);
      color = mix(color, water, uSea);
    }

    // roofs, smaller and paler towards the horizon
    float below = 0.012 - p.y;
    if (uCity > 0.0 && below > 0.0) {
      vec3 town = uColors[0];
      for (int i = 0; i < 6; i++) {
        float near = float(i) / 5.0;
        float wide = mix(0.007, 0.045, near * near);
        float id = floor(p.x / wide);
        float top = mix(0.004, 0.2, near * near) - hash(vec2(id, near * 9.0)) * mix(0.014, 0.06, near);
        vec2 pane = floor(vec2(p.x / wide * 5.0, below / wide * 6.0));
        vec3 wall = mix(uColors[0], uColors[5], 0.2 + 0.6 * near) * (0.82 + 0.34 * hash(vec2(id, 3.0)));
        wall *= 0.92 + 0.16 * hash(pane);
        town = mix(town, wall, smoothstep(top, top + 0.002, below));
      }
      color = mix(color, town, uCity * smoothstep(0.0, 0.02, below));
    }
    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
  }
`

/** Clouds, and under them the sea or a city. It fills the whole picture behind the room. */
export function createSky() {
  const material = new THREE.ShaderMaterial({
    vertexShader,
    fragmentShader,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: {
      uUnproject: { value: new THREE.Matrix4() },
      uColors: { value: Array.from({ length: 6 }, () => new THREE.Color()) },
      uCover: { value: 0 },
      uScale: { value: 1 },
      uSoft: { value: 1 },
      uSea: { value: 0 },
      uCity: { value: 0 },
      uTime: { value: 0 },
    },
  })
  const { uniforms } = material
  const object = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), material)
  object.frustumCulled = false
  // the room is drawn first, so the sky is worked out only where it is seen
  object.renderOrder = 10
  object.onBeforeRender = (_renderer, _scene, camera) => {
    uniforms.uUnproject.value
      .copy(camera.matrixWorld)
      .multiply((camera as THREE.PerspectiveCamera).projectionMatrixInverse)
    material.uniformsNeedUpdate = true
  }

  const other = new THREE.Color()
  return {
    object,
    /** Stands between the skies of two rooms. */
    set: (a: RoomLook, b: RoomLook, amount: number) => {
      a.colors.forEach((color, i) =>
        uniforms.uColors.value[i].set(color).lerp(other.set(b.colors[i]), amount),
      )
      const mix = (from: number, to: number) => from + (to - from) * amount
      uniforms.uCover.value = mix(a.cover, b.cover)
      uniforms.uScale.value = mix(a.scale, b.scale)
      uniforms.uSoft.value = mix(a.soft, b.soft)
      uniforms.uSea.value = mix(a.sea, b.sea)
      uniforms.uCity.value = mix(a.city, b.city)
    },
    setTime: (time: number) => {
      uniforms.uTime.value = time
    },
    dispose: () => {
      object.geometry.dispose()
      material.dispose()
    },
  }
}

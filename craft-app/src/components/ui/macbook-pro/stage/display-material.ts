import * as THREE from 'three'

/*
 * The lit display. Without a picture it shows its own wallpaper: thin columns of light that fall
 * from the top and breathe slowly. It is not lit by the room, and it is not tone-mapped: a display
 * shows the colours it is given.
 */
export function createDisplayMaterial() {
  const material = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uPower: { value: 1 },
      uMap: { value: null as THREE.Texture | null },
      uHasMap: { value: 0 },
      /** How much of the picture the display shows across and down, so that it covers. */
      uCover: { value: new THREE.Vector2(1, 1) },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;

      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uPower;
      uniform sampler2D uMap;
      uniform float uHasMap;
      uniform vec2 uCover;
      varying vec2 vUv;

      float hash(float n) {
        return fract(sin(n * 127.1) * 43758.5453);
      }

      // columns of light: each has its own brightness and falls to its own depth
      vec3 wallpaper(vec2 uv) {
        float column = floor(uv.x * 190.0);
        float bright = hash(column);
        float reach = hash(column + 31.0);
        // three wide curtains across the display
        float curtain = 0.5 + 0.5 * cos((uv.x * 3.0 - 0.5) * 6.2832);
        float sway = 0.04 * sin(uTime * 0.5 + column * 0.21);
        float fall = smoothstep(0.0, 0.75, uv.y - 0.45 + reach * 0.75 + sway + curtain * 0.2);
        vec3 deep = vec3(0.004, 0.012, 0.04);
        vec3 blue = vec3(0.05, 0.2, 0.62);
        vec3 white = vec3(0.86, 0.93, 1.0);
        vec3 color = mix(deep, blue, fall * (0.35 + 0.65 * reach));
        color = mix(color, white, fall * bright * bright * (0.3 + 0.7 * curtain));
        // a warm spark at the foot of a few columns
        float spark = step(0.965, bright) * smoothstep(0.3, 0.0, uv.y + reach * 0.2);
        return color + vec3(0.9, 0.45, 0.1) * spark * 0.6;
      }

      void main() {
        vec2 covered = (vUv - 0.5) * uCover + 0.5;
        vec3 color = mix(wallpaper(vUv), texture(uMap, covered).rgb, uHasMap);
        gl_FragColor = vec4(color * uPower, 1.0);
        #include <colorspace_fragment>
      }
    `,
  })
  return material
}

/** Sets the picture, and cuts it so that it covers a display of the given shape. */
export function setDisplayPicture(
  material: THREE.ShaderMaterial,
  picture: THREE.Texture | null,
  aspect: number,
) {
  const { uMap, uHasMap, uCover } = material.uniforms
  uMap.value = picture
  uHasMap.value = picture ? 1 : 0
  if (!picture) return
  const image = picture.image as { width: number; height: number }
  const own = image.width / image.height
  uCover.value.set(Math.min(1, aspect / own), Math.min(1, own / aspect))
}

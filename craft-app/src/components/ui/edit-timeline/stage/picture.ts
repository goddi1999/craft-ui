import * as THREE from 'three'

const plane = () => new THREE.PlaneGeometry(1, 1)

/**
 * A picture with round corners that can be out of focus. The blur is worked out for each picture
 * on its own, from its distance: softer edges and wider sampling. That is much cheaper than
 * blurring the whole screen, and a sharp picture never bleeds into a soft one.
 */
export function createPicture(width: number, height: number) {
  const uniforms = {
    map: { value: null as THREE.Texture | null },
    hasMap: { value: 0 },
    /** The part of the picture that is shown: size and offset. */
    crop: { value: new THREE.Vector4(1, 1, 0, 0) },
    size: { value: new THREE.Vector2(width, height) },
    radius: { value: 0.1 },
    /** Radius of the blur, in the same unit as the size. */
    blur: { value: 0 },
    opacity: { value: 1 },
    /** 0 leaves the picture alone, 1 sinks it into the haze. */
    haze: { value: 0 },
    hazeColor: { value: new THREE.Color() },
    flash: { value: 0 },
    /** Strength of the light on its surface. */
    gloss: { value: 0 },
  }
  const material = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    vertexShader: /* glsl */ `
      uniform vec2 size;
      uniform float blur;
      varying vec2 vPoint;
      varying vec3 vNormalView;
      varying vec3 vToEye;
      void main() {
        // room around the picture for its soft edge
        vPoint = position.xy * (size + blur * 2.0 + 0.04);
        vec4 view = modelViewMatrix * vec4(vPoint, 0.0, 1.0);
        vNormalView = normalMatrix * vec3(0.0, 0.0, 1.0);
        vToEye = -view.xyz;
        gl_Position = projectionMatrix * view;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D map;
      uniform float hasMap, radius, blur, opacity, haze, flash, gloss;
      uniform vec4 crop;
      uniform vec2 size;
      uniform vec3 hazeColor;
      varying vec2 vPoint;
      varying vec3 vNormalView;
      varying vec3 vToEye;

      vec3 pick(vec2 point, float lod) {
        vec2 at = clamp(point / size + 0.5, 0.002, 0.998);
        return textureLod(map, at * crop.xy + crop.zw, lod).rgb;
      }

      void main() {
        vec2 corner = abs(vPoint) - size * 0.5 + radius;
        float outside = length(max(corner, 0.0)) + min(max(corner.x, corner.y), 0.0) - radius;
        float soft = max(blur, fwidth(outside) * 0.6);
        float alpha = opacity * smoothstep(soft, -soft, outside);
        if (alpha < 0.002) discard;

        vec3 color = vec3(0.022);
        if (hasMap > 0.5) {
          float texels = float(textureSize(map, 0).y) * crop.y / size.y;
          float sharp = log2(max(1.0, length(fwidth(vPoint)) * 0.6 * texels));
          float lod = max(sharp, log2(max(1.0, blur * texels * 0.42)));
          color = pick(vPoint, lod);
          if (blur > 0.004) {
            // sunflower pattern: even all over the disc of the lens
            for (int i = 1; i < 16; i++) {
              float angle = float(i) * 2.39996;
              color += pick(vPoint + vec2(cos(angle), sin(angle)) * sqrt(float(i) / 16.0) * blur, lod);
            }
            color /= 16.0;
          }
        }

        // light from the upper left: a soft sheen and a thin bright edge, as on glass
        vec3 normal = normalize(vNormalView);
        vec3 halfway = normalize(normalize(vToEye) + normalize(vec3(-0.35, 0.6, 0.75)));
        float sheen = pow(max(dot(normal, halfway), 0.0), 60.0);
        float rim = smoothstep(-0.022 - blur, -0.004, outside) * (0.35 + 0.65 * smoothstep(-0.5, 0.5, vPoint.y / size.y));
        color += gloss * (sheen * 0.16 + rim * 0.12);
        color = mix(color, vec3(1.0), flash);
        color = mix(color, hazeColor, haze);
        gl_FragColor = vec4(color, alpha);
        #include <colorspace_fragment>
      }
    `,
  })
  const geometry = plane()
  const mesh = new THREE.Mesh(geometry, material)
  mesh.frustumCulled = false

  return {
    mesh,
    uniforms,
    show(map: THREE.Texture | null, crop?: THREE.Vector4) {
      uniforms.map.value = map
      uniforms.hasMap.value = map ? 1 : 0
      if (crop) uniforms.crop.value.copy(crop)
    },
    dispose() {
      geometry.dispose()
      material.dispose()
    },
  }
}

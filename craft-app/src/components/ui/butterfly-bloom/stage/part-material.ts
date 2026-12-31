import * as THREE from 'three'

import type { PartPose } from '../butterfly-bloom.types'
import { BODY, PICTURE, type Part } from '../butterfly-bloom.rig'

/** Pixels of the picture to units of the scene, with the middle of the picture at the origin. */
export const toScene = ([x, y]: readonly [number, number]) =>
  new THREE.Vector2((x - PICTURE.width / 2) / 1000, (PICTURE.height / 2 - y) / 1000)

const vertexShader = /* glsl */ `
  uniform vec2 uHinge;
  uniform vec2 uAxis;
  uniform vec2 uBody;
  uniform vec2 uReach; // along the rib, across it
  uniform float uBothEnds;
  uniform float uLayer;
  uniform float uFold, uCurl, uCup, uTwist, uSwing, uScale, uCrumple, uDraw;
  varying vec2 vUv;
  varying vec2 vPlace;
  varying vec3 vNormal3;

  vec3 turned(vec3 v, vec3 axis, float angle) {
    return mix(axis * dot(axis, v), v, cos(angle)) + cross(axis, v) * sin(angle);
  }

  // creases: height, and its slope along the two directions of the part
  vec3 crease(vec2 p) {
    vec3 sum = vec3(0.0);
    vec2 way = vec2(0.8, 0.6);
    float size = 0.03;
    float often = 7.0;
    for (int i = 0; i < 4; i++) {
      float phase = dot(p, way) * often + float(i) * 1.7 + sin(dot(p, way.yx) * often * 0.6);
      sum += vec3(sin(phase), cos(phase) * way * often) * size;
      way = vec2(way.x * -0.28 - way.y * 0.96, way.x * 0.96 - way.y * 0.28);
      size *= 0.52;
      often *= 1.8;
    }
    return sum;
  }

  void main() {
    vUv = uv;
    vPlace = position.xy;
    vec2 across = vec2(-uAxis.y, uAxis.x);
    vec2 from = position.xy - uHinge;
    float along = dot(from, uAxis);
    float side = dot(from, across);
    float end = uBothEnds > 0.5 && along < 0.0 ? -1.0 : 1.0;
    along *= end;

    // roll up: walk along the rib while it bends more and more towards the tip
    const int STEPS = 20;
    float stride = max(along, 0.0) / float(STEPS);
    vec2 walked = vec2(min(along, 0.0), 0.0);
    float bend = uFold;
    for (int i = 0; i < STEPS; i++) {
      float done = (float(i) + 0.5) * stride / uReach.x;
      bend = uFold + uCurl * pow(done, 1.6);
      walked += vec2(cos(bend), sin(bend)) * stride;
    }
    vec3 rib = vec3(uAxis * end, 0.0) * cos(bend) + vec3(0.0, 0.0, sin(bend));
    vec3 up = -vec3(uAxis * end, 0.0) * sin(bend) + vec3(0.0, 0.0, cos(bend));
    vec3 wide = vec3(across, 0.0);

    // bend across the rib
    float cup = uCup / uReach.y;
    float lean = side * cup;
    float flatSide = abs(lean) < 1e-3 ? side : sin(lean) / cup;
    float rise = abs(lean) < 1e-3 ? 0.0 : (1.0 - cos(lean)) / cup;
    float wring = uTwist * clamp(along / uReach.x, 0.0, 1.0);
    vec3 offset = turned(wide * flatSide + up * rise, rib, wring);
    vec3 normal3 = turned(up * cos(lean) - wide * sin(lean), rib, wring);
    vec3 sideways = turned(wide * cos(lean) + up * sin(lean), rib, wring);

    // creases, least where the part is held
    float loose = uCrumple * smoothstep(0.0, 0.35, length(from));
    vec3 fold = crease(vec2(along, side));
    offset += normal3 * fold.x * loose;
    normal3 = normalize(normal3 - (rib * fold.y + sideways * fold.z) * loose);

    vec3 place = vec3(uAxis * end, 0.0) * walked.x + vec3(0.0, 0.0, walked.y) + offset;
    place = turned(place, vec3(0.0, 0.0, 1.0), uSwing) * uScale;
    vNormal3 = normalMatrix * turned(normal3, vec3(0.0, 0.0, 1.0), uSwing);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(vec3(mix(uHinge, uBody, uDraw), 0.0) + place, 1.0);
    // flat parts share one plane: the one in front wins
    gl_Position.z -= uLayer * 2e-4 * gl_Position.w;
  }
`

const fragmentShader = /* glsl */ `
  uniform sampler2D uMap;
  uniform vec2 uHalf;
  uniform float uTip;
  varying vec2 vUv;
  varying vec2 vPlace;
  varying vec3 vNormal3;

  void main() {
    vec4 cut = texture(uMap, vUv);
    float alpha = cut.a;

    // the picture cuts tips off in a straight line; while they are loose they end in a round one
    float border = min(uHalf.x - abs(vPlace.x), vPlace.y + uHalf.y);
    float wave = 0.012 * sin(vPlace.y * 17.0) + 0.005 * sin(vPlace.y * 47.0 + 1.0);
    float bite = uTip * (0.045 + wave + 0.5 * pow(abs(vPlace.y + 0.02), 2.0));
    alpha *= mix(1.0, smoothstep(bite - 0.004, bite + 0.004, border), step(0.001, uTip));
    if (alpha < 0.05) discard;

    vec3 normal3 = normalize(vNormal3);
    float under = normal3.z < 0.0 ? 1.0 : 0.0;
    normal3 *= normal3.z < 0.0 ? -1.0 : 1.0;
    float turn = 1.0 - normal3.z; // 0 where the part faces us: there the picture is left alone

    // the underside is a dark, glassy skin with the pattern shining through
    float light = dot(cut.rgb, vec3(0.2126, 0.7152, 0.0722));
    float pure = 1.0 - min(cut.r, min(cut.g, cut.b)) / max(max(cut.r, max(cut.g, cut.b)), 0.001);
    vec3 tint = 0.5 + 0.5 * cos(6.2832 * (vPlace.x * 1.3 - vPlace.y * 1.9 + normal3.y * 0.35 + vec3(0.55, 0.0, 0.4)));
    vec3 skin = mix(light * light * mix(vec3(0.75), tint * vec3(0.7, 1.3, 1.1), 0.75), cut.rgb * cut.rgb * 0.8, pure * 0.6) + tint * tint * 0.02;
    vec3 color = mix(cut.rgb, skin, under);

    // form: darker as it turns away, and oil-film colours along the turning edge
    vec3 key = normalize(vec3(-0.45, 0.75, 0.6));
    float shade = clamp(0.5 + 0.62 * dot(normal3, key), 0.0, 1.0);
    color *= mix(1.0, 0.18 + shade, smoothstep(0.0, 0.45, turn));
    color *= mix(1.0, 0.72, smoothstep(0.05, 0.6, turn));
    vec3 film = 0.5 + 0.5 * cos(6.2832 * (turn * 1.15 + vec3(0.42, 0.98, 0.62)) + normal3.x * 2.5);
    film = mix(film, vec3(0.05, 0.95, 0.45), 0.3);
    color += film * film * film * pow(turn, 2.2) * 0.8;

    // two soft boxes in the wet surface
    vec3 middle = normalize(key + vec3(0.0, 0.0, 1.0));
    vec3 second = normalize(vec3(0.8, 0.15, 0.55) + vec3(0.0, 0.0, 1.0));
    float shine = pow(max(dot(normal3, middle), 0.0), 60.0) + 0.6 * pow(max(dot(normal3, second), 0.0), 34.0);
    color += vec3(0.85, 0.95, 1.0) * shine * 0.75 * smoothstep(0.0, 0.12, turn);

    gl_FragColor = vec4(color, alpha);
  }
`

/** One cut-out part: a sheet that rolls up, bends, wrings and creases, and is the picture when flat. */
export function createPartMaterial(part: Part, layer: number) {
  const hinge = toScene(part.hinge)
  const rib = toScene(part.tip).sub(hinge)
  const [, , width, height] = part.rect
  return new THREE.ShaderMaterial({
    vertexShader,
    fragmentShader,
    side: THREE.DoubleSide,
    transparent: true,
    uniforms: {
      uMap: { value: null as THREE.Texture | null },
      uHalf: { value: new THREE.Vector2(PICTURE.width, PICTURE.height).divideScalar(2000) },
      uBody: { value: toScene(BODY) },
      uDraw: { value: 0 },
      uHinge: { value: hinge },
      uAxis: { value: rib.clone().normalize() },
      uReach: { value: new THREE.Vector2(rib.length(), Math.min(width, height) / 1000) },
      uBothEnds: { value: part.bothEnds ? 1 : 0 },
      uLayer: { value: layer },
      uFold: { value: 0 },
      uCurl: { value: 0 },
      uCup: { value: 0 },
      uTwist: { value: 0 },
      uSwing: { value: 0 },
      uScale: { value: 1 },
      uCrumple: { value: 0 },
      uTip: { value: 0 },
    },
  })
}

export function setPartPose({ uniforms }: THREE.ShaderMaterial, pose: PartPose) {
  uniforms.uFold.value = pose.fold
  uniforms.uCurl.value = pose.curl
  uniforms.uCup.value = pose.cup
  uniforms.uTwist.value = pose.twist
  uniforms.uSwing.value = pose.swing
  uniforms.uScale.value = pose.scale
  uniforms.uCrumple.value = pose.crumple
  uniforms.uTip.value = pose.tip
  uniforms.uDraw.value = pose.draw
}

export const SCREEN = `#version 300 es
in vec2 corner;
void main() { gl_Position = vec4(corner, 0.0, 1.0); }`

/** The page where it bends and blurs, with the colour over it. Lengths are in CSS pixels. */
export const WAVE = `#version 300 es
precision highp float;
uniform vec2 size;
uniform float scale;
uniform vec2 origin;
uniform float radius;
uniform float travel;
uniform float glow;
uniform float bend;
uniform float pull;
uniform float bounce;
uniform float blur;
uniform float strength;
uniform float soft;
uniform float pullRadius;
uniform float banded;   // 1: the colours lie across the screen, 0: around the ring
uniform vec3 palette[4];
uniform sampler2D before;
uniform sampler2D after;
out vec4 colour;

float hill(float at, float width) { return exp(-at * at / (width * width)); }

vec3 read(sampler2D page, vec2 at, float softness) {
  vec2 uv = at / size;
  if (softness < 0.4) return texture(page, uv).rgb;
  // a smaller copy of the page, read in a spiral: soft without blocks
  float level = max(0.0, log2(softness * scale * 0.9));
  vec3 sum = textureLod(page, uv, level).rgb;
  for (int i = 1; i < 13; i++) {
    float turn = float(i) * 2.39996;
    vec2 off = vec2(cos(turn), sin(turn)) * sqrt(float(i) / 12.0) * softness * 1.5;
    sum += textureLod(page, uv + off / size, level).rgb;
  }
  return sum / 13.0;
}

vec3 down(float t) {
  t = clamp(t, 0.0, 1.0) * 3.0;
  if (t < 1.0) return mix(palette[0], palette[1], smoothstep(0.0, 1.0, t));
  if (t < 2.0) return mix(palette[1], palette[2], smoothstep(0.0, 1.0, t - 1.0));
  return mix(palette[2], palette[3], smoothstep(0.0, 1.0, t - 2.0));
}

// left, top, right, bottom: each as strong as the point lies that way, which adds up to 1
vec3 around(vec2 way) {
  return way.x * way.x * (way.x < 0.0 ? palette[0] : palette[2])
       + way.y * way.y * (way.y < 0.0 ? palette[1] : palette[3]);
}

void main() {
  vec2 at = vec2(gl_FragCoord.x / scale, size.y - gl_FragCoord.y / scale);
  vec2 away = at - origin;
  float far = length(away);
  vec2 way = away / max(far, 0.001);
  float ahead = far - radius;
  float running = step(0.0001, glow);

  // the page: out where the front is, then it swings back behind it
  float push = hill(ahead, 110.0) + bounce * bounce * 0.5 * hill(ahead + 400.0, 100.0);
  float back = bounce * 0.75 * hill(ahead + 210.0, 95.0);
  // and in towards the trigger: not at the trigger itself, most at some distance, far off not
  float lean = far / pullRadius;
  float reach = bend * smoothstep(0.0, 80.0, far);
  float draw = pull * lean * exp(0.5 - 0.5 * lean * lean);
  float shift = reach * (push - back) - draw;

  float softness = blur * running * (ahead > 0.0 ? hill(ahead, 70.0) : hill(ahead + 30.0, 130.0));
  // the picture lies only where the page is not as it is below, so it never has to match it all
  // (where out and in cancel each other it stays: a gap there would show as a line)
  float cover = max(smoothstep(0.1, 0.8, reach * (push + back) + abs(draw)), smoothstep(0.2, 1.2, softness));
  cover = max(cover, running * smoothstep(-soft * 1.6, -soft * 1.2, ahead) * (1.0 - smoothstep(0.0, 30.0, ahead)));
  vec4 page = vec4(0.0);
  if (cover > 0.002) {
    vec2 from = at - way * shift;
    float old = running > 0.5 ? smoothstep(-soft, 0.0, ahead - shift * 0.5) : 1.0;
    vec3 seen = vec3(0.0);
    if (old > 0.0) seen += read(before, from, softness) * old;
    if (old < 1.0) seen += read(after, from, softness) * (1.0 - old);
    page = vec4(seen * cover, cover);
  }

  // the colour: short ahead of the front, long behind it, and a faint wash over what it passed
  float unit = min(size.x, size.y);
  float turn = atan(away.y, away.x);
  // the front is not a perfect circle: it swells a little along its way
  float swell = sin(turn * 3.0 + travel * 4.0) * 0.5 + sin(turn * 5.0 - travel * 3.0) * 0.3;
  float part = ahead / unit + swell * 0.03 * min(1.0, radius / unit);
  float width = part > 0.0 ? mix(0.075, 0.16, banded) : mix(0.16, 0.36, banded);
  float band = exp(-pow(part / width, 2.0));
  float wash = 0.1 * (1.0 - banded) * smoothstep(0.1, -0.3, part) * (1.0 - travel);
  float wave = max(band, wash) * smoothstep(0.0, 0.24, radius / unit);

  // where a ring has passed, it stays on the edges for a moment, more here and less there
  vec2 inset = min(at, size - at);
  float lump = 0.65 + 0.35 * sin(turn * 2.0 + travel * 5.0);
  float edge = exp(-pow(min(inset.x, inset.y) / (unit * 0.085 * lump), 2.0));
  float rim = edge * smoothstep(0.05, 0.4, -part) * 0.85 * (1.0 - banded);

  float spin = travel * 0.9;
  vec2 toward = mat2(cos(spin), sin(spin), -sin(spin), cos(spin)) * way;
  vec3 tint = mix(around(toward), down(at.y / size.y * 0.75 + travel * 0.25 + part * 0.35), banded);

  // a little noise against banding in the soft parts
  float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
  // added like light on light, so where both lie there is no seam
  float alpha = (1.0 - (1.0 - wave) * (1.0 - rim)) * strength * glow;
  alpha = alpha > 0.0 ? clamp(alpha + grain / 128.0, 0.0, 1.0) : 0.0;
  colour = vec4(tint * alpha, alpha) + page * (1.0 - alpha);
}`

/** Each speck has its own way out, its own speed and its own end. */
export const DUST = `#version 300 es
in vec4 speck;   // turn, speed, life, size
uniform vec2 size;
uniform float scale;
uniform vec2 origin;
uniform float radius;
uniform float travel;
out float strength;
void main() {
  float turn = speck.x + sin(travel * 5.0 + speck.z * 20.0) * 0.12;
  // they come from a small ring, not from one point
  float reach = max(radius, 30.0) * mix(1.0, speck.y, smoothstep(0.0, 0.25, travel));
  vec2 at = origin + vec2(cos(turn), sin(turn)) * reach;
  gl_Position = vec4(at.x / size.x * 2.0 - 1.0, 1.0 - at.y / size.y * 2.0, 0.0, 1.0);
  gl_PointSize = (speck.w + 1.0) * scale;
  strength = smoothstep(0.0, 0.04, travel) * (1.0 - smoothstep(speck.z * 0.6, speck.z, travel));
}`

export const SPECK = `#version 300 es
precision highp float;
in float strength;
uniform float ink;   // 0: dark specks for a light page, 1: light ones for a dark page
out vec4 colour;
void main() {
  float alpha = smoothstep(0.5, 0.25, length(gl_PointCoord - 0.5)) * strength * 0.75;
  colour = vec4(vec3(mix(0.08, 1.0, ink)) * alpha, alpha);
}`

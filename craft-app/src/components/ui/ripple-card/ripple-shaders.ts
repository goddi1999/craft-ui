export const VERTEX = `#version 300 es
layout(location = 0) in vec2 corner;
void main() { gl_Position = vec4(corner, 0.0, 1.0); }`

/** The card where it bends and blurs, with the light of the ring over it. Lengths in CSS px. */
export const FRAGMENT = `#version 300 es
precision highp float;
uniform sampler2D card;
uniform vec2 size;
uniform float scale;
uniform vec2 origin;
uniform float radius;
uniform float pull;
uniform float glow;
uniform float hold;
uniform float travel;
uniform float bend;
uniform float fringe;
uniform float blur;
uniform float dark;
out vec4 colour;

float hill(float at, float width) { return exp(-at * at / (width * width)); }
float hash(vec2 at) { return fract(sin(dot(at, vec2(12.9898, 78.233))) * 43758.5453); }

vec3 read(vec2 at, float softness) {
  vec2 uv = at / size;
  if (softness < 0.4) return textureLod(card, uv, 0.0).rgb;
  float level = max(0.0, log2(softness * scale * 0.7));
  vec3 sum = textureLod(card, uv, level).rgb;
  for (int i = 1; i < 11; i++) {
    float turn = float(i) * 2.39996;
    vec2 off = vec2(cos(turn), sin(turn)) * sqrt(float(i) / 10.0) * softness;
    sum += textureLod(card, uv + off / size, level).rgb;
  }
  return sum / 11.0;
}

void main() {
  vec2 at = vec2(gl_FragCoord.x / scale, size.y - gl_FragCoord.y / scale);
  vec2 away = at - origin;
  float far = length(away);
  vec2 way = away / max(far, 0.001);
  float ahead = far - radius;
  // eases out before the light is gone, so nothing jumps back at the end
  float running = hold;

  // before the ring leaves, the content is drawn in; then the ring pushes it out
  float lean = far / 130.0;
  float draw = pull * bend * 0.8 * lean * exp(0.5 - 0.5 * lean * lean);
  float push = running * bend * (hill(ahead - 26.0, 62.0) - 0.45 * hill(ahead + 150.0, 80.0));
  float shift = push - draw;
  float softness = blur * running * (ahead > 0.0 ? hill(ahead, 34.0) : hill(ahead + 34.0, 92.0));

  // drawn only where it differs from the card below, which stays the real one
  float cover = max(smoothstep(0.15, 0.9, abs(shift)), smoothstep(0.2, 1.0, softness));
  vec3 seen = vec3(
    read(at - way * shift * (1.0 + fringe), softness).r,
    read(at - way * shift, softness).g,
    read(at - way * shift * (1.0 - fringe), softness).b
  );
  vec4 page = vec4(seen * cover, cover);

  // the light: crisp towards the outside, a long tail to the inside
  float turn = atan(away.y, away.x);
  float swell = sin(turn * 3.0 + travel * 4.0) * 6.0 * min(1.0, radius / 160.0);
  float part = ahead + swell;
  float band = part > 0.0 ? hill(part, 26.0) : max(hill(part, 40.0), 0.42 * hill(part, 120.0));
  band *= smoothstep(10.0, 90.0, radius);
  // it stays on the edges of the card for a moment, thicker here and thinner there
  vec2 inset = min(at, size - at);
  float lump = 0.6 + 0.4 * sin(turn * 5.0 + travel * 3.0);
  float rim = hill(min(inset.x, inset.y), 7.0 + 9.0 * lump) * smoothstep(0.0, 90.0, -part) * 0.7;
  float light = 1.0 - (1.0 - band) * (1.0 - rim);

  vec3 lilac = mix(vec3(0.42, 0.33, 0.86), vec3(0.83, 0.78, 0.92), dark);
  vec3 deep = mix(vec3(0.30, 0.36, 0.92), vec3(0.42, 0.40, 0.66), dark);
  vec3 coral = mix(vec3(0.93, 0.35, 0.22), vec3(0.93, 0.62, 0.55), dark);
  vec3 tint = mix(lilac, deep, smoothstep(0.0, 90.0, -part));
  // far from the trigger and late, it warms up
  tint = mix(tint, coral, smoothstep(0.5, 1.0, travel) * smoothstep(0.25, 0.9, at.y / size.y) * 0.85);

  // a few specks fly ahead of the ring
  vec2 cell = floor(at / 22.0);
  vec2 dot = (cell + 0.2 + 0.6 * vec2(hash(cell), hash(cell + 7.0))) * 22.0;
  float speck = step(0.7, hash(cell + 3.0)) * smoothstep(1.1, 0.4, length(at - dot));
  speck *= hill(length(dot - origin) - radius * 0.86, 46.0) * running * 0.8;

  float grain = (hash(gl_FragCoord.xy) - 0.5) / 96.0;
  float alpha = light * glow;
  alpha = alpha > 0.004 ? clamp(alpha + grain, 0.0, 1.0) : 0.0;
  vec4 lit = vec4(tint * alpha, alpha) + page * (1.0 - alpha);
  colour = mix(lit, vec4(mix(vec3(0.2), vec3(1.0), dark), 1.0), speck * glow);
}`

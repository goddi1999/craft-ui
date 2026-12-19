import type { TintedGlassScene } from './tinted-glass.types'

const COMMON = `#version 300 es
precision highp float;
uniform vec2 size;      // of the canvas, in device px
uniform sampler2D ink, page, photo, field;
uniform vec4 inkBox, pageBox, photoBox, fieldBox;   // where each picture lies on the stage
out vec4 result;

// ten terms of a curved gradient, read off the film
vec3 wash(vec2 p, vec3 c[10]) {
  vec2 s = p / vec2(1276., 720.);
  return c[0] + c[1]*s.x + c[2]*s.y + c[3]*s.x*s.x + c[4]*s.x*s.y + c[5]*s.y*s.y
       + c[6]*s.x*s.x*s.x + c[7]*s.x*s.x*s.y + c[8]*s.x*s.y*s.y + c[9]*s.y*s.y*s.y;
}
// distance to a box whose corners flow into its sides (n above 2) or are round (n = 2)
float box(vec2 p, vec2 h, float r, float n) {
  vec2 q = abs(p) - h + r;
  vec2 m = max(q, 0.);
  return min(max(q.x, q.y), 0.) + pow(pow(m.x, n) + pow(m.y, n), 1./n) - r;
}
// a pill with long, soft ends
float pill(vec2 p, vec2 h) {
  float r = min(h.x, h.y);
  float longer = clamp((h.x - h.y) / h.y, 0., 1.);
  return box(p, h, r, 2. + .28*longer);
}
float melt(float a, float b, float k) {
  float h = max(k - abs(a - b), 0.) / k;
  return min(a, b) - h*h*k*.25;
}
float luma(vec3 c) { return dot(c, vec3(.299, .587, .114)); }
float cover(float d, float aa) { return clamp(.5 - d/aa, 0., 1.); }
float shade(float d, float spread) { float s = 1. - smoothstep(-spread, spread, d); return s*s; }
vec2 at(vec2 p, vec4 b) { return (p - b.xy) / b.zw; }
vec4 look(sampler2D s, vec4 b, vec2 p, float level) {
  vec2 uv = at(p, b);
  vec2 inside = step(vec2(0.), uv) * step(uv, vec2(1.));
  return textureLod(s, uv, level) * inside.x * inside.y;
}
// soft focus: rings of samples from a smaller copy
vec4 blurred(sampler2D s, vec4 b, vec2 p, float radius) {
  if (radius < .4) { vec2 uv = at(p, b); vec2 i = step(vec2(0.), uv)*step(uv, vec2(1.)); return texture(s, uv)*i.x*i.y; }
  float level = max(0., log2(radius * float(textureSize(s, 0).x) / b.z / 3.2));
  vec4 sum = look(s, b, p, level) * 1.4;
  float total = 1.4;
  for (int i = 0; i < 18; i++) {
    float a = float(i) * 2.39996, r = sqrt((float(i) + .5) / 18.);
    float w = exp(-r*r*1.6);
    sum += look(s, b, p + vec2(cos(a), sin(a))*r*radius*1.5, level) * w;
    total += w;
  }
  return sum / total;
}
// colour in glass: the same hue, darker where it is dark behind
vec3 tinted(vec3 tint, float behind) { return tint * mix(.56, 1.02, behind); }
// bright line that runs round the edge, strongest where light falls on it
float rim(float d, float w, vec2 n, vec2 light) {
  float side = dot(n, light);
  return smoothstep(w, 0., abs(d + w*.6)) * (.3 + .7*side*side);
}
float grain(vec2 p) { return (fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453) - .5) / 255.; }
#define SLOPE(F, p) normalize(vec2(F((p)+vec2(.7,0.)) - F((p)-vec2(.7,0.)), F((p)+vec2(0.,.7)) - F((p)-vec2(0.,.7))) + 1e-5)
`

const START = `void main() {
  float aa = 1276. / size.x;
  vec2 p = vec2(gl_FragCoord.x, size.y - gl_FragCoord.y) * aa;
  vec3 c;`
const END = `  result = vec4(c + grain(gl_FragCoord.xy), 1.);
}`

const DIALOG = `
uniform float camera;
uniform vec3 tint, swell;
const vec3 BACK[10] = vec3[10](vec3(.932,.939,.94), vec3(.058,.016,.005), vec3(.046,-.007,-.009), vec3(-.437,-.349,-.312), vec3(-.409,-.359,-.317), vec3(-.153,-.03,-.032), vec3(.3,.242,.221), vec3(.132,.137,.112), vec3(.098,.085,.071), vec3(.091,.009,.014));
const vec3 BLUE = vec3(.106, .522, .902);
const vec2 LIGHT = normalize(vec2(-.35, 1.));
float card(vec2 w) { return box(w - vec2(636.5, 278.), vec2(376.5, 176.), 104., 2.5); }
float playing(vec2 w) { return pill(w - vec2(367.5, 551.5), vec2(107.5, 58.5)); }
float plant(vec2 w) { return pill(w - vec2(770., 550.), vec2(241., 56.5)); }
float left(vec2 w) { return pill(w - vec2(459., 360.5), vec2(164., 55.5)); }
float right(vec2 w) { return pill(w - vec2(810.5, 360.5), vec2(163.5, 55.5)); }
vec3 glass(vec3 c, vec3 under, float d, vec2 n, float aa) {
  vec3 face = mix(under, vec3(1.), .33);
  face += .025 * smoothstep(-16., 0., d);
  c = mix(c, face, cover(d, aa));
  return mix(c, vec3(1.), rim(d, 2.6, n, LIGHT) * .5 * cover(d - .5, aa));
}
` + START + `
  aa /= camera;
  vec2 w = vec2(635., 358.) + (p - vec2(635., 358.)) / camera;
  c = wash(p, BACK);
  vec3 under = c;
  vec2 a = vec2(636.5, 278.) + (w - vec2(636.5, 278.)) / swell.x;
  vec2 b = vec2(367.5, 551.5) + (w - vec2(367.5, 551.5)) / swell.y;
  vec2 g = vec2(770., 550.) + (w - vec2(770., 550.)) / swell.z;
  float lift = (swell.x - 1.) / .045;

  // shadows, and the blue light that coloured glass throws
  c *= 1. - .10*shade(playing(b - vec2(6., 26.)), 46.) - .03*tint.y*shade(playing(b - vec2(4., 34.)), 40.);
  c *= 1. - .07*shade(plant(g - vec2(6., 26.)), 46.);
  c = mix(c, vec3(.55, .74, .93), .7*tint.z*shade(plant(g - vec2(10., 40.)), 66.));
  c = glass(c, under, playing(b), SLOPE(playing, b), aa);
  vec3 bare = glass(c, under, plant(g), SLOPE(plant, g), aa);
  float d = plant(g);
  vec3 lit = mix(vec3(.172, .553, .898), vec3(.22, .58, .91), smoothstep(-10., 0., d));
  lit = mix(lit, vec3(.45, .75, 1.), rim(d, 2.2, SLOPE(plant, g), LIGHT)*.7);
  c = mix(bare, mix(bare, lit, cover(d, aa)), tint.z);

  float shadow = shade(card(a - vec2(5., 34.)), 58.) * (1. - cover(card(a), aa));
  c *= 1. - (.07 + .07*lift) * shadow;
  c = mix(c, vec3(.60, .76, .93),   .62*tint.x*(1. + .5*lift)*shade(right(a - vec2(12., 92.)), 74.)*(1. - cover(card(a), aa)));
  c = glass(c, under, card(a), SLOPE(card, a), aa);
  // the blue seeps into the card below the button
  c = mix(c, vec3(.78, .88, .98), .5*tint.x*shade(right(a - vec2(6., 44.)), 46.)*cover(card(a), aa));
  c *= 1. - .045*cover(left(a), aa) - .02*rim(left(a), 2., SLOPE(left, a), LIGHT);
  vec3 grey = c * .945;
  d = right(a);
  vec3 blue = mix(BLUE, BLUE*1.04 + .015, smoothstep(-10., 0., d));
  c = mix(c, mix(grey, blue, tint.x), cover(d, aa));
  c = mix(c, vec3(.35, .68, 1.), tint.x*rim(d, 2., SLOPE(right, a), LIGHT)*.55);

  // words: each rides on its own piece of glass
  float words = card(a) < 0. ? texture(ink, at(a, inkBox)).a : playing(b) < 0. ? texture(ink, at(b, inkBox)).a : plant(g) < 0. ? texture(ink, at(g, inkBox)).a : 0.;
  vec3 black = vec3(.065);
  vec3 tone = right(a) < 0. ? mix(black, vec3(.97, .985, 1.), tint.x) : black;
  if (card(a) >= 0.) tone = playing(b) < 0. ? mix(black, vec3(.10, .52, .92), tint.y) : mix(black, vec3(.95, .975, 1.), tint.z);
  c = mix(c, tone, words);
` + END

const CLOCK = `
uniform float camera, fill;
uniform vec3 tint, date;
const vec3 BACK[10] = vec3[10](vec3(.913,.917,.914), vec3(-.188,-.185,-.167), vec3(-.042,-.102,-.118), vec3(-.091,-.113,-.075), vec3(-.519,-.422,-.457), vec3(-.19,-.058,.042), vec3(.169,.203,.162), vec3(.285,.208,.24), vec3(.106,.077,.07), vec3(.122,.062,-.009));
float phone(vec2 w) { return box(w - vec2(636.5, 615.), vec2(274.5, 550.), 112., 2.5); }
// depth into the strokes of the digits, below 0 outside them
float deep(vec2 w) { return (texture(field, at(w, fieldBox)).r*255. - 128.) / 4.; }
vec3 scene(vec2 w, float soft) { return blurred(photo, photoBox, w, soft).rgb; }
` + START + `
  aa /= camera;
  vec2 w = vec2(636., 340.) + (p - vec2(636., 340.)) / camera;
  c = wash(p, BACK);
  c *= 1. - .13*shade(phone(w - vec2(0., 24.)), 46.);
  float d = phone(w);
  vec3 screen = texture(photo, at(w, photoBox)).rgb;
  float near = deep(w);
  // the glass darkens the picture a little all round
  screen *= 1. - .1*smoothstep(-16., 0., near)*(1. - smoothstep(0., 2., near))*(.5 + .5*fill);
  float on = clamp(near/aa + .5, 0., 1.);
  if (on > 0. && d < 0.) {
    vec2 e = vec2(1.6, 0.);
    vec2 slope = vec2(deep(w + e) - deep(w - e), deep(w + e.yx) - deep(w - e.yx));
    vec2 n = -slope / max(length(slope), .35);           // points out of the stroke
    float bevel = 1. - smoothstep(0., 12.5, near);
    vec3 behind = scene(w - n*bevel*bevel*46., 3.);
    float light = luma(behind);
    vec3 clear = behind*.93 + .05;
    vec3 coloured = mix(tint*(.32 + .66*light) + vec3(0., .1, .02)*fill*light*step(tint.r, .1), vec3(light), .05);
    coloured += tint*.12*bevel;
    vec3 body = mix(clear, coloured, fill);
    // lines of light along both edges, as in poured glass
    float facing = dot(n, normalize(vec2(-.6, -1.)));
    float edge = smoothstep(2.6, .4, near)*(.25 + .75*abs(facing));
    float inner = smoothstep(1.5, 0., abs(near - 4.6)) * smoothstep(-.2, 1., -facing);
    vec3 glint = mix(vec3(1.), min(tint*1.25 + .22, 1.), fill);
    body = mix(body, glint, edge*mix(.62, .5, fill) + inner*mix(.35, .2, fill));
    body *= 1. - .28*fill*smoothstep(3.5, 0., abs(near - 3.4))*max(facing, 0.);
    screen = mix(screen, body, on);
  }
  vec4 words = texture(ink, at(w, inkBox));
  vec2 k = step(vec2(0.), at(w, inkBox))*step(at(w, inkBox), vec2(1.));
  vec3 tone = w.y > 150. ? mix(vec3(.96), date, fill) : vec3(1.);
  screen = mix(screen, tone, words.a*k.x*k.y*.94);
  c = mix(c, screen, cover(d, aa));
  c = mix(c, vec3(.92, .95, .97), smoothstep(1.9, 0., abs(d + .7))*.75);
` + END

const WHEEL = `
uniform float wheelSize, wheelFade, angle, ring, lens, fill, redden, label, blur, board;
uniform vec2 centre, extent;
uniform vec3 colours[12];
const vec3 PAPER = vec3(.914, .925, .929);
const vec2 HUB = vec2(637., 361.);
float shape(vec2 q) { return pill(q, extent); }
vec3 spectrum(vec2 v) {
  float a = fract(atan(v.y, v.x) / 6.2831853 + 1.) * 12.;
  int i = int(a) % 12;
  float f = fract(a);
  return mix(colours[i], colours[(i + 1) % 12], f);
}
vec3 under(vec2 w, float soft) {
  vec2 v = (w - HUB) / wheelSize;
  float r = length(v) / 125.;
  vec3 hue = mix(vec3(.996, .988, .984), spectrum(v), clamp(r*1.2, 0., 1.));
  float edge = 1.2 + soft + 46.*(1. - wheelFade);
  vec3 c = mix(PAPER, hue, (1. - smoothstep(-edge, edge, (r - 1.)*125.))*pow(wheelFade, 1.4));
  if (board > 0.) {
    vec2 q = (w - vec2(636., 361.)) / (92.4*board);
    vec2 cell = floor(q + .5);
    float dark = mod(cell.x + cell.y, 2.);
    float grown = mix(.8, 1., smoothstep(.5, .85, board));
    vec2 m = .5*grown - abs(q - cell);
    float s = max(soft, .7) / (92.4*board);
    vec2 in2 = smoothstep(vec2(-s), vec2(s), m);
    float frame = step(max(abs(cell.x), abs(cell.y)), 2.5);
    c = mix(c, vec3(.032), (1. - dark)*in2.x*in2.y*frame);
  }
  return c;
}
` + START + `
  c = under(p, 0.);
  float cs = cos(angle), sn = sin(angle);
  vec2 v = p - centre;
  vec2 q = vec2(cs*v.x + sn*v.y, -sn*v.x + cs*v.y);
  float d = shape(q);
  vec2 sv = v - vec2(0., 16.);
  float below = shape(vec2(cs*sv.x + sn*sv.y, -sn*sv.x + cs*sv.y));
  c *= 1. - lens*(.11*shade(below, 26.))*(1. - cover(d, aa));
  vec2 ln = SLOPE(shape, q);
  vec2 n = vec2(cs*ln.x - sn*ln.y, sn*ln.x + cs*ln.y);
  float on = cover(d, aa);
  if (on > 0. && lens > 0.) {
    float r = min(extent.x, extent.y);
    float rho = clamp(1. + d/r, 0., 1.);
    // a drop of water: it shrinks what is behind and turns it round at the edge
    float bent = rho*(.9 + .16*rho*rho) - .85*smoothstep(.9, 1.03, rho);
    vec2 drop = centre + normalize(v + 1e-4)*bent*r;
    vec2 plain = p - n*pow(smoothstep(-26., 0., d), 2.)*22.;
    vec3 behind = under(mix(drop, plain, fill), mix(1., 13., fill));
    vec3 clear = min(behind*1.035, 1.);
    clear = mix(clear, clear*clear*1.04, .35*smoothstep(.02, .2, abs(behind.r - behind.b)));
    vec3 red = mix(vec3(.66, .0, .28), vec3(.83, .0, .04), redden);
    vec3 full = tinted(red, luma(behind)*1.06) + vec3(.05, 0., .02)*smoothstep(-9., 0., d);
    vec3 body = mix(clear, full, fill);
    vec3 glint = mix(mix(vec3(1.), behind, .45), vec3(1., .22, .32), fill);
    body = mix(body, glint, rim(d, 2.2, n, normalize(vec2(.3, 1.)))*mix(.8, .5, fill));
    float scale = extent.y / 99.5;
    float words = blurred(ink, inkBox, q / scale, blur).a;
    body = mix(body, vec3(1., .76, .82), words*label);
    c = mix(c, body, on*lens);
  }
  c = mix(c, vec3(1.), ring*smoothstep(2.4, 1.1, abs(length(p - centre) - 31.)));
` + END

const ACTION = `
uniform vec2 centre, extent;
uniform float scroll, blur, dark, fade;
uniform vec3 tint, inkColour;
const vec3 BACK[10] = vec3[10](vec3(.994,.931,1.02), vec3(-.675,-.535,-.693), vec3(-.469,-.308,-.438), vec3(.557,.511,.579), vec3(.766,.462,.738), vec3(.09,.044,.078), vec3(0.,-.018,-.005), vec3(-.324,-.232,-.355), vec3(-.199,-.053,-.139), vec3(.036,.001,.024));
const vec3 FACE[10] = vec3[10](vec3(.902,.907,.886), vec3(.203,.018,.211), vec3(.145,.188,.308), vec3(-.466,-.086,-.376), vec3(-.564,-.07,-.553), vec3(-.287,-.529,-.574), vec3(.312,.117,.25), vec3(.455,-.041,.301), vec3(.312,.131,.378), vec3(.111,.356,.289));
float phone(vec2 w) { return box(w - vec2(340., 73.), vec2(601., 501.), 205., 2.45); }
float knob(vec2 w) { return pill(w - centre, extent); }
vec3 screen(vec2 w, float soft) {
  vec4 drawn = blurred(page, pageBox, w + vec2(0., scroll), soft);
  // the text thins out towards the bottom of the screen
  drawn *= 1. - fade*smoothstep(215., 575., w.y);
  return mix(wash(w, FACE), vec3(0.), dark)*(1. - drawn.a) + drawn.rgb;
}
` + START + `
  c = wash(p, BACK);
  float d = phone(p);
  vec3 shown = screen(p, 0.);
  c = mix(c, shown, cover(d, aa));
  c = mix(c, mix(vec3(1.), vec3(.8), dark), smoothstep(1.9, 0., abs(d + .9))*mix(.9, .12, dark));
  d = knob(p);
  c *= 1. - .16*shade(knob(p - vec2(2., 13.)), 24.)*(1. - cover(d, aa))*(1. - dark*.5);
  float on = cover(d, aa);
  if (on > 0.) {
    vec2 n = SLOPE(knob, p);
    float bevel = smoothstep(-24., 0., d);
    vec3 behind = screen(p - n*bevel*bevel*30., 11.);
    float light = luma(behind);
    vec3 body = tinted(tint, dark > .5 ? light*1.1 + .04 : light*1.06);
    body = mix(body, min(tint*1.18 + .1, 1.), rim(d, 2.4, n, normalize(vec2(.15, 1.)))*.75);
    vec4 words = blurred(ink, inkBox, (p - centre)*200./extent.y/2., blur);
    // light gathers round words that are still out of focus
    float halo = blurred(ink, inkBox, p - centre, blur + 9.).a*min(blur/5., 1.);
    body = mix(body, inkColour, halo*.45);
    vec3 letter = inkColour*mix(.92, 1., light);
    body = mix(body, letter, min(1., words.a*(1. + .12*blur/5.)));
    c = mix(c, body, on);
  }
` + END

const TOOLBAR = `
uniform mat3 toPhone, toGlass;
uniform float turned, pillEnd, dropX, colour, deepen, split, thread, bleed, nudge;
uniform vec2 folder, trash;
const vec3 LOW[10] = vec3[10](vec3(.929,.92,.927), vec3(-.142,-.122,-.136), vec3(-.009,-.037,-.058), vec3(.075,-.009,-.053), vec3(-.418,-.365,-.272), vec3(-.15,-.066,-.033), vec3(.057,.064,.05), vec3(-.027,.058,.119), vec3(.215,.154,.077), vec3(.073,.026,.015));
const vec3 HIGH[10] = vec3[10](vec3(.908,.896,.902), vec3(-.221,-.21,-.209), vec3(-.035,-.031,-.05), vec3(-.136,-.031,-.005), vec3(-.318,-.374,-.373), vec3(-.071,-.033,.016), vec3(.186,.127,.121), vec3(.054,.015,-.004), vec3(.132,.188,.196), vec3(.033,0.,-.027));
vec2 onto(mat3 m, vec2 p) { vec3 v = m*vec3(p, 1.); return v.xy/v.z; }
float phone(vec2 w) { return box(w - vec2(1244., -479.), vec2(1000., 1000.), 270., 2.45); }
float bar(vec2 w) { return pill(w - vec2((325. + pillEnd)*.5, 369.), vec2((pillEnd - 325.)*.5, 73.)); }
float drop(vec2 w) { return length(w - vec2(dropX, 369.)) - 74.; }
float both(vec2 w) { return melt(bar(w), drop(w), .5 + 58.*thread); }
` + START + `
  vec3 low = wash(p, LOW), high = wash(p, HIGH);
  c = mix(low, high, turned);
  vec2 w = onto(toPhone, p);
  float soft = fwidth(w.x) + 1e-4;
  float d = phone(w);
  c *= 1. - .05*shade(phone(w - vec2(-14., 30.)), 60.);
  vec3 face = mix(mix(vec3(.937, .933, .935), vec3(.857, .872, .889), smoothstep(-100., 900., w.x*.55 + w.y*.8)), vec3(.93), .12);
  vec3 plate = face;
  // what floats above throws its shadow straight down, coloured by the glass
  float far = mix(88., 64., turned);
  vec2 s = w - vec2(6., mix(26., 36., turned));
  float apart = smoothstep(dropX - 130., dropX + 10., s.x)*max(split, colour);
  float dim = shade(both(s), far);
  plate *= 1. - .145*dim*(1. - .8*apart*colour);
  plate = mix(plate, plate*vec3(1., .76, .80), dim*apart*colour*mix(.85, 1., deepen));
  c = mix(c, plate, cover(d, soft));
  c = mix(c, vec3(.985), smoothstep(2.*soft + .8, 0., abs(d + 1.))*.8);

  vec2 g = onto(toGlass, p);
  float fine = length(fwidth(g))*.75 + 1e-4;
  d = both(g);
  float on = cover(d, fine);
  vec2 n = SLOPE(both, g);
  vec3 clear = mix(face, vec3(.965), .52) + .02*smoothstep(-12., 0., d);
  // where the drop and the pill still hang together, the colour bleeds across
  float run = mix(smoothstep(dropX - 112., dropX - 24., g.x), smoothstep(-6., 6., bar(g) - drop(g)), bleed);
  vec3 pink = vec3(.925, .46, .57), red = vec3(.838, .055, .235);
  vec3 stain = mix(pink, red, deepen) * mix(1., .97, smoothstep(290., 440., g.y));
  float amount = run*colour;
  vec3 body = mix(clear, stain, amount*mix(.8, 1., deepen));
  body = mix(body, mix(vec3(1.), vec3(.93, .3, .42), amount), rim(d, 2.4, n, normalize(vec2(.2, 1.)))*mix(.95, .5, amount));
  c = mix(c, body, on);
  float stay = texture(ink, at(g - vec2(g.x > 487. ? nudge : 0., 0.), inkBox)).r;
  vec2 k = step(vec2(0.), at(g, inkBox))*step(at(g, inkBox), vec2(1.));
  float shift = dropX - 776.;
  float held = blurred(ink, inkBox, g - vec2(mix(0., dropX - 700., colour*deepen), 0.), folder.y).g;
  float bin = blurred(ink, inkBox, g - vec2(shift, 0.), trash.y).b;
  c = mix(c, vec3(.06), stay*k.x*k.y);
  c = mix(c, mix(vec3(.06), vec3(.36, .02, .1), amount*.6), held*folder.x);
  c = mix(c, vec3(1., .72, .80), bin*trash.x);
` + END

export const SHADERS: Record<TintedGlassScene, string> = {
  dialog: COMMON + DIALOG,
  clock: COMMON + CLOCK,
  wheel: COMMON + WHEEL,
  action: COMMON + ACTION,
  toolbar: COMMON + TOOLBAR,
}

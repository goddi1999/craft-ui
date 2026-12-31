type RosePhase = {
  file: string
  call: string
  /** What the panel says it is doing. */
  doing: string
  /** In seconds; the phase ends where the next one starts. */
  start: number
  code: string
}

/** The code in the panel, a short form of what is in `./stage`, by the moment it is about. */
export const ROSE_PHASES: readonly RosePhase[] = [
  {
    file: 'sheets.ts',
    call: 'stem()',
    doing: 'growing stem',
    start: 0,
    code: `function stem(along, around) {
  const y = mix(-1.95, 0.03, along)
  const bend = 0.22 * sin(0.9 * y)
  const width = 0.045 + 0.05 * smooth(-0.2, 0, y)
  return ring([bend, y], width, around)
}`,
  },
  {
    file: 'sheets.ts',
    call: 'leaf()',
    doing: 'growing leaves',
    start: 1.9,
    code: `function leaf(along, across) {
  // it climbs, tips over and hangs
  const angle = mix(0.95, -1.2, along)
  const [out, up] = walk(angle, length)
  const width = 0.22 * sin(PI * along ** 0.8)
  return place(heading, out, up, across * width)
}`,
  },
  {
    file: 'sheets.ts',
    call: 'petal()',
    doing: 'forming petals',
    start: 3,
    code: `const GOLDEN = PI * (3 - sqrt(5))

function petal(index, across, along, bloom) {
  const layer = index / (PETALS - 1)
  // the outer petals open first
  const open = smooth(0, 1, bloom * 1.4 - (1 - layer) * 0.4)
  const lean = mix(0.16 * layer, openLean, open)
  const cup = mix(0.85, 1.7 * layer, open)
  const lip = open * smooth(0.7, 1, along)
  let angle = lean + cup * (0.5 - along) + lip
  radius += sin(angle) * step
  height += cos(angle) * step
  const turn = index * GOLDEN + across * spread
  return [radius * sin(turn), height, radius * cos(turn)]
}`,
  },
  {
    file: 'lay-text.ts',
    call: 'layText()',
    doing: 'typesetting surface',
    start: 6,
    code: `for (const sheet of sheets) {
  const rows = floor(sheet.height / LEADING)
  for (let row = 0; row < rows; row++) {
    // narrow places keep every second row
    if (gap(row) < 0.75 && row % 2) continue
    walk += length(next - point)
    if (walk < ADVANCE) continue
    letters.push(text[at++], point)
  }
}`,
  },
  {
    file: 'stage.ts',
    call: 'draw()',
    doing: 'blooming',
    start: 7.6,
    code: `function draw(time) {
  const bloom = smooth(4.9, 9.8, time)
  shapePetals(bloom)
  camera.rise(smooth(5.0, 9.8, time))
  sway = 0.03 * sin(0.9 * time)
}`,
  },
  {
    file: 'shaders.ts',
    call: 'drift()',
    doing: 'releasing letters',
    start: 10,
    code: `vec3 drift(vec3 home, vec3 normal, float age) {
  // peel off, rise and fade
  vec3 push = normal * 0.3 * age;
  float rise = 0.1 * age * age;
  return home + push + wind(age) + vec3(0, rise, 0);
}`,
  },
  {
    file: 'stage.ts',
    call: 'render()',
    doing: 'rendering',
    start: 12.2,
    code: `letters.time = time
drawSheets()
drawLetters()
glow.render()
return landed(time)`,
  },
]

export type CodeLine = { text: string; phase: number; start: number; length: number }

/** Every line of the panel with the moment it is typed. */
export function toCodeLines(phases: readonly RosePhase[], duration: number): CodeLine[] {
  return phases.flatMap(({ code, start }, phase) => {
    const texts = code.split('\n')
    const end = phases[phase + 1]?.start ?? duration
    const length = (end - start) / texts.length
    return texts.map((text, index) => ({ text, phase, start: start + index * length, length }))
  })
}

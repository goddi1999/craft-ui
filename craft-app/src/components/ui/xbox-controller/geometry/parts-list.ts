export const PART_NAMES = {
  'front-shell': 'Front shell',
  sticks: 'Analog sticks',
  dpad: 'Directional pad',
  buttons: 'A · B · X · Y',
  guide: 'Guide button',
  menu: 'View · Menu',
  bumpers: 'LB · RB bumpers',
  triggers: 'LT · RT triggers',
  board: 'Main board',
  motors: 'Rumble motors',
  'back-shell': 'Back shell',
  battery: 'AA batteries',
  door: 'Battery door',
} as const

export type XboxPartId = keyof typeof PART_NAMES

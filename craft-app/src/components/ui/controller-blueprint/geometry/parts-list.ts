export const PART_NAMES = {
  'front-shell': 'Front shell',
  'back-shell': 'Back shell',
  touchpad: 'Touch pad',
  dpad: 'Directional buttons',
  buttons: 'Action buttons',
  sticks: 'Analog sticks',
  bumpers: 'L1 · R1 bumpers',
  triggers: 'L2 · R2 triggers',
  pills: 'Create · Options',
  centre: 'Home · Mute',
  board: 'Main board',
  battery: 'Battery',
  haptics: 'Haptic actuators',
} as const

export type ControllerPartId = keyof typeof PART_NAMES

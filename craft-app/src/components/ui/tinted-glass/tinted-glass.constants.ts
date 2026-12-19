/** The film is laid out on a stage of this size. Every length below is in its pixels. */
export const STAGE = { width: 1276, height: 720 } as const

/** When each scene begins, and the moment that shows it best when nothing may move. */
export const SCENES = [
  { name: 'dialog', label: 'Dialog', from: 0, still: 6 },
  { name: 'clock', label: 'Clock', from: 7.25, still: 8.2 },
  { name: 'wheel', label: 'Colour wheel', from: 14.47, still: 20.5 },
  { name: 'action', label: 'Action button', from: 21.567, still: 24.4 },
  { name: 'toolbar', label: 'Toolbar', from: 38.2, still: 42.4 },
] as const

export const FILM = 45.9

/** The clock: when a picture and its tint come in, as a hard cut. Colours are 0 to 255. */
export const CLOCK_LOOKS = [
  { from: 7.25, tint: [20, 112, 250], date: [90, 180, 235] },
  { from: 8.5, tint: [232, 98, 6], date: [214, 104, 28] },
  { from: 9.5, tint: [62, 226, 142], date: [150, 250, 190] },
  { from: 10.5, tint: [214, 226, 0], date: [244, 250, 170] },
  { from: 11.5, tint: [84, 246, 70], date: [206, 255, 120] },
  { from: 12.5, tint: [158, 0, 134], date: [226, 60, 214] },
] as const
/** The first clock is clear glass until it fills with colour. */
export const CLOCK_FILL = [7.5, 7.72] as const

/** The colours round the wheel, clockwise from the right, every 30 degrees. */
export const WHEEL = [
  [232, 176, 66], [228, 90, 73], [212, 34, 81], [188, 18, 125], [147, 19, 195], [104, 60, 236],
  [80, 131, 237], [73, 196, 200], [90, 247, 124], [172, 255, 87], [235, 255, 93], [238, 243, 73],
] as const

/** The button in the corner: one cut each. `fade` thins the page out towards its end. */
export const ACTIONS = [
  { page: 'mail', from: 21.567, tint: [27, 150, 255], ink: [190, 255, 255], dark: 0, fade: 1 },
  { page: 'photos', from: 25.217, tint: [184, 0, 176], ink: [255, 168, 255], dark: 1, fade: 0 },
  { page: 'flights', from: 29.217, tint: [248, 212, 12], ink: [255, 255, 188], dark: 0, fade: 0.95 },
  { page: 'stocks', from: 32.783, tint: [74, 214, 20], ink: [232, 255, 196], dark: 1, fade: 0 },
] as const

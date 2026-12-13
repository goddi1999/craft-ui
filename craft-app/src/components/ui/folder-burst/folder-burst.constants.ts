export const EASE_OUT = [0.23, 1, 0.32, 1] as const
export const EASE_IN_OUT = [0.77, 0, 0.175, 1] as const

export const DEFAULT_ITEMS = ['🍒', '🍋', '🫐', '🍊', '🍇', '🍓', '🥝', '🍉'] as const

/** Where each item settles, from the folder mouth: px right, px up (negative), degrees. */
export const ITEM_SPOTS = [
  { x: -40, y: -232, r: -14 },
  { x: -4, y: -296, r: 8 },
  { x: 44, y: -250, r: 18 },
  { x: -26, y: -152, r: -24 },
  { x: 24, y: -176, r: 10 },
  { x: -58, y: -318, r: -6 },
  { x: 56, y: -326, r: 12 },
  { x: 6, y: -210, r: -10 },
] as const

/** Ray angle at full spread and while shooting out, in degrees from vertical. */
export const SPREAD = 13
export const SHOT = 4

/** Each ray's colours, bottom to top; the flow loops through them. No two rays match. */
export const RAY_COLORS = [
  ['#ff2fd0', '#7a5cff', '#ffe66b', '#ff3d6e', '#c13bff', '#ff2fd0'],
  ['#ffe66b', '#ff3d6e', '#ff2fd0', '#5b7bff', '#fff7c2', '#ffe66b'],
  ['#5b7bff', '#c13bff', '#ff7a3d', '#ffe66b', '#ff2fd0', '#5b7bff'],
] as const

/** Each ray leaves from its own third of the folder mouth, this many px from the middle. */
export const RAY_ROOT = 28

export const FOLDER_CSS = `
@keyframes folder-burst-flow{from{transform:translateY(0)}to{transform:translateY(50%)}}
@keyframes folder-burst-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
[data-slot=folder-burst] [data-part=flow]{animation:folder-burst-flow 3s linear infinite}
[data-slot=folder-burst] [data-part=bob]{animation:folder-burst-float 2.4s ease-in-out infinite}
@media (prefers-reduced-motion: reduce){[data-slot=folder-burst] [data-part=flow],[data-slot=folder-burst] [data-part=bob]{animation:none}}
`

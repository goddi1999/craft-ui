// the nav row under the status bar: back chevron, and later the compact title and Follow
export const NAV_HEIGHT = 48;
// the bar turns frosted over the first few pixels of scroll, before anything is under it
export const FROST_DISTANCE = 16;
// the header text fades out over the last part of its trip under the bar
export const FADE_START = 0.15;
// how far up the header has to be under the bar before the compact title shows: just before it is gone
export const COLLAPSE_AT = 0.8;
export const MAX_BLUR = 6;

// at 30 fps the compact title is in within 3 frames with a hair of overshoot, then settles
export const POP_SPRING = {
  type: "spring",
  duration: 0.32,
  bounce: 0.22,
} as const;
// scrolling back it is gone within a frame or two
export const POP_OUT = { duration: 0.12, ease: [0.23, 1, 0.32, 1] } as const;
export const POP_FROM = "translateY(10px)";

/** Strong ease-out shared by every bar transition. */
export const STEPS_EASE = 'cubic-bezier(0.23, 1, 0.32, 1)'

/** Bar grow on mount and on week change. */
export const STEPS_BAR_MS = 700

/** Left-to-right stagger between bars on mount. */
export const STEPS_STAGGER_MS = 45

/** Headroom above the tallest day so the top bar never touches the track end. */
export const STEPS_HEADROOM = 1.08

/** Corner radius of a bar and its track, in px. Matches `rounded-xl`. */
export const STEPS_BAR_RADIUS = 12

/** A white embossed thumb, filled with the colour under it. */
export const THUMB = [
  'size-4 rounded-full border border-white shadow-[0_2px_4px_rgb(0_0_0/0.18),inset_0_0_0_1px_rgb(0_0_0/0.06)]',
  'transition-[scale] duration-150 ease-out data-[dragging]:scale-110 motion-reduce:transition-none',
].join(' ')

/** The inset hairline that keeps light colours from melting into the page. */
export const HAIRLINE =
  'pointer-events-none absolute inset-0 shadow-[inset_0_0_0_1px_rgb(0_0_0/0.06)] dark:shadow-[inset_0_0_0_1px_rgb(255_255_255/0.08)]'

export const CHECKERBOARD =
  'bg-[repeating-conic-gradient(#e6e6e6_0%_25%,#ffffff_0%_50%)] bg-[length:8px_8px] dark:bg-[repeating-conic-gradient(#3a3a3a_0%_25%,#262626_0%_50%)]'

/** Focus ring for React Aria controls (they set `data-focus-visible`). */
export const ARIA_FOCUS_RING =
  'outline-none data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring data-[focus-visible]:ring-offset-2 data-[focus-visible]:ring-offset-popover'

/** The swatch's own hairline, a touch stronger than the field's. */
export const SWATCH_EDGE =
  'shadow-[inset_0_0_0_1px_rgb(0_0_0/0.08)] dark:shadow-[inset_0_0_0_1px_rgb(255_255_255/0.1)]'

/** Fade + 0.96 scale in, quicker out, from the side facing the trigger. */
export const POPOVER = [
  'w-[248px] rounded-3xl bg-popover p-2.5 text-popover-foreground shadow-lg shadow-black/8 ring-1 ring-border outline-none',
  'data-[placement=bottom]:origin-top data-[placement=top]:origin-bottom data-[placement=left]:origin-right data-[placement=right]:origin-left',
  'data-[entering]:animate-in data-[entering]:fade-in-0 data-[entering]:zoom-in-96 data-[entering]:duration-200 data-[entering]:ease-[cubic-bezier(0.23,1,0.32,1)]',
  'data-[exiting]:animate-out data-[exiting]:fade-out-0 data-[exiting]:zoom-out-96 data-[exiting]:duration-150 data-[exiting]:ease-out',
  'motion-reduce:data-[entering]:zoom-in-100 motion-reduce:data-[exiting]:zoom-out-100',
].join(' ')

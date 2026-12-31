/**
 * Frosted glass: what is behind it shows through, softly. It is dark in a dark theme. A bent
 * surface has no blur, and its strips would show through each other: there it is solid.
 */
export const GLASS =
  'bg-background/50 text-foreground shadow-sm ring-1 ring-foreground/10 backdrop-blur-2xl backdrop-saturate-150 in-data-bent:bg-[color-mix(in_oklab,var(--foreground)_16%,var(--background))] in-data-bent:shadow-none in-data-bent:ring-0'
export const ROUND =
  'relative isolate grid size-9 shrink-0 place-items-center rounded-full outline-none transition-[background-color,scale] duration-150 hover:bg-foreground/5 focus-visible:ring-2 focus-visible:ring-ring active:scale-95 [&>svg]:size-4'

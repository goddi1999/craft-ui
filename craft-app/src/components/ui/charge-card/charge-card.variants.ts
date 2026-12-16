import { cva } from 'class-variance-authority'

export const cardVariants = cva(
  [
    // always dark, in either theme: the light needs something to shine on
    'dark relative isolate flex max-w-full flex-col justify-between overflow-hidden rounded-[3.25rem] bg-card text-foreground ring-1 ring-foreground/8 ring-inset',
    'supports-[corner-shape:squircle]:rounded-[5rem] supports-[corner-shape:squircle]:[corner-shape:squircle]',
  ],
  {
    variants: {
      orientation: {
        horizontal: 'aspect-square w-80 p-9',
        vertical: 'aspect-[8/15] w-64 gap-6 p-9',
      },
    },
  },
)

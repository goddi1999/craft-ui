import { cva } from 'class-variance-authority'

export const buddyAvatarVariants = cva(
  'relative inline-block shrink-0 transition-colors duration-200 ease-out',
  {
    variants: {
      size: {
        sm: 'size-8',
        md: 'size-12',
        lg: 'size-20',
        xl: 'size-40',
      },
      shape: {
        circle: 'rounded-full',
        rounded: 'rounded-[22%]',
      },
      /** Without a background there is no edge to cut the head off at. */
      background: {
        true: 'overflow-hidden',
        false: '',
      },
    },
    defaultVariants: { size: 'md', shape: 'circle', background: true },
  },
)

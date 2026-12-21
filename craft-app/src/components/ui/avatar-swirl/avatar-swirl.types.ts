import type { ComponentProps } from 'react'

export type AvatarSwirlPhoto = {
  src: string
  /** Leave it empty when the names are written next to the group. */
  alt: string
}

export type AvatarSwirlProps = Omit<ComponentProps<'div'>, 'children'> & {
  /** The photo in the middle. It never moves. */
  center?: AvatarSwirlPhoto
  /** The photos that fly in, in landing order. Six fill the ring like in the reference. */
  photos?: readonly AvatarSwirlPhoto[]
  /** Px width of the centre photo; everything else scales with it. */
  size?: number
  /** Degrees a second the ring keeps turning once everyone has landed, 0 to stop it. */
  drift?: number
}

/** Where one photo is drawn: offsets in percent of its own width, the rest as CSS values. */
export type SwirlPose = {
  x: number
  y: number
  scale: number
  /** Blur in units of the photo's own width. */
  blur: number
  opacity: number
}

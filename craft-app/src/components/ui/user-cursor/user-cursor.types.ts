import type { ComponentProps, ReactNode } from 'react'

import type { USER_CURSOR_COLORS } from './user-cursor.constants'

export type UserCursorColor = keyof typeof USER_CURSOR_COLORS

export type UserCursorLabelColor = 'white' | UserCursorColor

export type UserCursorSpring = {
  stiffness: number
  damping: number
  mass: number
}

export type UserCursorTrigger = 'hover' | 'always'

export type UserCursorProps = Omit<ComponentProps<'div'>, 'color'> & {
  /** Text in the name tag. @default 'Sophie' */
  name?: string
  /** Arrow and tag colour. @default 'orange' */
  color?: UserCursorColor
  /** Tag text colour. @default 'white' */
  labelTextColor?: UserCursorLabelColor
  /** `hover` shows the cursor while the pointer is inside; `always` leaves it parked where it was. @default 'hover' */
  trigger?: UserCursorTrigger
  /** Show the name tag. @default true */
  showLabel?: boolean
  /** Hide the system cursor inside. @default true */
  hideNativeCursor?: boolean
  /** Turn the arrow to face the way it moves, and tip the tag up or down. @default true */
  directionalTilt?: boolean
  /** Arrow box in px. @default 28 */
  size?: number
  /** Resting angle of the arrow in degrees. @default -14 */
  tilt?: number
  /** Scale while the pointer is pressed. @default 0.92 */
  pressScale?: number
  /** Largest tag tilt in degrees. @default 8 */
  labelTiltStrength?: number
  /** Spring for the arrow. @default { stiffness: 380, damping: 32, mass: 0.6 } */
  cursorSpring?: UserCursorSpring
  /** Spring for the tag, softer so it trails. @default { stiffness: 220, damping: 26, mass: 0.7 } */
  labelSpring?: UserCursorSpring
  children?: ReactNode
}

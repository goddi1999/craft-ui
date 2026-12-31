import type { BrowserCamera } from './vision-browser.cameras'
import type { LucideIcon } from 'lucide-react'
import type { ComponentProps, ReactNode } from 'react'

export type VisionBrowserView = {
  /** What `open` and `defaultView` call it. */
  value: string
  label: string
  /** Shown in the bar while the view is open. */
  address?: string
  /**
   * Gives the view a tab beside the window and a place in the column of pages, in this order.
   * Without one it is only reached from inside.
   */
  icon?: LucideIcon
  content: ReactNode
}

export type VisionBrowserProps = Omit<ComponentProps<'div'>, 'children'> & {
  /** Any component. The window rounds its corners and scrolls it. */
  children?: ReactNode
  /** Several pages instead of `children`, with a tab for each. */
  views?: VisionBrowserView[]
  /** @default the first view */
  defaultView?: string
  onViewChange?: (view: string) => void
  /** Address for `children`, and for views without their own. @default 'example.com' */
  address?: string
  /** From where the browser is seen. `tv` fills its place like a film. @default 'front' */
  camera?: BrowserCamera
  /** Count it up to play the opening: it rises, and the page clears like water. @default 0 */
  opens?: number
  /** Turn of the whole browser in degrees. 0 faces the viewer. @default the camera's */
  angle?: number
  /** How far it bends around the viewer, in degrees from edge to edge. 0 is flat. @default the camera's */
  curve?: number
  /** Hides the bar above the window. @default true */
  showBar?: boolean
}

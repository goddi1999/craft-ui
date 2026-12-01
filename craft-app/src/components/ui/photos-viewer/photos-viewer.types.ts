/** One photo in the viewer. */
export type PhotosViewerPhoto = {
  src: string
  alt: string
  /** Big line in the top bar. @default 'Today' */
  title?: string
  /** Small grey line under the title, e.g. '4:38 PM'. */
  time?: string
}

/**
 * An iOS Photos single-photo screen: glass back and more buttons around a date, the photo
 * centred, a filmstrip of thumbnails, and the share / favourite · info · adjust / delete bar.
 * Press and hold (or right-click) the photo for the copy menu.
 */
export type PhotosViewerProps = {
  photos: readonly PhotosViewerPhoto[]
  /** Photo showing first. @default 0 */
  defaultIndex?: number
  /** Labels in the press-and-hold menu. @default ['Paste', 'Add Sticker', 'Share…'] */
  menuItems?: readonly string[]
  /** Called with the label of the menu item that was picked. */
  onMenuSelect?: (label: string, index: number) => void
  onBack?: () => void
  onShare?: (index: number) => void
  onInfo?: (index: number) => void
  onAdjust?: (index: number) => void
  onDelete?: (index: number) => void
  className?: string
}

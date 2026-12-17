import { cn } from '@/lib/utils'

import type { BookmarkCollectCardProps } from './bookmark-collect.types'
import { useBookmarkCollectSlot } from './use-bookmark-collect-slot'

/** One card of `BookmarkCollect`. Takes the shape of whatever slot it lands in. */
export function BookmarkCollectCard({
  contentWidth,
  className,
  style,
  children,
  ...props
}: BookmarkCollectCardProps) {
  const slot = useBookmarkCollectSlot()
  const width = contentWidth ?? slot.width
  const scale = slot.width / width
  const height = slot.height / scale

  return (
    <div
      data-slot="bookmark-collect-card"
      className={cn('origin-top-left overflow-hidden', className)}
      style={{ ...style, width, height, transform: scale === 1 ? undefined : `scale(${scale})` }}
      {...props}
    >
      {typeof children === 'function' ? children({ width, height }) : children}
    </div>
  )
}

import { useRef, useState } from 'react'

import { cn } from '@/lib/utils'

import { SHOW_ALL } from './masonry-gallery.constants'
import { MasonryCard, MasonrySkeleton } from './masonry-gallery-parts'
import type { MasonryGalleryProps } from './masonry-gallery.types'
import { columnCount, distribute } from './masonry-gallery.utils'
import { useElementWidth } from './use-element-width'
import { useInfiniteLoad } from './use-infinite-load'

/**
 * A Pinterest-style masonry feed: cards drop into the shortest column so the bottoms stay
 * even, and the next page is requested before the reader reaches the end, with placeholder
 * cards while it loads. Columns follow the container's width, not the viewport's.
 */
export function MasonryGallery({
  items,
  minColumnWidth = 220,
  maxColumns = 6,
  gap = 16,
  hasMore = false,
  onLoadMore,
  loadAhead = 800,
  savedIds: savedProp,
  onSavedChange,
  onItemOpen,
  onCopyLink,
  show: showProp,
  className,
  style,
  ...props
}: MasonryGalleryProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const show = { ...SHOW_ALL, ...showProp }
  const width = useElementWidth(rootRef)
  const [savedState, setSavedState] = useState<ReadonlySet<string>>(() => new Set())
  const saved = savedProp ?? savedState
  const { sentinelRef, loading } = useInfiniteLoad({ hasMore, loadAhead, onLoadMore })

  const columns = width > 0 ? columnCount(width, minColumnWidth, gap, maxColumns) : 0
  const lanes = columns > 0 ? distribute(items, columns) : []
  // The first index of the latest batch, so a new page staggers from its own first card.
  const [seenLength, setSeenLength] = useState(items.length)
  const [batchStart, setBatchStart] = useState(0)
  if (items.length !== seenLength) {
    setBatchStart(items.length > seenLength ? seenLength : 0)
    setSeenLength(items.length)
  }
  const order = new Map(items.map((item, index) => [item.id, index]))

  const handleToggleSave = (id: string) => {
    const next = !saved.has(id)
    if (savedProp === undefined) {
      setSavedState((current) => {
        const updated = new Set(current)
        if (next) updated.add(id)
        else updated.delete(id)
        return updated
      })
    }
    onSavedChange?.(id, next)
  }

  return (
    <div
      ref={rootRef}
      data-slot="masonry-gallery"
      aria-busy={loading}
      className={cn('w-full', className)}
      style={style}
      {...props}
    >
      <div className="flex items-start" style={{ gap }}>
        {lanes.map((lane, laneIndex) => (
          <div key={laneIndex} className="flex min-w-0 flex-1 flex-col" style={{ gap }}>
            {lane.map((item) => (
              <MasonryCard
                key={item.id}
                item={item}
                saved={saved.has(item.id)}
                show={show}
                enterIndex={Math.max(0, (order.get(item.id) ?? 0) - batchStart)}
                onToggleSave={() => handleToggleSave(item.id)}
                onOpen={onItemOpen ? () => onItemOpen(item) : undefined}
                onCopyLink={onCopyLink ? () => onCopyLink(item) : undefined}
              />
            ))}
            {loading ? <MasonrySkeleton lane={laneIndex} /> : null}
          </div>
        ))}
      </div>

      <div ref={sentinelRef} aria-hidden className="h-px" />
      <p role="status" className="py-6 text-center text-xs text-muted-foreground">
        {loading ? 'Loading more…' : !hasMore && items.length > 0 ? 'You’re all caught up' : ''}
      </p>
    </div>
  )
}

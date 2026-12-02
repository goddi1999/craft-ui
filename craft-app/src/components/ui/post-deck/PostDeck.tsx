import { useReducedMotion } from 'motion/react'
import { useId, useMemo, useRef, useState, type KeyboardEvent } from 'react'

import { cn } from '@/lib/utils'

import { THEMES } from './post-deck.constants'
import { DeckCard, ListView, Timeline, ViewToggle } from './post-deck-parts'
import type { PostDeckProps } from './post-deck.types'
import { formatLong, timelineStops } from './post-deck.utils'
import { usePostDeck } from './use-post-deck'

/**
 * Blog posts as a deck of cards in perspective. Scroll, use the arrow keys or drag the
 * timeline to move through it; click a card behind to bring it forward. The toggle switches
 * to a list where hovering a row floats its image beside the cursor.
 */
export function PostDeck({
  posts,
  defaultIndex = 0,
  defaultView = 'stack',
  theme = 'light',
  onOpen,
  onIndexChange,
  hint = 'Scroll or drag timeline',
  className,
  style,
  ...props
}: PostDeckProps) {
  const reduced = useReducedMotion() ?? false
  const palette = THEMES[theme]
  const [view, setView] = useState(defaultView)
  const stageRef = useRef<HTMLDivElement>(null)
  const liveId = useId()

  const { position, index, go, last } = usePostDeck({
    count: posts.length,
    defaultIndex,
    reduced,
    wheelTarget: stageRef,
    wheelActive: view === 'stack',
    onIndexChange,
  })

  // 0 at the oldest post (top of the timeline), 1 at the newest
  const stops = useMemo(() => timelineStops(posts.map((post) => post.date)), [posts])

  const open = (i: number) => {
    const post = posts[i]
    if (post) onOpen?.(post, i)
  }

  const pick = (i: number) => (i === index ? open(i) : go(i))

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (view !== 'stack' || event.target !== event.currentTarget) return
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      open(index)
      return
    }
    const moves: Record<string, number> = {
      ArrowDown: index + 1,
      PageDown: index + 1,
      ArrowUp: index - 1,
      PageUp: index - 1,
      Home: 0,
      End: last,
    }
    if (!(event.key in moves)) return
    event.preventDefault()
    go(moves[event.key])
  }

  const current = posts[index]
  if (!current) return null

  return (
    <section
      data-slot="post-deck"
      aria-label="Posts"
      className={cn(
        'relative aspect-[1400/918] w-full overflow-hidden font-sans [container-type:inline-size]',
        className,
      )}
      style={{ backgroundColor: palette.page, colorScheme: theme, ...style }}
      {...props}
    >
      <ViewToggle view={view} theme={palette} onChange={setView} />

      {view === 'stack' ? (
        <div
          ref={stageRef}
          role="group"
          aria-roledescription="post deck"
          aria-label="Post deck"
          aria-describedby={liveId}
          tabIndex={0}
          onKeyDown={onKeyDown}
          className="absolute inset-0 outline-none focus-visible:ring-2 focus-visible:ring-inset"
          style={{ ['--tw-ring-color' as string]: '#e2561b' }}
        >
          {posts.map((post, i) => (
            <DeckCard
              key={post.id}
              post={post}
              index={i}
              active={i === index}
              position={position}
              theme={palette}
              onPick={pick}
            />
          ))}

          <Timeline
            posts={posts}
            stops={stops}
            index={index}
            position={position}
            theme={palette}
            onScrub={go}
          />

          <p
            className="absolute bottom-[3.6cqw] left-[2.7cqw] m-0 text-[1cqw]"
            style={{ color: palette.faint }}
          >
            {hint}
          </p>
          <p id={liveId} className="sr-only" aria-live="polite">
            {`${current.title}, ${formatLong(current.date)}. Post ${index + 1} of ${posts.length}.`}
          </p>
        </div>
      ) : (
        <ListView posts={posts} index={index} theme={palette} reduced={reduced} onOpen={open} />
      )}
    </section>
  )
}

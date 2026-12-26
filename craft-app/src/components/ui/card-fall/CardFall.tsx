import { useMemo, useRef } from 'react'

import { cn } from '@/lib/utils'

import type { CardFallProps } from './card-fall.types'
import { fillCards } from './card-fall.utils'
import { useCardFall, type CardFallRefs } from './use-card-fall'

const HEADLINE =
  'text-[13cqw] leading-[1.1] font-semibold tracking-[-0.04em] @min-[640px]/card-fall:text-[min(6.5rem,8.6cqw,12.5cqh)]'

export function CardFall({
  images,
  title,
  word,
  lead,
  actions,
  drift = true,
  speed = 1,
  tilt = 1,
  children,
  className,
  ...props
}: CardFallProps) {
  const root = useRef<HTMLElement>(null)
  const hero = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const wordRef = useRef<HTMLSpanElement>(null)
  const sheet = useRef<HTMLDivElement>(null)
  const grid = useRef<HTMLUListElement>(null)
  const refs = useMemo<CardFallRefs>(() => ({ root, hero, stage, word: wordRef, sheet, grid }), [])
  const motion = useMemo(() => ({ drift, speed, tilt }), [drift, speed, tilt])

  const cards = fillCards(images)
  useCardFall(refs, cards.length, motion)

  return (
    <section
      {...props}
      ref={root}
      data-slot="card-fall"
      className={cn(
        '@container/card-fall relative isolate w-full overflow-x-clip bg-background text-foreground',
        className,
      )}
    >
      <div
        ref={hero}
        data-slot="card-fall-hero"
        className="@container-size relative flex h-(--card-fall-height,100svh) min-h-120 flex-col"
      >
        <div className="relative flex flex-col items-center px-5 pt-[12cqh] text-center @min-[640px]/card-fall:pt-[19cqh]">
          <h2 className={HEADLINE}>
            {title}
            <br />
            <span ref={wordRef} className="inline-block whitespace-nowrap">
              {word}
            </span>
          </h2>
          {lead ? (
            <p className="mt-4 max-w-md text-base text-pretty text-muted-foreground">{lead}</p>
          ) : null}
          {actions ? (
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">{actions}</div>
          ) : null}
        </div>
        <div
          ref={stage}
          aria-hidden="true"
          className="pointer-events-none min-h-0 flex-1 @min-[640px]/card-fall:absolute @min-[640px]/card-fall:inset-0"
        />
      </div>

      <div className="mx-auto w-full max-w-[1440px] px-5 pb-8 @min-[640px]/card-fall:px-8">
        {children}
        <ul
          ref={grid}
          data-slot="card-fall-grid"
          className="relative grid grid-cols-1 gap-6 @min-[640px]/card-fall:grid-cols-2 @min-[768px]/card-fall:grid-cols-3"
        >
          {cards.map(({ src, alt, caption, position }, index) => {
            const repeated = index >= images.length
            return (
              <li key={index} aria-hidden={repeated || undefined} className="min-w-0">
                <div
                  data-slot="card-fall-card"
                  className="relative aspect-[16/10] overflow-hidden rounded-lg bg-muted"
                >
                  <img
                    src={src}
                    alt={repeated ? '' : alt}
                    decoding="async"
                    draggable={false}
                    style={{ objectPosition: position }}
                    className="size-full object-cover"
                  />
                </div>
                {caption ? <p className="mt-3 truncate text-sm font-medium">{caption}</p> : null}
              </li>
            )
          })}
        </ul>
      </div>

      <div
        ref={sheet}
        data-slot="card-fall-sheet"
        aria-hidden="true"
        className={cn(
          'pointer-events-none invisible absolute top-0 left-0 z-10 grid place-items-center overflow-hidden rounded-lg',
          HEADLINE,
        )}
      >
        <div className="absolute inset-0 bg-muted" />
        <span className="relative whitespace-nowrap">{word}</span>
      </div>
    </section>
  )
}

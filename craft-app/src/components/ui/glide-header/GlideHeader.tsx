import { animate, useMotionValue, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'

import { cn } from '@/lib/utils'

import { GLIDE, INSTANT, POSITION } from './glide-header.constants'
import { GlideBack, GlideItem, GlidePill } from './glide-header-parts'
import type { GlideHeaderPage, GlideHeaderProps } from './glide-header.types'

/**
 * A header for three pages side by side. Tap the icon at either edge and it glides to the
 * centre to become the title, while the middle pill slides out the other way and a back
 * chevron takes its place at the far edge.
 */
export function GlideHeader({
  start,
  end,
  options,
  option,
  onOptionChange,
  page,
  defaultPage = 'home',
  onPageChange,
  className,
  ...props
}: GlideHeaderProps) {
  const instant = useReducedMotion() === true
  const [innerPage, setInnerPage] = useState(defaultPage)
  const [innerOption, setInnerOption] = useState(options[0])
  const current = page ?? innerPage
  const picked = option ?? innerOption

  // one value moves every part, so they can never drift out of step
  const position = useMotionValue(POSITION[current])
  useEffect(() => {
    const controls = animate(position, POSITION[current], instant ? INSTANT : GLIDE)
    return () => controls.stop()
  }, [current, instant, position])

  const startRef = useRef<HTMLButtonElement>(null)
  const endRef = useRef<HTMLButtonElement>(null)
  const startBackRef = useRef<HTMLButtonElement>(null)
  const endBackRef = useRef<HTMLButtonElement>(null)

  // the button that was pressed goes away, so focus moves to the one that undoes it
  const focusNext = useRef<HTMLButtonElement | null>(null)
  useEffect(() => {
    focusNext.current?.focus({ preventScroll: true })
    focusNext.current = null
  }, [current])

  const handlePage = (next: GlideHeaderPage, focus: HTMLButtonElement | null) => {
    if (next === current) return
    focusNext.current = focus
    setInnerPage(next)
    onPageChange?.(next)
  }

  const handleOption = (next: string) => {
    setInnerOption(next)
    onOptionChange?.(next)
  }

  return (
    <header
      {...props}
      data-slot="glide-header"
      data-page={current}
      className={cn(
        '@container relative flex h-14 w-full items-center overflow-hidden text-foreground',
        className,
      )}
    >
      <GlideItem
        ref={startRef}
        item={start}
        side={-1}
        position={position}
        open={current === 'start'}
        gone={current === 'end'}
        onOpen={() => handlePage('start', startBackRef.current)}
      />
      <GlideBack
        ref={endBackRef}
        side={1}
        position={position}
        open={current === 'end'}
        label={picked}
        onBack={() => handlePage('home', endRef.current)}
      />
      <GlidePill
        position={position}
        open={current === 'home'}
        options={options}
        option={picked}
        onOptionChange={handleOption}
      />
      <GlideBack
        ref={startBackRef}
        side={-1}
        position={position}
        open={current === 'start'}
        label={picked}
        onBack={() => handlePage('home', startRef.current)}
      />
      <GlideItem
        ref={endRef}
        item={end}
        side={1}
        position={position}
        open={current === 'end'}
        gone={current === 'start'}
        onOpen={() => handlePage('end', endBackRef.current)}
      />
    </header>
  )
}

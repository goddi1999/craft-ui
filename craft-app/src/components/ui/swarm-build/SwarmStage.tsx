import type { FocusEvent, KeyboardEvent } from 'react'

import { cn } from '@/lib/utils'

import './swarm-build.css'
import { CREW } from './swarm-build.constants'
import type { SwarmStageProps } from './swarm-build.types'
import { SwarmCrew } from './SwarmCrew'
import { SwarmHud } from './SwarmHud'
import { useSwarmBuild } from './use-swarm-build'

/**
 * Empties the page inside it and lets a crew of multiplayer cursors build it again: boxes are
 * dragged out, text is typed, repeated cards are copied and corrected. Mark the parts with
 * `data-swarm`; everything you can see needs a mark, or sits in a marked `text` or `media` part.
 */
export function SwarmStage({
  build = true,
  speed = 1,
  crew = CREW,
  cursor = 'named',
  flock = false,
  controls = true,
  mark,
  playKey = 0,
  onBuilt,
  className,
  children,
  onKeyDown,
  ...props
}: SwarmStageProps) {
  const { contentRef, copiesRef, canvasRef, markRef, crewRef, progress, isOn, finish, replay } =
    useSwarmBuild({
      build,
      speed,
      crew,
      flock,
      playKey,
      onBuilt,
    })
  const isBuilding = isOn && progress.phase !== 'done'

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event)
    if (event.key === 'Escape') finish()
  }
  // Somebody who tabs into the page wants to use it, not to wait for it.
  const handleFocus = (event: FocusEvent<HTMLDivElement>) => {
    if (event.target.matches(':focus-visible')) finish()
  }

  return (
    <div
      data-slot="swarm-stage"
      className={cn('relative isolate', className)}
      onKeyDown={handleKeyDown}
      {...props}
    >
      <div
        ref={contentRef}
        className="rounded-[inherit]"
        aria-busy={isBuilding}
        onFocus={handleFocus}
      >
        {children}
      </div>
      <div ref={copiesRef} aria-hidden inert className="pointer-events-none absolute inset-0" />
      {mark ? (
        <div
          ref={markRef}
          aria-hidden
          data-shown={isOn && (progress.phase === 'waiting' || progress.phase === 'gathering')}
          className="pointer-events-none absolute top-1/2 left-1/2 -translate-1/2 scale-90 opacity-0 transition-[opacity,scale] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] data-[shown=true]:scale-100 data-[shown=true]:opacity-100"
        >
          {mark}
        </div>
      ) : null}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-10 overflow-clip rounded-[inherit]"
      >
        <canvas ref={canvasRef} className="absolute top-0 left-0 block w-full" />
        {isOn && cursor === 'named' ? <SwarmCrew ref={crewRef} size={crew} /> : null}
      </div>
      {controls && isOn ? <SwarmHud progress={progress} onSkip={finish} onReplay={replay} /> : null}
    </div>
  )
}

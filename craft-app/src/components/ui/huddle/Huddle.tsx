import { Mic, MicOff } from 'lucide-react'
import { AnimatePresence, MotionConfig } from 'motion/react'

import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

import './huddle.css'
import { HuddleSeat } from './HuddleSeat'
import type { HuddleProps } from './huddle.types'

/**
 * A voice room. Join and you pop in beside the others, who move over to make room; a sound wave
 * plays on whoever is talking. Who is in, muted and talking is up to the caller.
 */
export function Huddle({
  people,
  you,
  joined,
  onJoinedChange,
  muted,
  onMutedChange,
  speaking,
  title = 'Huddle',
  actions,
  className,
  ...props
}: HuddleProps) {
  const seats = joined ? [...people, you] : people
  const room = seats.map(({ id }) => id).join()

  return (
    <MotionConfig reducedMotion="user">
      <section
        aria-label={title}
        {...props}
        data-slot="huddle"
        data-live={joined || undefined}
        className={cn(
          'flex w-75 max-w-full flex-col gap-5 rounded-3xl border bg-card p-5 text-card-foreground shadow-sm',
          className,
        )}
      >
        <h3 className="text-sm font-medium">{title}</h3>

        <ul className="flex flex-wrap justify-center gap-y-3">
          <AnimatePresence initial={false} mode="popLayout">
            {seats.map((person) => {
              const silent = person.id === you.id && muted
              return (
                <HuddleSeat
                  key={person.id}
                  person={person}
                  room={room}
                  muted={silent}
                  talking={joined && !silent && person.id === speaking}
                />
              )
            })}
          </AnimatePresence>
        </ul>

        <div className="flex gap-2">
          {joined && (
            <>
              <Button
                type="button"
                size="icon-lg"
                variant={muted ? 'destructive' : 'secondary'}
                aria-label="Mute"
                aria-pressed={muted}
                className="animate-in rounded-full duration-200 fade-in zoom-in-75 motion-reduce:animate-none"
                onClick={() => onMutedChange(!muted)}
              >
                {muted ? <MicOff /> : <Mic />}
              </Button>
              {actions}
            </>
          )}
          <Button
            type="button"
            size="lg"
            variant={joined ? 'secondary' : 'default'}
            className="flex-1 rounded-full"
            onClick={() => onJoinedChange(!joined)}
          >
            {joined ? 'Leave' : 'Join huddle'}
          </Button>
        </div>
      </section>
    </MotionConfig>
  )
}

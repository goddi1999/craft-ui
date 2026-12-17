import { MicOff } from 'lucide-react'
import { motion } from 'motion/react'
import type { Ref } from 'react'

import { Avatar, AvatarImage } from '@/components/ui/avatar'

import type { HuddlePerson } from './huddle.types'

const POP = { type: 'spring', stiffness: 500, damping: 18 } as const
const GONE = { opacity: 0, scale: 0.4 }

type HuddleSeatProps = {
  person: HuddlePerson
  talking: boolean
  muted: boolean
  /** Changes when somebody comes or goes: only then does the row move over. */
  room: string
  ref?: Ref<HTMLLIElement>
}

export function HuddleSeat({ person, talking, muted, room, ref }: HuddleSeatProps) {
  return (
    <motion.li
      ref={ref}
      layout
      layoutDependency={room}
      data-slot="huddle-seat"
      data-talking={talking || undefined}
      className="flex w-16 flex-col items-center gap-2"
      initial={GONE}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ ...GONE, transition: { duration: 0.16 } }}
      transition={POP}
    >
      <span className="relative">
        <Avatar className="data-[size=default]:size-13">
          {person.image ? (
            <AvatarImage src={person.image} alt="" draggable={false} className="object-cover" />
          ) : (
            <span className="size-full bg-[radial-gradient(circle_at_30%_25%,oklch(var(--oklch-orange)),oklch(var(--oklch-pink))_70%)]" />
          )}
        </Avatar>
        {talking && (
          <span
            data-slot="huddle-wave"
            aria-hidden
            className="absolute inset-0 flex animate-in items-center justify-center gap-0.75 rounded-full bg-black/35 duration-200 fade-in"
          >
            {[0, 1, 2, 3].map((bar) => (
              <i key={bar} className="h-4.5 w-0.75 rounded-full bg-white" />
            ))}
          </span>
        )}
        {muted && (
          <span
            aria-hidden
            className="absolute -right-1 -bottom-1 grid size-5 animate-in place-items-center rounded-full bg-destructive text-white ring-2 ring-card duration-200 zoom-in-50 fade-in"
          >
            <MicOff className="size-3" />
          </span>
        )}
      </span>
      <span className="max-w-full truncate text-xs text-muted-foreground">
        {person.name}
        {talking && <span className="sr-only">, talking</span>}
        {muted && <span className="sr-only">, muted</span>}
      </span>
    </motion.li>
  )
}

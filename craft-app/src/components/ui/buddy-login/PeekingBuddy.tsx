import { motion } from 'motion/react'
import { useEffect, useState } from 'react'

import { BuddyAvatar, type GazePoint } from '@/components/ui/buddy-avatar'
import { cn } from '@/lib/utils'

import { LEAP, MOOD_FACES, NOTICE_MS, OUT_SPRING, REACH, STAGGER } from './buddy-login.constants'
import type { CrowdMood, LoginBuddy } from './buddy-login.types'

type PeekingBuddyProps = {
  buddy: LoginBuddy
  index: number
  mood: CrowdMood
  /** Where it looks instead of at the mouse. */
  lookAt?: GazePoint
  reduced: boolean
}

/** Not all of them notice at the same moment. */
function useNoticed(mood: CrowdMood, index: number) {
  const [noticed, setNoticed] = useState(mood)
  useEffect(() => {
    // a fixed but uneven delay for each, up to NOTICE_MS
    const timer = window.setTimeout(() => setNoticed(mood), ((index * 7) % 10) * (NOTICE_MS / 9))
    return () => window.clearTimeout(timer)
  }, [mood, index])
  return noticed
}

/**
 * One of the crowd. The outer box spans the card, so percentages in its transform are the card's
 * own: it starts behind the card, comes out to its place, and ducks or leaps from there.
 */
export function PeekingBuddy({ buddy, index, mood, lookAt, reduced }: PeekingBuddyProps) {
  const noticed = useNoticed(mood, index)
  const [arrived, setArrived] = useState(reduced)
  const peeks = noticed === 'polite' && buddy.peeks === true
  const keepsFace = noticed === 'watching' || peeks
  const faces = noticed === 'watching' ? [] : MOOD_FACES[noticed]
  const expression = keepsFace ? buddy.expression : faces[index % faces.length]
  // it cheers, sleeps or yawns by itself; otherwise it looks at something
  const absorbed = noticed === 'cheering' || expression === 'sleep'

  const place = (reach: number) =>
    `translate(${((buddy.x - 50) * reach).toFixed(2)}%, ${((buddy.y - 50) * reach).toFixed(2)}%)`
  const leaps = noticed === 'cheering' && !reduced
  const ducks = noticed === 'polite' && !reduced

  return (
    <motion.div
      data-slot="buddy-login-buddy"
      className="pointer-events-none absolute inset-0 grid place-items-center"
      initial={{ transform: place(reduced ? REACH.out : REACH.hidden), opacity: 0 }}
      animate={{
        transform: leaps
          ? [place(REACH.out), place(REACH.leap), place(REACH.out)]
          : place(ducks ? REACH.ducked : REACH.out),
        opacity: 1,
      }}
      transition={leaps ? LEAP : { ...OUT_SPRING, delay: arrived ? 0 : index * STAGGER }}
      onAnimationComplete={() => setArrived(true)}
    >
      <BuddyAvatar
        label=""
        background={false}
        expression={expression}
        color={buddy.color}
        skin={buddy.skin}
        motion={absorbed ? 'mood' : 'follow'}
        lookAt={lookAt}
        className={cn(buddy.far && 'blur-[1.5px]')}
        style={{ width: buddy.size, height: buddy.size, rotate: `${buddy.lean ?? 0}deg` }}
      />
    </motion.div>
  )
}

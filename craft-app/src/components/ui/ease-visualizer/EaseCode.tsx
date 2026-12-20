import { Check, Copy } from 'lucide-react'
import { useState } from 'react'

import { DISTANCE, DURATIONS } from './ease-visualizer.constants'
import type { EaseDuration } from './ease-visualizer.types'

type EaseCodeProps = {
  ease: string
  duration: EaseDuration
  onDurationChange: (duration: EaseDuration) => void
}

/** The tween as code, ready to copy. The duration can be changed right in the line. */
export function EaseCode({ ease, duration, onDurationChange }: EaseCodeProps) {
  const [copied, setCopied] = useState(false)
  const code = `gsap.to(target, {\n  duration: ${duration},\n  ease: "${ease}",\n  y: ${DISTANCE}\n});`

  const copy = async () => {
    await navigator.clipboard.writeText(code)
    setCopied(true)
    setTimeout(() => setCopied(false), 1200)
  }

  return (
    <div className="relative rounded-xl bg-foreground/[0.04] p-5 font-mono text-sm leading-7 ring-1 ring-foreground/8 ring-inset">
      <button
        type="button"
        onClick={copy}
        aria-label={copied ? 'Copied' : 'Copy code'}
        className="absolute top-3 right-3 grid size-8 place-items-center rounded-md text-muted-foreground outline-none transition-[color,scale] duration-150 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring active:scale-95"
      >
        {copied ? <Check aria-hidden className="size-4" /> : <Copy aria-hidden className="size-4" />}
      </button>
      <p className="pr-8 text-muted-foreground">{'// click to modify the underlined values'}</p>
      <p>
        gsap<span className="text-[#0ae448]">.to</span>(target, {'{'}
      </p>
      <p className="pl-4">
        duration:{' '}
        <label className="relative text-[#c27aff] underline underline-offset-2">
          {duration}
          <select
            aria-label="Duration in seconds"
            value={duration}
            onChange={(event) => onDurationChange(Number(event.target.value) as EaseDuration)}
            className="absolute inset-0 cursor-pointer opacity-0"
          >
            {DURATIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>
        ,
      </p>
      <p className="pl-4 break-all">
        ease: <span className="text-[#0a9a34] dark:text-[#abff84]">"{ease}"</span>,
      </p>
      <p className="pl-4">y: {DISTANCE}</p>
      <p>{'});'}</p>
    </div>
  )
}

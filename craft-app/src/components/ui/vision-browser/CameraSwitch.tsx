import { motion, useReducedMotion } from 'motion/react'
import { useId } from 'react'

import { cn } from '@/lib/utils'

import { GLASS, ROUND } from './glass'
import { BROWSER_CAMERAS, type BrowserCamera } from './vision-browser.cameras'

/** The spot under the chosen button. It slides from the last one to the next. */
function Marker({ id }: { id: string }) {
  const isStill = useReducedMotion() === true
  return (
    <motion.span
      layoutId={id}
      aria-hidden
      transition={isStill ? { duration: 0 } : { type: 'spring', duration: 0.4, bounce: 0 }}
      className="absolute inset-0 -z-10 rounded-full bg-foreground/10"
    />
  )
}

type CameraSwitchProps = {
  value: BrowserCamera
  onChange: (camera: BrowserCamera) => void
  className?: string
}

/** One button for every place the browser can be seen from. */
export function CameraSwitch({ value, onChange, className }: CameraSwitchProps) {
  const id = useId()
  return (
    <div
      role="group"
      aria-label="Camera"
      data-slot="vision-browser-cameras"
      className={cn(GLASS, 'flex w-fit gap-1 rounded-full p-1.5', className)}
    >
      {BROWSER_CAMERAS.map(({ value: camera, label, icon: Icon }) => (
        <button
          key={camera}
          type="button"
          aria-pressed={camera === value}
          onClick={() => onChange(camera)}
          className={cn(ROUND, 'flex h-10 w-auto items-center gap-2 px-3.5 text-sm font-medium')}
        >
          {camera === value && <Marker id={id} />}
          <Icon aria-hidden />
          <span className="max-sm:sr-only">{label}</span>
        </button>
      ))}
    </div>
  )
}

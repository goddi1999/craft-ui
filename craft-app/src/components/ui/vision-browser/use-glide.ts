import { animate, useMotionValue, useReducedMotion } from 'motion/react'
import { useEffect, useState } from 'react'

import { CAMERA_SPRING } from './vision-browser.cameras'

/** Follows a number with the spring of the camera. A new target is taken up in full motion. */
export function useGlide(target: number) {
  const value = useMotionValue(target)
  const [shown, setShown] = useState(target)
  const isStill = useReducedMotion() === true

  useEffect(() => {
    const run = animate(value, target, {
      ...(isStill ? { duration: 0 } : CAMERA_SPRING),
      onUpdate: setShown,
    })
    return () => run.stop()
  }, [value, target, isStill])

  return shown
}

import { motion, type MotionStyle } from 'motion/react'
import { type ComponentProps, useEffect, useRef } from 'react'

import {
  ControllerModel,
  type ControllerModelHandle,
  type ModelFinish,
  type ModelView,
  type Pose,
} from '@/components/ui/controller-blueprint'
import { cn } from '@/lib/utils'

import { MODEL } from './controller-store.constants'

type StoreModelProps = Omit<ComponentProps<typeof motion.div>, 'children'> & {
  finish: ModelFinish
  view?: ModelView | Pose
  /** The soft shadow below it. @default true */
  grounded?: boolean
}

/**
 * The live 3D controller on a see-through layer, with its middle on the phone's top middle. The
 * layer is moved and scaled with transforms only, so the canvas never has to change its size.
 */
export function StoreModel({
  finish,
  view = 'front',
  grounded = true,
  className,
  style,
  ...props
}: StoreModelProps) {
  const model = useRef<ControllerModelHandle>(null)
  const shown = useRef(view)

  useEffect(() => {
    if (shown.current === view) return
    shown.current = view
    model.current?.goTo(view)
  }, [view])

  const box: MotionStyle = {
    width: MODEL.width,
    height: MODEL.height,
    left: '50%',
    marginLeft: MODEL.width / -2,
    top: MODEL.height / -2,
  }
  return (
    <motion.div
      data-slot="store-model"
      className={cn('absolute', className)}
      style={{ ...box, ...style }}
      {...props}
    >
      {grounded ? (
        <div
          aria-hidden
          className="absolute inset-x-[6%] bottom-[4%] h-[24%] bg-[radial-gradient(closest-side,var(--store-ground),transparent)]"
        />
      ) : null}
      <ControllerModel
        ref={model}
        finish={finish}
        defaultView={view}
        className="aspect-auto size-full"
        style={{
          background: 'none',
          // the studio is lit for a dark room; a light page asks for a brighter white
          filter: finish === 'white' ? 'brightness(var(--store-exposure))' : undefined,
        }}
      />
    </motion.div>
  )
}

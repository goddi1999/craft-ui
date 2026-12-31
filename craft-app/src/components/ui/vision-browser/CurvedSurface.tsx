import { useRef, type ReactNode } from 'react'

import { useElementSize } from '@/hooks/use-element-size'
import { cn } from '@/lib/utils'

import { useMirror } from './use-mirror'

/** Upright strips the bent surface is made of. */
const STRIPS = 12
/** Pixels each strip reaches under the next one, so that no light falls through between them. */
const OVERLAP = 0.5
/** Pixels the arc stands in front of the flat plane. Touching it, its middle would miss presses. */
const LIFT = 2

/** Where strip `index` stands on the arc. The edges come towards the viewer. */
function stripTransform(index: number, width: number, bend: number) {
  const radius = width / bend
  const angle = ((index + 0.5) / STRIPS - 0.5) * bend
  const x = radius * Math.sin(angle)
  const z = LIFT + radius * (1 - Math.cos(angle))
  return `translate3d(${x}px, 0, ${z}px) rotateY(${-angle}rad)`
}

type CurvedSurfaceProps = {
  /** Degrees from edge to edge. 0 is flat, and then the children are drawn as they are. */
  curve: number
  children: ReactNode
}

/** Bends whatever is inside around the viewer. It stays usable. */
export function CurvedSurface({ curve, children }: CurvedSurfaceProps) {
  const source = useRef<HTMLDivElement>(null)
  const strips = useRef<HTMLDivElement>(null)
  const width = useElementSize(source)?.width ?? 0
  const isCurved = curve > 0 && width > 0
  useMirror(source, strips, isCurved)

  const strip = width / STRIPS

  return (
    <div className={cn('relative', isCurved && 'transform-3d')}>
      {/* the real one stays for the keyboard and screen readers, and holds the state */}
      <div className={cn(isCurved && 'pointer-events-none opacity-0')}>
        <div ref={source}>{children}</div>
      </div>
      {isCurved && (
        <div
          ref={strips}
          data-bent
          aria-hidden
          className="pointer-events-none absolute inset-0 transform-3d **:animate-none!"
        >
          {Array.from({ length: STRIPS }, (_, index) => (
            <div
              key={index}
              data-strip
              className="absolute inset-y-0 left-1/2 [clip-path:inset(-4rem_0)] *:pointer-events-auto *:absolute *:inset-y-0 *:left-(--from) *:w-(--whole)"
              style={
                {
                  width: strip + OVERLAP,
                  marginLeft: -strip / 2,
                  transform: stripTransform(index, width, (curve * Math.PI) / 180),
                  '--from': `${-index * strip}px`,
                  '--whole': `${width}px`,
                } as React.CSSProperties
              }
            />
          ))}
        </div>
      )}
    </div>
  )
}

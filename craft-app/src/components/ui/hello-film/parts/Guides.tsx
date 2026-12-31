import { useId, type SVGProps } from 'react'

type HatchProps = SVGProps<SVGRectElement> & { step?: number; lineWidth?: number }

/** An area of slanted hairlines. */
export function Hatch({ step = 11, lineWidth = 1.2, stroke, ...props }: HatchProps) {
  const id = useId()
  const gap = step / Math.SQRT2
  return (
    <>
      <pattern id={id} width={gap} height={gap} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <path d={`M0 0V${gap}`} stroke={stroke} strokeWidth={lineWidth * 1.4} />
      </pattern>
      <rect fill={`url(#${id})`} {...props} />
    </>
  )
}

type CrossesProps = Omit<SVGProps<SVGPathElement>, 'points'> & {
  points: readonly (readonly [x: number, y: number])[]
  size: number
}

/** Small plus signs where guides meet. */
export function Crosses({ points, size, ...props }: CrossesProps) {
  const d = points
    .map(([x, y]) => `M${x - size} ${y}H${x + size}M${x} ${y - size}V${y + size}`)
    .join('')
  return <path d={d} fill="none" {...props} />
}

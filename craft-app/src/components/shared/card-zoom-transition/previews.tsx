// SVG art for the demo cards; viewBoxes keep them sharp at card and hero size alike

export function ExitPreview() {
  return (
    <svg viewBox="0 0 160 100" className="absolute inset-0 size-full" aria-hidden>
      {[60, 100].map((x, index) => (
        <g key={x}>
          <rect x={x - 14} y={52} width={28} height={10} rx={5} className="fill-white/10" />
          <text x={x} y={59} textAnchor="middle" className="fill-white/70 text-[4.5px] font-medium">
            Labels
          </text>
          <circle cx={x} cy={72} r={2.6} className={index ? 'fill-[#3b82f6]' : 'fill-white/40'} />
        </g>
      ))}
    </svg>
  )
}

export function FluidPreview() {
  return (
    <svg viewBox="0 0 160 100" className="absolute inset-0 size-full" aria-hidden>
      <g className="stroke-white/[0.06]" strokeWidth={0.4}>
        {Array.from({ length: 9 }, (_, index) => (
          <line key={index} x1={20 + index * 15} y1={12} x2={20 + index * 15} y2={88} />
        ))}
      </g>
      <rect x={20} y={12} width={120} height={76} className="fill-none stroke-white/15" strokeWidth={0.5} />
      <polyline points="20,70 48,70 104,26 140,26" className="fill-none stroke-white/80" strokeWidth={0.9} />
      <polyline points="20,78 36,78 46,60 140,60" className="fill-none stroke-white/25" strokeWidth={0.6} />
    </svg>
  )
}

export function SpringPreview() {
  return (
    <svg viewBox="0 0 160 100" className="absolute inset-0 size-full" aria-hidden>
      <path
        d="M24 74 C 52 74, 58 18, 80 22 S 100 40, 112 34 S 128 30, 136 32"
        className="fill-none stroke-white/80"
        strokeWidth={0.9}
      />
      <line x1={24} y1={32} x2={136} y2={32} className="stroke-white/15" strokeDasharray="2 2" strokeWidth={0.5} />
      <circle cx={136} cy={32} r={2.4} className="fill-[#3b82f6]" />
    </svg>
  )
}

export function FocusPreview() {
  return (
    <svg viewBox="0 0 160 100" className="absolute inset-0 size-full" aria-hidden>
      <rect x={50} y={40} width={60} height={20} rx={6} className="fill-white/10" />
      <rect x={47} y={37} width={66} height={26} rx={8.5} className="fill-none stroke-[#3b82f6]" strokeWidth={1.2} />
      <text x={80} y={52.5} textAnchor="middle" className="fill-white/75 text-[6px] font-medium">
        Continue
      </text>
    </svg>
  )
}

export function CounterPreview() {
  return (
    <svg viewBox="0 0 160 100" className="absolute inset-0 size-full" aria-hidden>
      <rect x={58} y={40} width={44} height={20} rx={4} className="fill-none stroke-[#3b82f6]" strokeWidth={0.9} />
      <text x={67} y={53} textAnchor="middle" className="fill-white/60 text-[8px]">
        −
      </text>
      <text x={80} y={54} textAnchor="middle" className="fill-white text-[10px] font-semibold">
        2
      </text>
      <text x={93} y={53} textAnchor="middle" className="fill-white/60 text-[8px]">
        +
      </text>
    </svg>
  )
}

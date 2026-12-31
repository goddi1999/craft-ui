import { cn } from '@/lib/utils'

/** The bars of a voice message, in the colour of the text. */
export function Waveform({ levels, className }: { levels: readonly number[]; className?: string }) {
  return (
    <span aria-hidden className={cn('flex items-center gap-[2px]', className)}>
      {levels.map((level, index) => (
        <span
          key={index}
          className="w-[2.5px] rounded-full bg-current"
          style={{ height: `${Math.max(14, level * 100)}%` }}
        />
      ))}
    </span>
  )
}

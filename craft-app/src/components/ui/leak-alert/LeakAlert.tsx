import { useId } from 'react'

import { cn } from '@/lib/utils'

import { LeakIllustration } from './LeakIllustration'
import { LEAK_YELLOW, PANEL_BG } from './leak-alert.constants'
import type { LeakAlertProps } from './leak-alert.types'

/**
 * A dark monospace alert panel: machine name, a yellow status line with readings, a progress
 * line, the looping leak illustration and an explanation.
 */
export function LeakAlert({
  title = 'Vacuum line 2',
  status = '1 issue detected',
  meta = ['2 mbar', '3:42/6:00'],
  progress = 0.62,
  heading = 'Leak detected',
  description = 'Air is getting in somewhere between the process chamber and the vacuum pump. The pump is working harder to hold the target pressure.',
  color = LEAK_YELLOW,
  loopMs,
  rate,
  playing,
  className,
  style,
  ...props
}: LeakAlertProps) {
  const headingId = useId()
  const clamped = Math.min(1, Math.max(0, progress ?? 0))

  return (
    <section
      data-slot="leak-alert"
      aria-labelledby={headingId}
      className={cn(
        'w-full max-w-[26rem] overflow-hidden rounded-[14px] font-mono text-[#e9e9e6]',
        'shadow-[0_0_0_1px_rgb(255_255_255/.06)_inset,0_24px_60px_-24px_rgb(0_0_0/.7)]',
        className,
      )}
      style={{ backgroundColor: PANEL_BG, ...style }}
      {...props}
    >
      <header className="flex flex-col gap-1.5 px-5 pt-5 pb-4">
        <h3 className="m-0 text-[17px] leading-tight font-normal tracking-[-0.01em]">{title}</h3>
        <p className="m-0 flex flex-wrap items-center gap-x-2 text-[12.5px] leading-snug text-[#a7a7a2]">
          <span className="inline-flex items-center gap-1.5" style={{ color }}>
            <span
              aria-hidden="true"
              className="grid size-3.5 place-items-center rounded-[3px] text-[10px] leading-none font-bold text-[#2c2c2c]"
              style={{ backgroundColor: color }}
            >
              !
            </span>
            {status}
          </span>
          {meta.map((item) => (
            <span key={item} className="inline-flex items-center gap-2">
              <span aria-hidden="true">·</span>
              {item}
            </span>
          ))}
        </p>
      </header>
      {progress !== undefined ? (
        <div
          role="progressbar"
          aria-label="Run progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(clamped * 100)}
          className="h-px w-full bg-white/10"
        >
          <div className="h-full origin-left bg-[#e9e9e6]" style={{ transform: `scaleX(${clamped})` }} />
        </div>
      ) : null}
      <LeakIllustration color={color} loopMs={loopMs} rate={rate} playing={playing} className="h-48" />
      <div className="flex flex-col gap-2.5 px-5 pt-1 pb-6">
        <h4 id={headingId} className="m-0 text-[15px] leading-tight font-normal">
          {heading}
        </h4>
        <p className="m-0 text-[12.5px] leading-[1.6] text-[#a7a7a2]">{description}</p>
      </div>
    </section>
  )
}

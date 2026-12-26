import type { SwarmProgress } from './swarm-build.types'

type SwarmHudProps = {
  progress: SwarmProgress
  onSkip: () => void
  onReplay: () => void
}

/** The bar at the bottom of the stage: who is working, how far they are, and Skip or Replay. */
export function SwarmHud({ progress, onSkip, onReplay }: SwarmHudProps) {
  const { phase, done, total, crew, busy, needsScroll, seconds } = progress
  const isDone = phase === 'done'
  const share = isDone ? 1 : done / Math.max(1, total)
  const result = seconds > 0 ? `Built in ${seconds.toFixed(1)} s` : 'Built'

  return (
    <div className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-end">
      <div
        data-slot="swarm-hud"
        className="pointer-events-auto sticky bottom-4 mb-4 flex h-10 items-center gap-2.5 rounded-xl bg-neutral-900/95 pr-1.5 pl-3 text-xs font-medium whitespace-nowrap text-neutral-300 shadow-xl ring-1 ring-white/10"
      >
        <span role="status" className="sr-only">
          {isDone ? 'Page built' : 'Building the page'}
        </span>
        {busy.length > 0 ? (
          <span aria-hidden className="hidden -space-x-1.5 sm:flex">
            {busy.map(({ id, name, color }) => (
              <span
                key={id}
                className="grid size-[18px] place-items-center rounded-full border-2 border-neutral-900 text-[9px] font-bold text-white"
                style={{ backgroundColor: color }}
              >
                {name[0]}
              </span>
            ))}
          </span>
        ) : null}
        <span aria-hidden className="tabular-nums">
          {isDone ? result : null}
          {!isDone && needsScroll ? 'Scroll to keep building' : null}
          {!isDone && !needsScroll && done === 0 ? `${crew} cursors · ${total} layers` : null}
          {!isDone && !needsScroll && done > 0 ? `${done} / ${total} layers` : null}
        </span>
        <span aria-hidden className="h-[3px] w-16 overflow-hidden rounded-full bg-neutral-700">
          <span
            className="block h-full origin-left bg-sky-500 transition-transform duration-300 ease-out"
            style={{ transform: `scaleX(${share})` }}
          />
        </span>
        {/* One button that changes its name, so the keyboard focus stays on it. */}
        <button
          type="button"
          onClick={isDone ? onReplay : onSkip}
          className="h-7 rounded-lg bg-neutral-800 px-2.5 text-white transition-[background-color,scale] duration-150 ease-out outline-none hover:bg-neutral-700 focus-visible:ring-2 focus-visible:ring-sky-400 active:scale-[0.97]"
        >
          {isDone ? 'Replay' : 'Skip'}
        </button>
      </div>
    </div>
  )
}

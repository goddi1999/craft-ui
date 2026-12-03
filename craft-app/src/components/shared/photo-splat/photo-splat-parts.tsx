import { useEffect, useState } from 'react'

import { Spinner } from '@/components/ui/spinner'
import { cn } from '@/lib/utils'

import type { Scene } from './photo-splat.scenes'

/** Covers the stage while a scene loads or SHARP runs, over a blurred copy of the photo. */
export function StageStatus({
  photo,
  label,
  startedAt,
}: {
  photo: string
  label: string
  startedAt?: number
}) {
  return (
    <div className="absolute inset-0 z-10 grid place-items-center overflow-hidden">
      <img
        src={photo}
        alt=""
        className="absolute inset-0 size-full scale-110 object-cover opacity-60 blur-2xl"
      />
      <div className="relative flex items-center gap-3 rounded-full bg-black/45 py-2 pr-4 pl-2.5 text-sm font-medium text-white backdrop-blur-md">
        <Spinner size="sm" variant="white" />
        <span>{label}</span>
        {startedAt !== undefined && <Elapsed since={startedAt} />}
      </div>
    </div>
  )
}

function Elapsed({ since }: { since: number }) {
  const [now, setNow] = useState(() => performance.now())
  useEffect(() => {
    const timer = setInterval(() => setNow(performance.now()), 1000)
    return () => clearInterval(timer)
  }, [])
  const seconds = Math.max(0, Math.floor((now - since) / 1000))
  return (
    <span className="text-white/60 tabular-nums">
      {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}
    </span>
  )
}

export function SceneThumb({
  scene,
  active,
  onSelect,
}: {
  scene: Scene
  active: boolean
  onSelect: () => void
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={active}
      className="group/thumb flex flex-col gap-1.5 text-left outline-none"
    >
      <span
        className={cn(
          'block aspect-[4/3] overflow-hidden rounded-xl bg-muted ring-2 ring-transparent ring-offset-2 ring-offset-background transition-[box-shadow,scale] duration-150 ease-out group-active/thumb:scale-[0.97] group-focus-visible/thumb:ring-ring',
          active && 'ring-foreground',
        )}
      >
        <img src={scene.thumb} alt="" className="size-full object-cover" draggable={false} />
      </span>
      <span
        className={cn(
          'truncate text-xs text-muted-foreground transition-colors',
          active && 'text-foreground',
        )}
      >
        {scene.title}
      </span>
    </button>
  )
}

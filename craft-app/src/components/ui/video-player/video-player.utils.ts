import { useSyncExternalStore } from 'react'

import type { Section, VideoChapter } from './video-player.types'

/** 75 → "1:15", 3725 → "1:02:05". */
export function clock(seconds: number) {
  const whole = Number.isFinite(seconds) ? Math.max(0, Math.floor(seconds)) : 0
  const h = Math.floor(whole / 3600)
  const m = Math.floor((whole % 3600) / 60)
  const s = String(whole % 60).padStart(2, '0')
  return h > 0 ? `${String(h)}:${String(m).padStart(2, '0')}:${s}` : `${String(m)}:${s}`
}

/**
 * A tiny store for values that change every frame (the playhead, the aim). Only the parts that
 * subscribe re-render, not the whole player. `set` batches to the next frame unless `now`.
 */
export function createLive<T>(initial: T) {
  let value = initial
  let next: { value: T } | null = null
  let frame = 0
  const listeners = new Set<() => void>()
  const flush = () => {
    cancelAnimationFrame(frame)
    frame = 0
    if (!next) return
    value = next.value
    next = null
    for (const listener of listeners) listener()
  }
  return {
    get: () => value,
    subscribe(listener: () => void) {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
    set(update: T, now = false) {
      next = { value: update }
      if (now) flush()
      else if (!frame) frame = requestAnimationFrame(flush)
    },
  }
}

export type Live<T> = ReturnType<typeof createLive<T>>

export function useLive<T>(store: Live<T>, initial: T) {
  return useSyncExternalStore(store.subscribe, store.get, () => initial)
}

/** The index of the chapter `seconds` falls in. */
export function indexAt(sections: Section[], seconds: number) {
  let index = 0
  for (const [i, section] of sections.entries()) if (seconds >= section.start) index = i
  return index
}

/** Chapters sorted, clipped to the video, with an untitled one filling any gap at the start. */
export function sectionsOf(chapters: VideoChapter[], duration: number): Section[] {
  const marks = chapters
    .filter((chapter) => chapter.start >= 0 && chapter.start < duration)
    .sort((a, b) => a.start - b.start)
  const starts =
    marks.length > 0 && marks[0].start > 0 ? [{ start: 0, title: '' }, ...marks] : marks
  const list = starts.length > 0 ? starts : [{ start: 0, title: '' }]
  return list.map((chapter, i) => ({ ...chapter, end: list[i + 1]?.start ?? duration }))
}

const FINE = '(hover: hover) and (pointer: fine)'

/** True on touch screens, where the controls never tuck away. */
export function useCoarsePointer() {
  return useSyncExternalStore(
    (listener) => {
      const query = window.matchMedia(FINE)
      query.addEventListener('change', listener)
      return () => query.removeEventListener('change', listener)
    },
    () => !window.matchMedia(FINE).matches,
    () => false,
  )
}

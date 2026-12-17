import { useEffect, useState } from 'react'

const TURN_MS = 1700

/** Pretends that people talk in turns: every now and then somebody else of `ids` has the word. */
export function useSmallTalk(ids: readonly string[], running: boolean) {
  const [speaking, setSpeaking] = useState(ids[0])
  const voices = ids.join()

  useEffect(() => {
    if (!running) return
    const timer = window.setInterval(() => {
      setSpeaking((current) => {
        const others = voices.split(',').filter((id) => id !== current)
        return others[Math.floor(Math.random() * others.length)]
      })
    }, TURN_MS)
    return () => window.clearInterval(timer)
  }, [voices, running])

  return speaking
}

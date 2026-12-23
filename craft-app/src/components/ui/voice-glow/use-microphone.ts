import { useEffect, useRef, useState } from 'react'

/**
 * Asks for the microphone and hands out its stream. `start` must come from a click, or the
 * browser will not ask. The microphone is given back on `stop` and when the component goes.
 */
export function useMicrophone() {
  const [stream, setStream] = useState<MediaStream | null>(null)
  const [error, setError] = useState<string | null>(null)
  const current = useRef<MediaStream | null>(null)

  const stop = () => {
    current.current?.getTracks().forEach((track) => track.stop())
    current.current = null
    setStream(null)
  }

  const start = async () => {
    if (current.current) return
    try {
      const next = await navigator.mediaDevices.getUserMedia({ audio: true })
      current.current = next
      setError(null)
      setStream(next)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'The microphone is not available.')
    }
  }

  useEffect(() => () => current.current?.getTracks().forEach((track) => track.stop()), [])

  return { stream, active: stream !== null, error, start, stop }
}

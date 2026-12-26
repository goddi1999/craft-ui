import { useEffect, useState } from 'react'

/** Loudness is measured this often, in times a second. */
const RATE = 50

export type AudioFile = {
  name: string
  element: HTMLAudioElement
  /** Seconds. */
  duration: number
  /** Loudness from 0 to 1, `RATE` times a second. */
  levels: Float32Array
}

/** Loudness of a sound over time, each value the root mean square of a short piece of it. */
function levelsOf(buffer: AudioBuffer) {
  const samples = buffer.getChannelData(0)
  const size = Math.floor(buffer.sampleRate / RATE)
  const levels = new Float32Array(Math.ceil(samples.length / size))
  let peak = 0
  for (let i = 0; i < levels.length; i++) {
    let sum = 0
    const end = Math.min((i + 1) * size, samples.length)
    for (let at = i * size; at < end; at++) sum += samples[at] ** 2
    levels[i] = Math.sqrt(sum / size)
    peak = Math.max(peak, levels[i])
  }
  return peak > 0 ? levels.map((level) => level / peak) : levels
}

export const loudnessAt = ({ levels }: AudioFile, seconds: number) =>
  levels[Math.min(Math.max(Math.round(seconds * RATE), 0), levels.length - 1)] ?? 0

/**
 * A sound file picked by the user, read and measured in the browser. Nothing is uploaded or kept:
 * the file is gone when the page is.
 */
export function useAudioFile() {
  const [file, setFile] = useState<AudioFile | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    if (!file) return
    return () => {
      file.element.pause()
      URL.revokeObjectURL(file.element.src)
    }
  }, [file])

  const load = async (picked: File) => {
    setFailed(false)
    const context = new AudioContext()
    try {
      const buffer = await context.decodeAudioData(await picked.arrayBuffer())
      const element = new Audio(URL.createObjectURL(picked))
      setFile({ name: picked.name, element, duration: buffer.duration, levels: levelsOf(buffer) })
    } catch {
      setFailed(true)
    } finally {
      void context.close()
    }
  }

  return { file, failed, load, clear: () => setFile(null) }
}

import { useCallback, useEffect, useRef, useState } from 'react'

import { SHARP_MODEL_URL } from './photo-splat.constants'
import type { PhotoSplatPrediction, SharpWorkerReply } from './photo-splat.types'

/**
 * Runs Apple's SHARP in a worker to turn one photo into a 3D Gaussian splat.
 * The model loads on the first `predict` and stays in memory; a newer photo
 * replaces an older one still in progress.
 */
export function usePhotoSplat({ modelUrl = SHARP_MODEL_URL }: { modelUrl?: string } = {}) {
  const [prediction, setPrediction] = useState<PhotoSplatPrediction>({ status: 'idle' })
  const workerRef = useRef<Worker | null>(null)
  const latestRef = useRef('')

  useEffect(() => () => workerRef.current?.terminate(), [])

  const predict = useCallback(
    (file: Blob) => {
      const id = crypto.randomUUID()
      latestRef.current = id
      setPrediction({ status: 'working', stage: 'loading-model', startedAt: performance.now() })

      if (!workerRef.current) {
        workerRef.current = new Worker(new URL('./sharp.worker.ts', import.meta.url), {
          type: 'module',
        })
        workerRef.current.onmessage = (event: MessageEvent<SharpWorkerReply>) => {
          const reply = event.data
          if (reply.id !== latestRef.current) return
          if (reply.type === 'status') {
            setPrediction((current) =>
              current.status === 'working' ? { ...current, stage: reply.stage } : current,
            )
          } else if (reply.type === 'done') {
            setPrediction({ status: 'done', ply: new Uint8Array(reply.ply), count: reply.count })
          } else {
            setPrediction({ status: 'error', message: reply.message })
          }
        }
      }
      workerRef.current.postMessage({ id, file, modelUrl })
    },
    [modelUrl],
  )

  const reset = useCallback(() => {
    latestRef.current = ''
    setPrediction({ status: 'idle' })
  }, [])

  return { prediction, predict, reset }
}

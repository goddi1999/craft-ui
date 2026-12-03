import type { ComponentProps } from 'react'

/** A `.ply`, `.spz` or `.splat` URL, or the bytes of one (e.g. what `usePhotoSplat` returns). */
export type PhotoSplatSource = string | Uint8Array

export type PhotoSplatProps = Omit<ComponentProps<'div'>, 'onError'> & {
  /** The scene to show. Changing it swaps scenes; `null` leaves the stage empty. */
  source: PhotoSplatSource | null
  /** Drift the camera on load so the depth reads before anyone drags. Off under reduced motion. @default true */
  sway?: boolean
  /** Called once the scene is on screen. */
  onReady?: () => void
  /** Called when the scene cannot be loaded or WebGL is unavailable. */
  onError?: (error: Error) => void
}

/** What the predictor is doing, in order. */
export type SharpStage = 'loading-model' | 'reading-photo' | 'predicting' | 'building'

export type PhotoSplatPrediction =
  | { status: 'idle' }
  | { status: 'working'; stage: SharpStage; startedAt: number }
  | { status: 'done'; ply: Uint8Array; count: number }
  | { status: 'error'; message: string }

export type SharpWorkerRequest = { id: string; file: Blob; modelUrl: string }

export type SharpWorkerReply =
  | { type: 'status'; id: string; stage: SharpStage }
  | { type: 'done'; id: string; ply: ArrayBuffer; count: number }
  | { type: 'error'; id: string; message: string }

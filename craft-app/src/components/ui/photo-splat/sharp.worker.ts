/// <reference lib="webworker" />
import * as ort from 'onnxruntime-web/webgpu'

import {
  FILM_DIAGONAL_MM,
  ORT_WASM_CDN,
  SHARP_FOCAL_MM,
  SHARP_MIN_OPACITY,
  SHARP_RESOLUTION,
} from './photo-splat.constants'
import type { SharpWorkerReply, SharpWorkerRequest, SharpStage } from './photo-splat.types'
import { pruneGaussians, unprojectGaussians, writeSplatPly } from './sharp-gaussians'

const scope = self as unknown as DedicatedWorkerGlobalScope
const sessions = new Map<string, Promise<ort.InferenceSession>>()

ort.env.wasm.wasmPaths = `${ORT_WASM_CDN}${ort.env.versions.web}/dist/`
ort.env.wasm.numThreads = Math.min(4, navigator.hardwareConcurrency || 2)

function post(message: SharpWorkerReply, transfer: Transferable[] = []) {
  scope.postMessage(message, transfer)
}

function status(id: string, stage: SharpStage) {
  post({ type: 'status', id, stage })
}

/** One session per model URL, kept for the life of the worker; a failed load can be retried. */
function getSession(modelUrl: string) {
  const cached = sessions.get(modelUrl)
  if (cached) return cached

  const url = new URL(modelUrl, self.location.href)
  const sidecar = `${url.pathname.split('/').pop()}.data`
  const options: ort.InferenceSession.SessionOptions = {
    graphOptimizationLevel: 'all',
    externalData: [{ path: sidecar, data: new URL(sidecar, url).href }],
  }
  const session = ort.InferenceSession.create(url.href, {
    ...options,
    executionProviders: ['webgpu'],
  }).catch(() => ort.InferenceSession.create(url.href, { ...options, executionProviders: ['wasm'] }))

  sessions.set(modelUrl, session)
  session.catch(() => sessions.delete(modelUrl))
  return session
}

/** Squashes the photo into SHARP's square input as planar RGB in [0, 1]. */
async function toTensor(file: Blob) {
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
  const { width, height } = bitmap
  const canvas = new OffscreenCanvas(SHARP_RESOLUTION, SHARP_RESOLUTION)
  const context = canvas.getContext('2d', { willReadFrequently: true })
  if (!context) throw new Error('This browser cannot read the photo’s pixels.')
  context.drawImage(bitmap, 0, 0, SHARP_RESOLUTION, SHARP_RESOLUTION)
  bitmap.close()

  const pixels = context.getImageData(0, 0, SHARP_RESOLUTION, SHARP_RESOLUTION).data
  const plane = SHARP_RESOLUTION * SHARP_RESOLUTION
  const tensor = new Float32Array(3 * plane)
  for (let i = 0; i < plane; i += 1) {
    tensor[i] = pixels[i * 4] / 255
    tensor[plane + i] = pixels[i * 4 + 1] / 255
    tensor[plane * 2 + i] = pixels[i * 4 + 2] / 255
  }
  return { tensor, width, height }
}

function output(outputs: ort.InferenceSession.ReturnType, ...names: string[]) {
  for (const name of names) {
    const data = outputs[name]?.data
    if (data instanceof Float32Array) return data
  }
  throw new Error(`The model has no ${names[0]} output.`)
}

async function predict(id: string, file: Blob, modelUrl: string) {
  status(id, 'loading-model')
  const session = await getSession(modelUrl)

  status(id, 'reading-photo')
  const { tensor, width, height } = await toTensor(file)
  const focalPx = (SHARP_FOCAL_MM * Math.hypot(width, height)) / FILM_DIAGONAL_MM

  status(id, 'predicting')
  const [imageInput, disparityInput] = session.inputNames
  const outputs = await session.run({
    [imageInput]: new ort.Tensor('float32', tensor, [1, 3, SHARP_RESOLUTION, SHARP_RESOLUTION]),
    [disparityInput]: new ort.Tensor('float32', new Float32Array([focalPx / width]), [1]),
  })

  status(id, 'building')
  const opacities = output(outputs, 'opacities')
  const gaussians = pruneGaussians(
    {
      count: opacities.length,
      means: output(outputs, 'mean_vectors_ndc', 'mean_vectors'),
      scales: output(outputs, 'singular_values_ndc', 'singular_values'),
      quaternions: output(outputs, 'quaternions_ndc', 'quaternions'),
      colors: output(outputs, 'colors'),
      opacities,
    },
    SHARP_MIN_OPACITY,
  )
  if ('mean_vectors_ndc' in outputs) {
    unprojectGaussians(gaussians, width / (2 * focalPx), height / (2 * focalPx))
  }

  const ply = writeSplatPly(gaussians)
  post({ type: 'done', id, ply: ply.buffer, count: gaussians.count }, [ply.buffer])
}

scope.onmessage = (event: MessageEvent<SharpWorkerRequest>) => {
  const { id, file, modelUrl } = event.data
  predict(id, file, modelUrl).catch((error: unknown) => {
    post({ type: 'error', id, message: error instanceof Error ? error.message : String(error) })
  })
}

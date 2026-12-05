import { EXTENSION_KINDS, KIND_SIZE_GUESS, UPLOAD_MS } from './composer-panel.constants'
import type {
  ComposerAttachment,
  ComposerAttachmentKind,
  ComposerModel,
  ComposerProvider,
} from './composer-panel.types'

export function kindFromFile(file: Pick<File, 'name' | 'type'>): ComposerAttachmentKind {
  if (file.type.startsWith('image/')) return 'image'
  if (file.type === 'application/pdf') return 'pdf'
  const extension = file.name.split('.').pop()?.toLowerCase() ?? ''
  return EXTENSION_KINDS[extension] ?? 'other'
}

/** Small stable number from a string, so one file always uploads at the same pace. */
function hash(text: string) {
  let value = 0
  for (let index = 0; index < text.length; index++) {
    value = (value * 31 + text.charCodeAt(index)) | 0
  }
  return Math.abs(value)
}

/** 1–2.5 s, longer for bigger files (log scale, so a 20 MB video does not take a minute). */
export function uploadDuration(attachment: ComposerAttachment) {
  const bytes = attachment.size ?? KIND_SIZE_GUESS[attachment.kind]
  const weight = Math.min(1, Math.max(0, (Math.log10(Math.max(bytes, 1)) - 4) / 3))
  return UPLOAD_MS.min + (UPLOAD_MS.max - UPLOAD_MS.min) * weight
}

/**
 * Uneven keyframes from `from` to 100 — a quick start, a stall or two, then
 * the tail — so the simulated upload reads like a real one.
 */
export function uploadKeyframes(attachment: ComposerAttachment, from: number) {
  const seed = hash(attachment.id)
  const stops = [0.22, 0.48, 0.71, 0.9].map((stop, index) => {
    const jitter = (((seed >> (index * 3)) % 9) - 4) / 100
    return stop + jitter
  })
  const values = [from, ...stops.map((stop) => from + (100 - from) * stop), 100]
  const times = [0, 0.18, 0.42, 0.55, 0.82, 1]
  return { values, times }
}

export function formatTokens(tokens: number) {
  if (tokens >= 1_000_000) return `${+(tokens / 1_000_000).toFixed(1)}M`
  if (tokens >= 1_000) return `${Math.round(tokens / 1_000)}k`
  return String(tokens)
}

export function findModel(providers: readonly ComposerProvider[], modelId: string) {
  for (const provider of providers) {
    const model = provider.models.find((item) => item.id === modelId)
    if (model) return { provider, model }
  }
  return undefined
}

export function firstModel(providers: readonly ComposerProvider[]): ComposerModel | undefined {
  return providers.find((provider) => provider.models.length > 0)?.models[0]
}

export function attachmentFromFile(file: File): ComposerAttachment {
  const kind = kindFromFile(file)
  return {
    id: crypto.randomUUID(),
    name: file.name,
    kind,
    src: kind === 'image' ? URL.createObjectURL(file) : undefined,
    progress: 0,
    size: file.size,
  }
}

export const isUploading = (attachment: ComposerAttachment) => attachment.progress < 100

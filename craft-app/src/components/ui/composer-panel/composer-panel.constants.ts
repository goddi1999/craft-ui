import {
  FileCode,
  FileSpreadsheet,
  FileText,
  FileType,
  File as FileIcon,
  Hand,
  ImageIcon,
  ListChecks,
  ShieldAlert,
  ShieldCheck,
  type LucideIcon,
} from 'lucide-react'

import type {
  ComposerAttachmentKind,
  ComposerEffort,
  ComposerPermission,
  ComposerProvider,
} from './composer-panel.types'

export const EASE_OUT = [0.23, 1, 0.32, 1] as const

/** Tile edge in px, and its corner radius (rounded-xl). */
export const TILE_SIZE = 56
export const TILE_RADIUS = 12
export const RING_WIDTH = 2

/** The simulated upload takes this long, scaled by the file's size. */
export const UPLOAD_MS = { min: 1000, max: 2500 } as const

/** How long 100 % stays on screen before the dismiss replaces it. */
export const DONE_HOLD_MS = 220

export const PERMISSIONS: readonly {
  value: ComposerPermission
  label: string
  description: string
  icon: LucideIcon
  warning?: boolean
}[] = [
  {
    value: 'auto',
    label: 'Auto',
    description: 'Edits files and runs safe commands on its own.',
    icon: ShieldCheck,
  },
  {
    value: 'manual',
    label: 'Manual',
    description: 'Asks before every edit and command.',
    icon: Hand,
  },
  {
    value: 'plan',
    label: 'Plan mode',
    description: 'Reads and plans only. Changes nothing.',
    icon: ListChecks,
  },
  {
    value: 'bypass',
    label: 'Bypass all',
    description: 'Skips every permission check. Use with care.',
    icon: ShieldAlert,
    warning: true,
  },
]

export const EFFORTS: readonly ComposerEffort[] = ['low', 'medium', 'high']

export const DEFAULT_PROVIDERS: readonly ComposerProvider[] = [
  {
    id: 'anthropic',
    name: 'Anthropic',
    models: [
      { id: 'claude-opus-5-5', name: 'Claude Opus 5.5', description: 'Deepest reasoning' },
      { id: 'claude-sonnet-5-5', name: 'Claude Sonnet 5.5', description: 'Best for code' },
      { id: 'claude-haiku-5-5', name: 'Claude Haiku 5.5', description: 'Fastest' },
    ],
  },
  {
    id: 'openai',
    name: 'OpenAI',
    models: [
      { id: 'gpt-5-1', name: 'GPT-5.1', description: 'Flagship' },
      { id: 'gpt-5-mini', name: 'GPT-5 mini', description: 'Quick and cheap' },
      { id: 'o4-mini', name: 'o4-mini', description: 'Small reasoner' },
    ],
  },
  {
    id: 'google',
    name: 'Google',
    models: [
      { id: 'gemini-3-pro', name: 'Gemini 3 Pro', description: 'Long context' },
      { id: 'gemini-2-5-flash', name: 'Gemini 2.5 Flash', description: 'Low latency' },
    ],
  },
  {
    id: 'mistral',
    name: 'Mistral',
    models: [
      { id: 'mistral-large-3', name: 'Mistral Large 3', description: 'Open weights' },
      { id: 'codestral', name: 'Codestral', description: 'Completion' },
    ],
  },
  {
    id: 'deepseek',
    name: 'DeepSeek',
    models: [{ id: 'deepseek-v3-2', name: 'DeepSeek V3.2', description: 'Open weights' }],
  },
  {
    id: 'meta',
    name: 'Meta',
    models: [{ id: 'llama-4-maverick', name: 'Llama 4 Maverick', description: 'Open weights' }],
  },
  {
    id: 'xai',
    name: 'xAI',
    models: [{ id: 'grok-4', name: 'Grok 4', description: 'Realtime search' }],
  },
]

/** Icon and tint per kind. Tints are text colours; tiles mix them into the background. */
export const KIND_META: Record<
  ComposerAttachmentKind,
  { icon: LucideIcon; label: string; tint: string; surface: string }
> = {
  image: {
    icon: ImageIcon,
    label: 'Image',
    tint: 'text-sky-600 dark:text-sky-400',
    surface: 'bg-sky-500/10',
  },
  document: {
    icon: FileText,
    label: 'Document',
    tint: 'text-blue-600 dark:text-blue-400',
    surface: 'bg-blue-500/10',
  },
  spreadsheet: {
    icon: FileSpreadsheet,
    label: 'Spreadsheet',
    tint: 'text-emerald-600 dark:text-emerald-400',
    surface: 'bg-emerald-500/10',
  },
  pdf: {
    icon: FileType,
    label: 'PDF',
    tint: 'text-red-600 dark:text-red-400',
    surface: 'bg-red-500/10',
  },
  code: {
    icon: FileCode,
    label: 'Code',
    tint: 'text-violet-600 dark:text-violet-400',
    surface: 'bg-violet-500/10',
  },
  other: {
    icon: FileIcon,
    label: 'File',
    tint: 'text-muted-foreground',
    surface: 'bg-foreground/6',
  },
}

/** Typical size per kind, for pacing tiles that carry no `size`. */
export const KIND_SIZE_GUESS: Record<ComposerAttachmentKind, number> = {
  image: 2_400_000,
  pdf: 3_200_000,
  spreadsheet: 900_000,
  document: 600_000,
  code: 40_000,
  other: 1_000_000,
}

export const EXTENSION_KINDS: Record<string, ComposerAttachmentKind> = {
  pdf: 'pdf',
  xlsx: 'spreadsheet',
  xls: 'spreadsheet',
  csv: 'spreadsheet',
  numbers: 'spreadsheet',
  ods: 'spreadsheet',
  doc: 'document',
  docx: 'document',
  pages: 'document',
  odt: 'document',
  rtf: 'document',
  txt: 'document',
  md: 'document',
  ts: 'code',
  tsx: 'code',
  js: 'code',
  jsx: 'code',
  json: 'code',
  css: 'code',
  html: 'code',
  py: 'code',
  rb: 'code',
  go: 'code',
  rs: 'code',
  java: 'code',
  kt: 'code',
  swift: 'code',
  c: 'code',
  cpp: 'code',
  sh: 'code',
  sql: 'code',
  yml: 'code',
  yaml: 'code',
  png: 'image',
  jpg: 'image',
  jpeg: 'image',
  gif: 'image',
  webp: 'image',
  avif: 'image',
  svg: 'image',
  heic: 'image',
}

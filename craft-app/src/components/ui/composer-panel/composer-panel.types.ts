import type { ComponentProps } from 'react'

export type ComposerAttachmentKind = 'image' | 'document' | 'spreadsheet' | 'pdf' | 'code' | 'other'

export type ComposerAttachment = {
  id: string
  name: string
  kind: ComposerAttachmentKind
  /** Thumbnail URL. Image tiles show it; other kinds ignore it. */
  src?: string
  /** 0–100. Anything below 100 is queued or uploading. */
  progress: number
  /** Bytes, when known. Only used to pace the simulated upload. */
  size?: number
}

export type ComposerPermission = 'auto' | 'manual' | 'plan' | 'bypass'

export type ComposerEffort = 'low' | 'medium' | 'high'

export type ComposerStatus = 'idle' | 'streaming'

export type ComposerModel = {
  id: string
  name: string
  /** One short line under the name, e.g. `Fastest`. */
  description?: string
}

export type ComposerProvider = {
  id: string
  name: string
  models: readonly ComposerModel[]
}

export type ComposerContext = {
  /** Tokens used so far. */
  used: number
  /** Context window size in tokens. */
  limit: number
}

export type ComposerSubmitPayload = {
  text: string
  attachments: ComposerAttachment[]
  permission: ComposerPermission
  model: string
  effort: ComposerEffort
}

export type ComposerPanelProps = Omit<ComponentProps<'div'>, 'onSubmit' | 'children'> & {
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void

  permission?: ComposerPermission
  defaultPermission?: ComposerPermission
  onPermissionChange?: (permission: ComposerPermission) => void

  /** Providers and their models for the model picker. */
  providers?: readonly ComposerProvider[]
  /** Selected model id. */
  model?: string
  defaultModel?: string
  onModelChange?: (model: string) => void

  effort?: ComposerEffort
  defaultEffort?: ComposerEffort
  onEffortChange?: (effort: ComposerEffort) => void

  attachments?: readonly ComposerAttachment[]
  defaultAttachments?: readonly ComposerAttachment[]
  onAttachmentsChange?: (attachments: ComposerAttachment[]) => void
  /**
   * Fake the upload of every tile below 100 %, one after another. Turn it off
   * when you report real progress through `attachments`.
   */
  simulateProgress?: boolean

  status?: ComposerStatus
  onSubmit?: (payload: ComposerSubmitPayload) => void
  onStop?: () => void

  /** Shows the "Take screenshot" menu item. */
  onTakeScreenshot?: () => void
  /** Shows the "Add context" menu item. */
  onAddContext?: () => void
  /** Shows the mic button. */
  onVoice?: () => void

  /** The status tab shows when any of `branch`, `folder` or `context` is set. */
  branch?: string
  folder?: string
  context?: ComposerContext

  placeholder?: string
}

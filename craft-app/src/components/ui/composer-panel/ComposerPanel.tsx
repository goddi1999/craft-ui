import { Upload } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import {
  useLayoutEffect,
  useRef,
  useState,
  type ChangeEvent,
  type ClipboardEvent,
  type DragEvent,
  type KeyboardEvent,
} from 'react'

import { AttachmentStrip } from './composer-panel-attachments'
import {
  AddMenu,
  MicButton,
  ModelPicker,
  PermissionPicker,
  SendButton,
  StatusTab,
} from './composer-panel-parts'
import { DEFAULT_PROVIDERS, EASE_OUT } from './composer-panel.constants'
import type {
  ComposerAttachment,
  ComposerEffort,
  ComposerPanelProps,
  ComposerPermission,
} from './composer-panel.types'
import { attachmentFromFile, firstModel, isUploading } from './composer-panel.utils'
import { useControllableState } from './use-controllable-state'
import { useObjectUrls } from './use-object-urls'

import { cn } from '@/lib/utils'

const NO_ATTACHMENTS: readonly ComposerAttachment[] = []
/** The prompt grows with its text up to this height, then scrolls. */
const MAX_PROMPT_HEIGHT = 208

const hasFiles = (event: DragEvent) => event.dataTransfer.types.includes('Files')

/**
 * A two-row prompt card for coding agents: attachments and an auto-growing
 * prompt on top; add, permissions, model and send below; branch, folder and
 * context in a tab on its top edge. Every value is controlled or uncontrolled.
 */
export function ComposerPanel({
  value: valueProp,
  defaultValue = '',
  onValueChange,
  permission: permissionProp,
  defaultPermission = 'auto',
  onPermissionChange,
  providers = DEFAULT_PROVIDERS,
  model: modelProp,
  defaultModel,
  onModelChange,
  effort: effortProp,
  defaultEffort = 'medium',
  onEffortChange,
  attachments: attachmentsProp,
  defaultAttachments = NO_ATTACHMENTS,
  onAttachmentsChange,
  simulateProgress = true,
  status = 'idle',
  onSubmit,
  onStop,
  onTakeScreenshot,
  onAddContext,
  onVoice,
  branch,
  folder,
  context,
  placeholder = 'Ask anything, @ to add context',
  className,
  onDragEnter,
  onDragOver,
  onDragLeave,
  onDrop,
  ...props
}: ComposerPanelProps) {
  const prompt = useRef<HTMLTextAreaElement>(null)
  const fileInput = useRef<HTMLInputElement>(null)
  const dragDepth = useRef(0)
  const [dragging, setDragging] = useState(false)

  const [text, setText] = useControllableState(valueProp, defaultValue, onValueChange)
  const [permission, setPermission] = useControllableState<ComposerPermission>(
    permissionProp,
    defaultPermission,
    onPermissionChange,
  )
  const [model, setModel] = useControllableState(
    modelProp,
    defaultModel ?? firstModel(providers)?.id ?? '',
    onModelChange,
  )
  const [effort, setEffort] = useControllableState<ComposerEffort>(
    effortProp,
    defaultEffort,
    onEffortChange,
  )
  const [attachments, setAttachments] = useControllableState<readonly ComposerAttachment[]>(
    attachmentsProp,
    defaultAttachments,
    onAttachmentsChange && ((next) => onAttachmentsChange([...next])),
  )
  const objectUrls = useObjectUrls(attachments)

  useLayoutEffect(() => {
    const element = prompt.current
    if (!element) return
    element.style.height = 'auto'
    element.style.height = `${Math.min(element.scrollHeight, MAX_PROMPT_HEIGHT)}px`
  }, [text])

  const streaming = status === 'streaming'
  const uploading = attachments.some(isUploading)
  const empty = text.trim() === '' && attachments.length === 0
  const canSend = !streaming && !empty && !uploading
  const showStatus = Boolean(branch || folder || context)

  let sendLabel = 'Send'
  if (streaming) sendLabel = 'Stop'
  else if (uploading) sendLabel = 'Waiting for uploads'

  const addFiles = (files: readonly File[]) => {
    if (files.length === 0) return
    const added = files.map(attachmentFromFile)
    for (const attachment of added) objectUrls.track(attachment.src)
    setAttachments((previous) => [...previous, ...added])
  }

  const handleRemove = (id: string) => {
    setAttachments((previous) => previous.filter((attachment) => attachment.id !== id))
  }

  const handleComplete = (id: string) => {
    setAttachments((previous) =>
      previous.map((attachment) =>
        attachment.id === id ? { ...attachment, progress: 100 } : attachment,
      ),
    )
  }

  const handleSubmit = () => {
    if (!canSend) return
    onSubmit?.({ text: text.trim(), attachments: [...attachments], permission, model, effort })
    // The parent now holds these thumbnails; don't revoke them under it.
    objectUrls.release(attachments.map((attachment) => attachment.src))
    setText('')
    setAttachments(NO_ATTACHMENTS)
  }

  const handleSendClick = () => {
    if (streaming) onStop?.()
    else handleSubmit()
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) return
    event.preventDefault()
    handleSubmit()
  }

  const handlePaste = (event: ClipboardEvent<HTMLTextAreaElement>) => {
    const files = Array.from(event.clipboardData.files)
    if (files.length === 0) return
    event.preventDefault()
    addFiles(files)
  }

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    addFiles(Array.from(event.target.files ?? []))
    event.target.value = ''
  }

  const handleDragEnter = (event: DragEvent<HTMLDivElement>) => {
    onDragEnter?.(event)
    if (!hasFiles(event)) return
    dragDepth.current += 1
    setDragging(true)
  }

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    onDragOver?.(event)
    if (!hasFiles(event)) return
    event.preventDefault()
    event.dataTransfer.dropEffect = 'copy'
  }

  const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
    onDragLeave?.(event)
    if (!hasFiles(event)) return
    dragDepth.current = Math.max(0, dragDepth.current - 1)
    if (dragDepth.current === 0) setDragging(false)
  }

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    onDrop?.(event)
    if (!hasFiles(event)) return
    event.preventDefault()
    dragDepth.current = 0
    setDragging(false)
    addFiles(Array.from(event.dataTransfer.files))
  }

  return (
    <div
      data-slot="composer-panel"
      data-status={status}
      data-dragging={dragging || undefined}
      onDragEnter={handleDragEnter}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={cn(
        'flex w-full flex-col [--composer-accent:oklch(0.6_0.19_256)] dark:[--composer-accent:oklch(0.72_0.15_250)]',
        className,
      )}
      {...props}
    >
      {showStatus && <StatusTab branch={branch} folder={folder} context={context} />}

      <div
        className={cn(
          'relative rounded-2xl bg-card text-card-foreground shadow-[0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-12px_rgb(0_0_0/0.14)] ring-1 ring-border transition-[box-shadow] duration-200 focus-within:ring-foreground/20 dark:shadow-[0_1px_2px_rgb(0_0_0/0.3),0_12px_32px_-12px_rgb(0_0_0/0.6)]',
          dragging && 'ring-2 ring-(--composer-accent) focus-within:ring-(--composer-accent)',
        )}
      >
        <AttachmentStrip
          attachments={attachments}
          simulate={simulateProgress}
          onRemove={handleRemove}
          onComplete={handleComplete}
        />

        <textarea
          ref={prompt}
          rows={1}
          value={text}
          placeholder={placeholder}
          aria-label="Prompt"
          onChange={(event) => setText(event.target.value)}
          onKeyDown={handleKeyDown}
          onPaste={handlePaste}
          className="block w-full resize-none bg-transparent px-5 pt-4 pb-2 text-[15px] leading-6 text-foreground outline-none placeholder:text-muted-foreground/80"
        />

        <div className="flex items-center gap-1 px-2.5 pb-2.5">
          <AddMenu
            onUpload={() => fileInput.current?.click()}
            onTakeScreenshot={onTakeScreenshot}
            onAddContext={onAddContext}
          />
          <PermissionPicker value={permission} onValueChange={setPermission} />
          <ModelPicker
            providers={providers}
            model={model}
            onModelChange={setModel}
            effort={effort}
            onEffortChange={setEffort}
          />
          <div className="ml-auto flex shrink-0 items-center gap-1">
            {onVoice && <MicButton onClick={onVoice} />}
            <SendButton
              streaming={streaming}
              disabled={!streaming && !canSend}
              label={sendLabel}
              onClick={handleSendClick}
            />
          </div>
        </div>

        <input
          ref={fileInput}
          type="file"
          multiple
          tabIndex={-1}
          aria-hidden
          className="hidden"
          onChange={handleFileChange}
        />

        <AnimatePresence>
          {dragging && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15, ease: EASE_OUT }}
              className="pointer-events-none absolute inset-1.5 z-10 grid place-items-center rounded-[20px] border-2 border-dashed border-(--composer-accent)/60 bg-card/90 backdrop-blur-[2px]"
            >
              <span className="flex items-center gap-2 text-sm font-medium text-(--composer-accent)">
                <Upload className="size-4" strokeWidth={2.2} aria-hidden />
                Drop files to attach
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

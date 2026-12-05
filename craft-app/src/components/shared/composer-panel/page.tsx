import { Paperclip } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'

import {
  DemoControlGroup,
  DemoSettings,
  DemoSwitch,
  DemoTextField,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import {
  ComposerPanel,
  DEFAULT_PROVIDERS,
  type ComposerAttachment,
  type ComposerPermission,
  type ComposerSubmitPayload,
} from '@/components/ui/composer-panel'

const PERMISSIONS: readonly ComposerPermission[] = ['auto', 'manual', 'plan', 'bypass']
const PERMISSION_LABELS: Record<ComposerPermission, string> = {
  auto: 'Auto',
  manual: 'Manual',
  plan: 'Plan',
  bypass: 'Bypass',
}
const DEFAULT_PLACEHOLDER = 'Ask anything, @ to add context'
// how long the fake reply streams before the panel returns to idle
const REPLY_MS = 2800
const MODEL_NAMES = new Map(
  DEFAULT_PROVIDERS.flatMap((provider) => provider.models.map((model) => [model.id, model.name])),
)
const DICTATION = 'Make the empty state friendlier and add a retry button.'

const DEFAULTS = {
  streaming: false,
  showStatus: true,
  permission: 'auto' as ComposerPermission,
  placeholder: DEFAULT_PLACEHOLDER,
}

const COMPONENT_DEFAULTS = { permission: 'auto', status: 'idle', placeholder: DEFAULT_PLACEHOLDER }

const PROPS: DemoPropDoc[] = [
  {
    name: 'value',
    type: 'string',
    description: 'Prompt text. Pair with `onValueChange`, or use `defaultValue`.',
  },
  {
    name: 'onSubmit',
    type: '(payload: ComposerSubmitPayload) => void',
    description:
      'Enter or the send button. Gets `{ text, attachments, permission, model, effort }`; the prompt and tiles clear after.',
  },
  {
    name: 'status',
    type: "'idle' | 'streaming'",
    default: "'idle'",
    description: 'While streaming the send button turns into a stop square and calls `onStop`.',
  },
  { name: 'onStop', type: '() => void', description: 'Stop button while streaming.' },
  {
    name: 'permission',
    type: "'auto' | 'manual' | 'plan' | 'bypass'",
    default: "'auto'",
    description: 'Permission mode. Bypass all is drawn in amber. Pair with `onPermissionChange`.',
  },
  {
    name: 'providers',
    type: 'ComposerProvider[]',
    default: 'DEFAULT_PROVIDERS',
    description: 'Providers on the picker rail, each with its models `{ id, name, description? }`.',
  },
  {
    name: 'model',
    type: 'string',
    default: 'first model',
    description: 'Selected model id. Pair with `onModelChange`.',
  },
  {
    name: 'effort',
    type: "'low' | 'medium' | 'high'",
    default: "'medium'",
    description: 'Reasoning effort, set under the chosen model. Pair with `onEffortChange`.',
  },
  {
    name: 'attachments',
    type: 'ComposerAttachment[]',
    description:
      'Tiles above the prompt. Pair with `onAttachmentsChange`, or use `defaultAttachments`.',
  },
  {
    name: 'simulateProgress',
    type: 'boolean',
    default: 'true',
    description: 'Fake the upload of tiles below 100 %. Turn off when you report real progress.',
  },
  { name: 'branch', type: 'string', description: 'Git branch in the status tab.' },
  { name: 'folder', type: 'string', description: 'Folder name in the status tab.' },
  {
    name: 'context',
    type: '{ used: number; limit: number }',
    description: 'Token meter in the status tab; amber from 75 %, red from 90 %.',
  },
  {
    name: 'onTakeScreenshot',
    type: '() => void',
    description: 'Shows "Take screenshot" in the + menu.',
  },
  { name: 'onAddContext', type: '() => void', description: 'Shows "Add context" in the + menu.' },
  { name: 'onVoice', type: '() => void', description: 'Shows the mic button.' },
  {
    name: 'placeholder',
    type: 'string',
    default: `'${DEFAULT_PLACEHOLDER}'`,
    description: 'Prompt placeholder.',
  },
  { name: 'className', type: 'string', description: 'Merged onto the root.' },
]

type SentMessage = { id: number; text: string; attachments: number; model: string }

export function ComposerPanelPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { streaming, showStatus, permission, placeholder } = settings.values
  const [text, setText] = useState('')
  const [attachments, setAttachments] = useState<ComposerAttachment[]>([])
  const [sent, setSent] = useState<SentMessage[]>([])
  const replyTimer = useRef<number | undefined>(undefined)

  useEffect(() => () => window.clearTimeout(replyTimer.current), [])

  const handleSubmit = (payload: ComposerSubmitPayload) => {
    setSent((previous) => [
      ...previous.slice(-1),
      {
        id: Date.now(),
        text: payload.text,
        attachments: payload.attachments.length,
        model: MODEL_NAMES.get(payload.model) ?? payload.model,
      },
    ])
    settings.set('streaming', true)
    window.clearTimeout(replyTimer.current)
    replyTimer.current = window.setTimeout(() => settings.set('streaming', false), REPLY_MS)
  }

  const handleStop = () => {
    window.clearTimeout(replyTimer.current)
    settings.set('streaming', false)
  }

  const handleScreenshot = () => {
    setAttachments((previous) => [
      ...previous,
      {
        id: crypto.randomUUID(),
        name: 'Screenshot 2026-12-05 at 10.42.png',
        kind: 'image',
        src: '/photo-splat/colors-thumb.jpg',
        progress: 0,
      },
    ])
  }

  const usage = toUsageSnippet({
    component: 'ComposerPanel',
    from: '@/components/ui/composer-panel',
    props: {
      value: { expression: 'prompt' },
      onValueChange: { expression: 'setPrompt' },
      permission,
      status: streaming ? 'streaming' : 'idle',
      branch: showStatus ? 'feat/composer' : undefined,
      folder: showStatus ? 'craft-app' : undefined,
      context: showStatus ? { expression: '{ used: 48_200, limit: 200_000 }' } : undefined,
      placeholder,
      onSubmit: { expression: 'send' },
      onStop: { expression: 'stop' },
    },
    defaults: COMPONENT_DEFAULTS,
  })

  return (
    <DemoPage
      eyebrow="ui / composer-panel"
      title="Composer Panel"
      description="A prompt card for coding agents. Attach files from the + menu, by pasting or by dropping them on the card; pick how much the agent may do and which model runs it, with an effort level per model. Enter sends, Shift+Enter adds a line, and while a reply streams the send button becomes stop."
      align="stretch"
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoSwitch
            label="Streaming"
            checked={streaming}
            onCheckedChange={(next) => settings.set('streaming', next)}
          />
          <DemoSwitch
            label="Show status tab"
            checked={showStatus}
            onCheckedChange={(next) => settings.set('showStatus', next)}
          />
          <DemoControlGroup
            title="Permission"
            options={PERMISSIONS}
            value={permission}
            format={(value) => PERMISSION_LABELS[value]}
            onChange={(next) => settings.set('permission', next)}
          />
          <DemoTextField
            label="Placeholder"
            value={placeholder}
            onValueChange={(next) => settings.set('placeholder', next)}
            maxLength={80}
          />
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/composer-panel/'], usage, props: PROPS }}
    >
      <div className="mx-auto flex min-h-[26rem] w-full max-w-xl flex-col justify-end gap-6 py-4">
        <ol aria-label="Sent messages" className="flex flex-col items-end gap-2">
          <AnimatePresence initial={false}>
            {sent.map((message) => (
              <motion.li
                key={message.id}
                layout
                initial={{ opacity: 0, y: 8, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}
                className="flex max-w-[80%] flex-col items-end gap-1"
              >
                {message.text && (
                  <p className="rounded-2xl rounded-br-md bg-foreground/[0.06] px-3.5 py-2 text-sm text-foreground">
                    {message.text}
                  </p>
                )}
                <span className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                  {message.attachments > 0 && (
                    <>
                      <Paperclip className="size-3" aria-hidden />
                      {message.attachments} ·
                    </>
                  )}
                  {message.model}
                </span>
              </motion.li>
            ))}
          </AnimatePresence>
          {sent.length === 0 && (
            <li className="self-center text-sm text-muted-foreground">
              Type a prompt and press Enter.
            </li>
          )}
        </ol>

        <ComposerPanel
          value={text}
          onValueChange={setText}
          attachments={attachments}
          onAttachmentsChange={setAttachments}
          permission={permission}
          onPermissionChange={(next) => settings.set('permission', next)}
          status={streaming ? 'streaming' : 'idle'}
          onSubmit={handleSubmit}
          onStop={handleStop}
          onTakeScreenshot={handleScreenshot}
          onAddContext={() =>
            setText((previous) => `${previous}${previous && !previous.endsWith(' ') ? ' ' : ''}@`)
          }
          onVoice={() => setText((previous) => (previous ? `${previous} ${DICTATION}` : DICTATION))}
          branch={showStatus ? 'feat/composer' : undefined}
          folder={showStatus ? 'craft-app' : undefined}
          context={showStatus ? { used: 48_200, limit: 200_000 } : undefined}
          placeholder={placeholder}
        />
      </div>
    </DemoPage>
  )
}

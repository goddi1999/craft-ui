import { useState } from 'react'

import { DemoSettings, DemoTextField, useDemoSettings } from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { ChatMinimap, type ChatMinimapMessage } from '@/components/ui/chat-minimap'

const MESSAGES: ChatMinimapMessage[] = [
  { id: 'q1', role: 'user', text: 'list all my projects' },
  {
    id: 'a1',
    role: 'assistant',
    content: (
      <>
        <p>You have four projects on this account:</p>
        <ul>
          <li><strong>marketing-site</strong>, production, last deployed 2 hours ago</li>
          <li><strong>docs</strong>, production, last deployed yesterday</li>
          <li><strong>dashboard</strong>, preview only</li>
          <li><strong>playground</strong>, paused</li>
        </ul>
        <p>Want details on any of them?</p>
      </>
    ),
  },
  { id: 'q2', role: 'user', text: 'show me my latest deployment' },
  {
    id: 'a2',
    role: 'assistant',
    content: (
      <>
        <p>The latest deployment is <strong>marketing-site</strong> from the main branch. The build took 48 seconds and passed every check.</p>
        <p>It is serving production traffic in three regions. Open the build log to see each step, or compare it with the previous deployment to see what changed.</p>
      </>
    ),
  },
  { id: 'q3', role: 'user', text: 'is it possible to revert a deployment?' },
  {
    id: 'a3',
    role: 'assistant',
    content: (
      <>
        <p>Yes. Rolling back points production at an earlier deployment instantly; nothing is rebuilt.</p>
        <ol>
          <li>Open the project and go to Deployments.</li>
          <li>Find the deployment you want to go back to.</li>
          <li>Choose Promote to production from its menu.</li>
        </ol>
        <p>On the free plan you can roll back to the previous production deployment only. Paid plans can pick any earlier one.</p>
      </>
    ),
  },
  { id: 'q4', role: 'user', text: 'I need a refund for my accidental upgrade' },
  {
    id: 'a4',
    role: 'assistant',
    content: (
      <>
        <p>I can help with that. I have opened a refund request for the upgrade on your account. Pick the invoice it applies to and submit the form below.</p>
        <p>Once it is processed, the money goes back to your original payment method within five to ten business days.</p>
      </>
    ),
  },
  { id: 'q5', role: 'user', text: 'how do I enable the firewall on my project?' },
  {
    id: 'a5',
    role: 'assistant',
    content: (
      <>
        <p>Turning on the firewall takes a minute:</p>
        <ol>
          <li>Open the project dashboard.</li>
          <li>Go to the Firewall tab.</li>
          <li>Click Configure.</li>
        </ol>
        <p>From there you can turn on bot protection, add rules that block or challenge requests by IP, header or path, and start in log-only mode to watch traffic before enforcing anything.</p>
        <p>When you are happy with the rules, review the changes and publish them to production.</p>
      </>
    ),
  },
  { id: 'q6', role: 'user', text: 'which regions can I deploy to?' },
  {
    id: 'a6',
    role: 'assistant',
    content: (
      <>
        <p>Static files are cached in every edge location, so visitors get them from close by wherever they are.</p>
        <p>Server functions run in one region by default. You can choose any of the eighteen compute regions, or several, from the project settings. Pick the one closest to your database for the fastest responses.</p>
      </>
    ),
  },
]

const DEFAULTS = { placeholder: 'Send a message' }

const PROPS: DemoPropDoc[] = [
  { name: 'messages', type: 'ChatMinimapMessage[]', description: "{ id, role: 'user', text } questions and { id, role: 'assistant', content } replies, in order." },
  { name: 'placeholder', type: 'string', default: "'Send a message'", description: 'Composer placeholder text.' },
  { name: 'onJump', type: '(id) => void', description: 'Called with the question picked from the index.' },
  { name: 'className', type: 'string', description: 'Merged onto the chat. Set a height; the transcript scrolls inside it.' },
]

export function ChatMinimapPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { placeholder } = settings.values
  const [jumped, setJumped] = useState<string | null>(null)

  const usage = toUsageSnippet({
    component: 'ChatMinimap',
    from: '@/components/ui/chat-minimap',
    props: { messages: { expression: 'messages' }, placeholder, className: 'h-[32rem]' },
    defaults: { placeholder: 'Send a message' },
  })

  return (
    <DemoPage
      eyebrow="ui / chat-minimap"
      title="Chat Minimap"
      description="A long chat with a question index. Press Questions and every question you asked flies out of the transcript into a stack above the composer while the rest blurs and dims. Hover one to mark it; pick it and the stack flies home as the chat scrolls there, the blur clears and the question stays dark for a beat."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoTextField label="Placeholder" value={placeholder} onValueChange={(next) => settings.set('placeholder', next)} maxLength={32} />
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/chat-minimap/'], usage, props: PROPS }}
    >
      <div data-testid="stage" className="flex w-full max-w-[40rem] flex-col items-center gap-3">
        <ChatMinimap
          messages={MESSAGES}
          placeholder={placeholder}
          onJump={(id) => setJumped(MESSAGES.find((m) => m.id === id && m.role === 'user')?.id ?? null)}
          className="h-[30rem]"
        />
        <p className="m-0 h-5 text-sm text-muted-foreground" aria-live="polite">
          {jumped ? `Jumped to question ${jumped.slice(1)}` : 'Press Questions in the composer'}
        </p>
      </div>
    </DemoPage>
  )
}

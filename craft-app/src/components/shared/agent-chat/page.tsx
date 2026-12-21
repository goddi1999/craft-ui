import { CodeBlock } from '@/components/shared/code-block'
import { DemoSettings } from '@/components/shared/demo-controls'
import type { DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { AGENT_CHAT_SCRIPT, AgentChat } from '@/components/ui/agent-chat'

const PROPS: DemoPropDoc[] = [
  {
    name: 'script',
    type: 'AgentChatScript',
    default: 'AGENT_CHAT_SCRIPT',
    description:
      'What the demo plays: the dictation as heard and tidied, the thinking steps with their reasons, and the reply.',
  },
  {
    name: 'model',
    type: 'string',
    default: "'Opus 5.5'",
    description: 'The model chip next to the plus button.',
  },
  {
    name: 'effort',
    type: 'string',
    default: "'Medium'",
    description: 'Shown muted after the model name.',
  },
  {
    name: 'placeholder',
    type: 'string',
    default: "'Frag Claude'",
    description: "The empty field's text, also its accessible name.",
  },
  {
    name: 'onSend',
    type: '(message: string) => void',
    description: 'Called with the message when it is sent. The reply is the script’s either way.',
  },
]

const SCRIPT_JSON = JSON.stringify(AGENT_CHAT_SCRIPT, null, 2)

export function AgentChatPage() {
  return (
    <DemoPage
      eyebrow="ui / agent-chat"
      title="Agent Chat"
      description="Type, or tap the mic: the voice-note recording pill runs while a demo dictation streams in like live Whisper, and tidies itself when you stop. Send it: prompt-box's status line names each thinking step while Send turns into Stop, then the reply streams into a bubble and the steps fold above it, each tappable to ask why. Everything is scripted, nothing is transcribed or generated."
      settings={
        <DemoSettings>
          <div className="flex flex-col gap-2">
            <p className="text-sm font-medium">Script</p>
            <CodeBlock
              code={SCRIPT_JSON}
              language="json"
              filename="agent-chat.script.json"
              className="max-h-96 overflow-auto"
            />
          </div>
        </DemoSettings>
      }
      docs={{
        paths: ['src/components/ui/agent-chat/', 'src/components/ui/prompt-box/'],
        usage: `import { AgentChat } from '@/components/ui/agent-chat'

<AgentChat onSend={(message) => console.log(message)} />`,
        props: PROPS,
      }}
    >
      <AgentChat className="mx-auto py-6" />
    </DemoPage>
  )
}

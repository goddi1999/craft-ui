import { motion, useReducedMotion } from 'motion/react'

import { AgentComputerIcon } from '@/components/ui/agent-computer-icon'
import { cn } from '@/lib/utils'

import { AGENT_BOT, AGENT_CHAT_SCRIPT, WORD_SPRING } from './agent-chat.constants'
import type { AgentChatProps } from './agent-chat.types'
import { AgentChatComposer } from './agent-chat-composer'
import { ReplyActions, StreamedReply, ThinkingSteps } from './agent-chat-thread'
import { useAgentChat } from './use-agent-chat'

// the bot's 32px plus the 8px gap, so steps and actions line up with the bubble
const AFTER_BOT = 'pl-10'

/**
 * A scripted agent chat: dictate or type, watch the transcript tidy itself, then the
 * agent thinks in steps (shown live in the prompt box's status line, tappable for why
 * afterwards) and streams its reply into a bubble.
 * Nothing is transcribed or generated; it plays `script`.
 */
export function AgentChat({
  script = AGENT_CHAT_SCRIPT,
  placeholder = 'Frag Claude',
  onSend,
  className,
  ...props
}: AgentChatProps) {
  const reduced = useReducedMotion() ?? false
  const chat = useAgentChat(script, onSend)
  const { phase, sent } = chat

  return (
    <div
      data-slot="agent-chat"
      data-phase={phase}
      className={cn('flex w-full max-w-[440px] flex-col gap-6', className)}
      {...props}
    >
      {sent && (
        // a fresh thread per message, so every word and step animates from the start
        <div key={sent} className="flex flex-col gap-5">
          <motion.p
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={WORD_SPRING}
            className="max-w-[85%] origin-bottom-right self-end rounded-3xl bg-primary px-3.5 py-[9px] text-[15px] leading-[22px] font-medium text-primary-foreground"
          >
            {sent}
          </motion.p>
          {/* the live steps run in the prompt box; once it has thought they fold up here */}
          {phase !== 'thinking' && chat.stepsShown > 0 && (
            <ThinkingSteps
              steps={script.steps.slice(0, chat.stepsShown)}
              className={chat.replied ? AFTER_BOT : undefined}
            />
          )}
          {chat.replied && (
            // the agent bot signs its reply at the top, where reading starts
            <div className="flex items-start gap-2">
              <AgentComputerIcon
                {...AGENT_BOT}
                size={32}
                motion={phase === 'done' ? 'wink' : 'thinking'}
                className="mt-1 shrink-0"
              />
              <StreamedReply text={script.reply} stopped={chat.stopped} onDone={chat.finishReply} />
            </div>
          )}
          {phase === 'done' && chat.replied && (
            <ReplyActions text={script.reply} onRestart={chat.restart} className={AFTER_BOT} />
          )}
        </div>
      )}

      <AgentChatComposer chat={chat} steps={script.steps} placeholder={placeholder} />
    </div>
  )
}

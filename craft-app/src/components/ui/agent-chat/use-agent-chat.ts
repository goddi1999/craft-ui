import { useEffect, useEffectEvent, useMemo, useState } from 'react'

import { HEARD_WORD_MS, STEP_MS, SWAP_SETTLE_MS, SWAP_STEP_MS } from './agent-chat.constants'
import type { AgentChatPhase, AgentChatScript } from './agent-chat.types'
import { dictationParts, heardWords, joinText, tidiedText } from './agent-chat.utils'

/**
 * The scripted exchange: dictation streams in word by word, stopping tidies it,
 * sending runs the thinking steps one by one and then the reply.
 */
export function useAgentChat(script: AgentChatScript, onSend?: (message: string) => void) {
  const words = useMemo(() => heardWords(script.transcript), [script.transcript])
  const [phase, setPhase] = useState<AgentChatPhase>('idle')
  const [draft, setDraft] = useState('')
  // the dictation plays words `from` to `heard`; the next one picks up where this one stopped
  const [from, setFrom] = useState(0)
  const [heard, setHeard] = useState(0)
  const [swapped, setSwapped] = useState(0)
  const [sendAfterTidy, setSendAfterTidy] = useState(false)
  const [sent, setSent] = useState<string | null>(null)
  const [stepsShown, setStepsShown] = useState(0)
  // the reply has begun (it stays on screen after a stop), and whether Stop cut the turn short
  const [replied, setReplied] = useState(false)
  const [stopped, setStopped] = useState(false)

  const parts = dictationParts(script.transcript, words, from, heard)
  // how many parts the tidy pass swaps, one after another
  const changed = parts.filter((part) => part.clean !== null).length

  useEffect(() => {
    if (phase !== 'listening' || heard >= words.length) return
    const timer = setTimeout(() => setHeard((count) => count + 1), HEARD_WORD_MS)
    return () => clearTimeout(timer)
  }, [phase, heard, words.length])

  // the tidied text lands in the field, or goes straight out if Send stopped the dictation
  const finishTidy = useEffectEvent(() => {
    const text = joinText(draft, tidiedText(parts))
    setSwapped(0)
    setSendAfterTidy(false)
    if (sendAfterTidy) send(text)
    else {
      setDraft(text)
      setPhase('idle')
    }
  })

  useEffect(() => {
    if (phase !== 'cleaning') return
    const tidying = swapped < changed
    const timer = setTimeout(
      tidying ? () => setSwapped((count) => count + 1) : finishTidy,
      tidying ? SWAP_STEP_MS : SWAP_SETTLE_MS,
    )
    return () => clearTimeout(timer)
  }, [phase, swapped, changed])

  // each step runs for STEP_MS; when the last one finishes the reply starts
  useEffect(() => {
    if (phase !== 'thinking') return
    const last = stepsShown >= script.steps.length
    const timer = setTimeout(() => {
      setStepsShown((count) => count + 1)
      if (!last) return
      setReplied(true)
      setPhase('replying')
    }, STEP_MS)
    return () => clearTimeout(timer)
  }, [phase, stepsShown, script.steps.length])

  function send(text: string) {
    const message = text.trim()
    if (!message) return
    onSend?.(message)
    setSent(message)
    setDraft('')
    setFrom(0)
    setHeard(0)
    setStepsShown(1)
    setReplied(false)
    setStopped(false)
    setPhase('thinking')
  }

  const busy = phase === 'thinking' || phase === 'replying'

  return {
    phase,
    busy,
    draft,
    setDraft,
    parts,
    swapped,
    // the demo has said everything it has; the waveform goes quiet
    exhausted: heard >= words.length,
    elapsedMs: (heard - from) * HEARD_WORD_MS,
    totalMs: (words.length - from) * HEARD_WORD_MS,
    sent,
    // the last shown step is still running while thinking
    stepsShown: Math.min(stepsShown, script.steps.length),
    activeStep: phase === 'thinking' && stepsShown <= script.steps.length ? stepsShown - 1 : -1,
    startListening: () => {
      if (busy) return
      // with nothing left to say, or an empty field, the demo starts from the top
      const start = draft.trim() && heard < words.length ? heard : 0
      setFrom(start)
      setHeard(start)
      setPhase('listening')
    },
    cancelListening: () => {
      setHeard(from)
      setPhase('idle')
    },
    stopListening: (thenSend = false) => {
      // the transcriber flushes the phrase it is on, so every stop ends on a tidy boundary
      const segment = words[heard - 1]?.segment
      const end = words.findIndex((word, index) => index >= heard && word.segment !== segment)
      if (segment !== undefined) setHeard(end === -1 ? words.length : end)
      setSwapped(0)
      setSendAfterTidy(thenSend)
      setPhase('cleaning')
    },
    send: () => send(draft),
    replied,
    stopped,
    finishReply: () => setPhase('done'),
    /** Stop while it thinks or writes: thinking ends where it is, a started reply lands whole. */
    stop: () => {
      if (!busy) return
      setStopped(true)
      setPhase('done')
    },
    restart: () => {
      setSent(null)
      setReplied(false)
      setStopped(false)
      setFrom(0)
      setHeard(0)
      setStepsShown(0)
      setPhase('idle')
    },
  }
}

export type AgentChatState = ReturnType<typeof useAgentChat>

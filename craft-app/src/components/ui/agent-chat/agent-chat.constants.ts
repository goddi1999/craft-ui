import type { AgentChatScript } from './agent-chat.types'

// ms between dictated words; the transcript arrives a word at a time like live speech
export const HEARD_WORD_MS = 120
// ms between tidied segments swapping in after you stop
export const SWAP_STEP_MS = 90
// ms after the last swap before the field is editable again
export const SWAP_SETTLE_MS = 350
// ms per thinking step, and between reply words
export const STEP_MS = 950
export const REPLY_WORD_MS = 45

// the recording pill from voice-note: six bars, and its spring for sliding in
export const RECORD_BARS = 6
export const RECORD_SPRING = { type: 'spring', stiffness: 400, damping: 40 } as const
// the reply bubble growing a line at a time, as in streaming-reply
export const SIZE_SPRING = { type: 'spring', stiffness: 260, damping: 26, mass: 1 } as const
// px: the bubble's py-[9px], and one line of 15px text at 1.45
export const BUBBLE_PAD_Y = 9
export const BUBBLE_LINE = 22

// words rising and sharpening, as in streaming-reply
export const WORD_SPRING = { type: 'spring', stiffness: 340, damping: 26, mass: 1 } as const
// strong ease-out for the verdict fill
export const EASE_OUT = [0.23, 1, 0.32, 1] as const

export const VERDICT_BANDS = ['Schwach', 'Okay', 'Gut', 'Stark'] as const

export const AGENT_CHAT_SCRIPT: AgentChatScript = {
  transcript: [
    { heard: 'kurz für kontext', clean: 'Kurz für Kontext:' },
    { heard: 'dieser mann hat gestern', clean: 'Dieser Mann hat gestern' },
    { heard: 'ein software systemtechnik der quasi', clean: 'als Software-Systemtechniker' },
    { heard: 'einen vortrag gehalten über ai', clean: 'einen Vortrag über KI' },
    { heard: 'und die ganze infrastruktur', clean: 'und die ganze Infrastruktur gehalten.' },
    { heard: 'ich hab ihm gesagt er bekommt', clean: 'Ich habe ihm gesagt, er bekommt' },
    { heard: 'eine kurze nachricht', clean: 'eine kurze Nachricht.' },
    {
      heard: 'ich fand das thema compliance sehr sehr interessant',
      clean: 'Das Thema Compliance fand ich sehr interessant,',
    },
    { heard: 'und will da mehr erfahren ja', clean: 'dazu möchte ich mehr erfahren.' },
    {
      heard: 'deswegen schreib mir eine kurze nachricht',
      clean: 'Schreib mir bitte eine kurze Nachricht,',
    },
    { heard: 'die ich auf linkedin senden kann', clean: 'die ich auf LinkedIn senden kann.' },
  ],
  steps: [
    {
      title: 'Kontext lesen',
      why: 'Du hast diktiert. Ich ziehe heraus, wer er ist und worüber er gesprochen hat: KI, Infrastruktur, Compliance.',
    },
    {
      title: 'Ton wählen',
      why: 'LinkedIn, Erstkontakt nach einem Vortrag: kurz, freundlich und per Sie.',
    },
    {
      title: 'Aufhänger setzen',
      why: 'Compliance war dein Punkt, also steht es im zweiten Satz, nicht am Ende.',
    },
    {
      title: 'Entwurf schreiben',
      why: 'Unter 300 Zeichen passt die Nachricht in eine Kontaktanfrage.',
    },
  ],
  reply:
    'Hallo, vielen Dank für Ihren Vortrag gestern über KI und die Infrastruktur dahinter. Besonders der Teil zu Compliance hat mich interessiert, dazu würde ich gern mehr erfahren. Hätten Sie Lust auf einen kurzen Austausch? Viele Grüße',
  verdict: {
    level: 70,
    note: 'Passt in eine Kontaktanfrage. Ein Name in der Anrede macht sie persönlicher.',
  },
}

import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp, type LucideIcon } from 'lucide-react'

import { PALETTE, type PaletteColor } from '@/lib/colors'

import type {
  Grade,
  GradeDirection,
  BloomLevel,
  LearningQuestion,
  QuestionComponent,
} from './question-tour.types'

/** Name and grading rule shown for each component. */
export const STEPS: Record<QuestionComponent, { title: string; rule: string }> = {
  'swipe-deck': {
    title: 'Erinnern',
    rule: 'Selbsteinschätzung: aufdecken, dann ziehen. Links Nochmal, unten Schwer, oben Gut, rechts Leicht.',
  },
  'blank-text': {
    title: 'Lücke',
    rule: 'Schlüsselwort: richtig, wenn das Wort oder eine seiner Schreibweisen getippt wird.',
  },
  'conjugation-quiz': {
    title: 'Auswahl',
    rule: 'Mehrfachauswahl: richtig, wenn genau die richtigen Antworten gewählt sind.',
  },
  'input-dissolution': {
    title: 'Freitext',
    rule: 'Kriterien: jedes Kriterium gibt Punkte, wenn sein Begriff oder eine Variante vorkommt.',
  },
}

export const BLOOM_LABELS: Record<BloomLevel, string> = {
  remember: 'Erinnern',
  understand: 'Verstehen',
  apply: 'Anwenden',
  analyze: 'Analysieren',
  evaluate: 'Bewerten',
  create: 'Erschaffen',
}

export const SAMPLE_QUESTION: LearningQuestion = {
  id: 'frage_1',
  bloomLevel: 'remember',
  topic: ['Dekubitus', 'Kategorien'],
  source: {
    kind: 'text',
    cloudFileId: 'pflege-grundlagen-pdf',
    sourceChunkKey: 'chunk-4',
    pdfPageNo: 14,
    quote:
      'Kategorie 1: nicht wegdrückbare Rötung bei intakter Haut, meist über einem Knochenvorsprung.',
  },
  core: {
    prompt: 'Woran erkennst du einen Dekubitus der Kategorie 1?',
    shortAnswer: 'nicht wegdrückbare Rötung',
    oneSentence:
      'Ein Dekubitus der Kategorie 1 zeigt sich als nicht wegdrückbare Rötung bei intakter Haut.',
    explanation:
      'Drückst du mit dem Finger auf die Rötung, wird sie nicht weiß. Die Haut ist noch geschlossen.',
  },
  keyword: {
    text: 'nicht wegdrückbare Rötung',
    aliases: ['nicht-wegdrückbare Rötung', 'nicht wegdrückbares Erythem'],
  },
  choices: {
    prompt: 'Welche Merkmale passen zu Kategorie 1?',
    correct: ['nicht wegdrückbare Rötung', 'intakte Haut'],
    distractors: [
      'Blase mit klarer Flüssigkeit',
      'sichtbarer Knochen',
      'Wunde bis ins Unterhautfettgewebe',
    ],
  },
  criteria: [
    {
      index: 0,
      label: 'Nennt, dass die Haut intakt ist',
      points: 5,
      required_terms: [{ term: 'intakt', variants: ['geschlossen', 'unverletzt'] }],
    },
    {
      index: 1,
      label: 'Nennt die Rötung, die auf Fingerdruck nicht weiß wird',
      points: 5,
      required_terms: [{ term: 'Rötung', variants: ['Erythem', 'gerötet'] }],
    },
  ],
  components: ['swipe-deck', 'blank-text', 'conjugation-quiz', 'input-dissolution'],
}

/** Self-grades of the flash card, with the next review and the drag direction for each. */
export const GRADES: { label: Grade; due: string; direction: GradeDirection; icon: LucideIcon }[] =
  [
    { label: 'Nochmal', due: '10 Min', direction: 'left', icon: ChevronLeft },
    { label: 'Schwer', due: '15 Min', direction: 'down', icon: ChevronDown },
    { label: 'Gut', due: '6 Tage', direction: 'up', icon: ChevronUp },
    { label: 'Leicht', due: '9 Tage', direction: 'right', icon: ChevronRight },
  ]

export const CORRECT_COLOR = PALETTE.green
export const WRONG_COLOR = PALETTE.red
export const ACCENT: PaletteColor = 'royal'

export const EASE_OUT = [0.23, 1, 0.32, 1] as const

/** Every step is one card of this size, so the tour never changes height between steps. */
export const CARD_HEIGHT = 'h-[26rem]'
/** The choice step has a small card with its options around it: as tall as a card and its deck. */
export const CHOICE_STAGE = 'min-h-[28rem]'
/** The row under the card: grades, a check button or a hint. Same height in every step. */
export const ACTION_ROW = 'flex h-20 w-full items-center justify-center'

// a new card grows from its centre into place
export const CARD_ENTER = { duration: 0.22, ease: EASE_OUT } as const
export const CARD_ENTER_SCALE = 0.9

// the cards behind the top one, as in Swipe Deck: each a step smaller, lower and darker
export const STACK_LEVELS = [2, 1] as const
export const STACK_SCALE = 0.055
export const STACK_Y = 26
export const STACK_DIM = 0.22

// a pressed control squeezes to this and comes back without going past its size
export const PRESS_SCALE = 0.6
export const PRESS = { type: 'spring', duration: 0.25, bounce: 0 } as const

export const WEIGHT_CLASS = { bold: 'font-semibold', regular: 'font-normal' } as const

/** Quieter text that still reads on the grey of a card: `muted-foreground` is too light there. */
export const SOFT_TEXT = 'text-foreground/70'

/** The plain card face of the steps without dragging. */
export const CARD_FACE = 'size-full rounded-3xl bg-muted text-center'

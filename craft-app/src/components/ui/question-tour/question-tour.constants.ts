import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp, type LucideIcon } from 'lucide-react'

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

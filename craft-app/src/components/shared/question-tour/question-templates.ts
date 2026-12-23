import { SAMPLE_QUESTION, type LearningQuestion } from '@/components/ui/question-tour'

const ARRAY_LIST: LearningQuestion = {
  id: 'frage_1',
  bloomLevel: 'remember',
  topic: ['Java', 'ArrayList'],
  source: {
    kind: 'text',
    cloudFileId: 'java-grundlagen-pdf',
    sourceChunkKey: 'chunk-4',
    pdfPageNo: 14,
    quote:
      'Eine ArrayList ist eine dynamische Datenstruktur, deren Größe zur Laufzeit verändert werden kann.',
  },
  core: {
    prompt: 'Was ist eine ArrayList in Java?',
    shortAnswer: 'Dynamische Datenstruktur',
    oneSentence:
      'Eine ArrayList ist eine dynamische Datenstruktur, deren Größe zur Laufzeit verändert werden kann.',
    explanation:
      'Im Gegensatz zu einem normalen Array hat eine ArrayList keine feste Größe. Elemente können hinzugefügt und entfernt werden.',
  },
  keyword: {
    text: 'dynamische Datenstruktur',
    aliases: ['dynamische Liste', 'dynamisches Array', 'veränderbare Liste'],
  },
  choices: {
    prompt: 'Welche Merkmale treffen auf eine ArrayList zu?',
    correct: ['dynamische Größe', 'Elemente können hinzugefügt und entfernt werden'],
    distractors: [
      'feste Größe',
      'speichert ausschließlich Zahlen',
      'Elemente können nicht entfernt werden',
    ],
  },
  criteria: [
    {
      index: 0,
      label: 'Nennt die dynamische Größe der ArrayList',
      points: 5,
      required_terms: [
        {
          term: 'dynamisch',
          variants: ['dynamische Größe', 'veränderbare Größe', 'variable Größe'],
        },
      ],
    },
    {
      index: 1,
      label: 'Nennt das Hinzufügen und Entfernen von Elementen',
      points: 5,
      required_terms: [
        { term: 'hinzufügen', variants: ['add', 'einfügen', 'erweitern'] },
        { term: 'entfernen', variants: ['remove', 'löschen', 'gelöscht'] },
      ],
    },
  ],
  components: ['swipe-deck', 'conjugation-quiz', 'blank-text', 'input-dissolution'],
}

const PERSONAL_DATA: LearningQuestion = {
  id: 'frage_1',
  bloomLevel: 'remember',
  topic: ['Datenschutz', 'DSGVO', 'Personenbezogene Daten'],
  source: {
    kind: 'text',
    cloudFileId: 'datenschutz-grundlagen-pdf',
    sourceChunkKey: 'chunk-4',
    pdfPageNo: 14,
    quote:
      'Personenbezogene Daten sind alle Informationen, die sich auf eine identifizierte oder identifizierbare natürliche Person beziehen.',
  },
  core: {
    prompt: 'Was sind personenbezogene Daten?',
    shortAnswer: 'Informationen über eine identifizierte oder identifizierbare Person',
    oneSentence:
      'Personenbezogene Daten sind Informationen, die sich auf eine identifizierte oder identifizierbare natürliche Person beziehen.',
    explanation:
      'Dazu gehören beispielsweise Namen, E-Mail-Adressen, Telefonnummern oder andere Informationen, durch die eine Person direkt oder indirekt identifiziert werden kann.',
  },
  keyword: {
    text: 'personenbezogene Daten',
    aliases: ['personenbezogene Informationen', 'Daten einer Person', 'personenbezogene Angaben'],
  },
  choices: {
    prompt: 'Welche der folgenden Angaben sind personenbezogene Daten?',
    correct: ['Name einer Person', 'Persönliche E-Mail-Adresse'],
    distractors: [
      'Anzahl der Mitarbeiter eines Unternehmens',
      'Außentemperatur einer Stadt',
      'Anonyme Gesamtumsatzzahl',
    ],
  },
  criteria: [
    {
      index: 0,
      label: 'Nennt Informationen oder Daten',
      points: 5,
      required_terms: [{ term: 'Informationen', variants: ['Daten', 'Angaben'] }],
    },
    {
      index: 1,
      label: 'Nennt den Bezug zu einer identifizierten oder identifizierbaren Person',
      points: 5,
      required_terms: [
        { term: 'Person', variants: ['Mensch', 'natürliche Person'] },
        {
          term: 'identifizierbar',
          variants: ['identifiziert', 'erkennbar', 'identifizierbare', 'identifizierte'],
        },
      ],
    },
  ],
  components: ['swipe-deck', 'blank-text', 'input-dissolution'],
}

const SOCIAL_ROLE: LearningQuestion = {
  id: 'frage_1',
  bloomLevel: 'remember',
  topic: ['Sozialwissenschaften', 'Soziologie', 'Soziale Rollen'],
  source: {
    kind: 'text',
    cloudFileId: 'sozialwissenschaften-grundlagen-pdf',
    sourceChunkKey: 'chunk-4',
    pdfPageNo: 14,
    quote:
      'Eine soziale Rolle bezeichnet die Erwartungen, die an das Verhalten einer Person aufgrund ihrer sozialen Position gestellt werden.',
  },
  core: {
    prompt: 'Was versteht man unter einer sozialen Rolle?',
    shortAnswer: 'Verhaltenserwartungen an eine soziale Position',
    oneSentence:
      'Eine soziale Rolle beschreibt die Verhaltenserwartungen, die mit einer bestimmten sozialen Position verbunden sind.',
    explanation:
      'Eine Lehrkraft soll beispielsweise Wissen vermitteln, gerecht bewerten und Verantwortung übernehmen. Diese Erwartungen gehören zur sozialen Rolle der Lehrkraft.',
  },
  keyword: {
    text: 'soziale Rolle',
    aliases: ['gesellschaftliche Rolle', 'soziale Verhaltenserwartung'],
  },
  choices: {
    prompt: 'Welche Merkmale treffen auf eine soziale Rolle zu?',
    correct: ['Gesellschaftliche Verhaltenserwartungen', 'Verbindung zu einer sozialen Position'],
    distractors: [
      'Genetisch festgelegtes Verhalten',
      'Ausschließlich individuelle Charaktereigenschaften',
      'Unabhängigkeit von gesellschaftlichen Erwartungen',
    ],
  },
  criteria: [
    {
      index: 0,
      label: 'Nennt gesellschaftliche Verhaltenserwartungen',
      points: 5,
      required_terms: [
        {
          term: 'Verhaltenserwartungen',
          variants: ['Erwartungen', 'erwartetes Verhalten', 'gesellschaftliche Erwartungen'],
        },
      ],
    },
    {
      index: 1,
      label: 'Nennt den Bezug zu einer sozialen Position',
      points: 5,
      required_terms: [
        {
          term: 'soziale Position',
          variants: ['gesellschaftliche Position', 'sozialer Status', 'gesellschaftlicher Status'],
        },
      ],
    },
  ],
  components: ['swipe-deck', 'blank-text', 'input-dissolution'],
}

/** Ready questions to load in the demo, by the name on their button. */
export const QUESTION_TEMPLATES = {
  Pflege: SAMPLE_QUESTION,
  Java: ARRAY_LIST,
  Datenschutz: PERSONAL_DATA,
  Soziologie: SOCIAL_ROLE,
} satisfies Record<string, LearningQuestion>

export type QuestionTemplate = keyof typeof QUESTION_TEMPLATES
export const TEMPLATE_NAMES = Object.keys(QUESTION_TEMPLATES) as QuestionTemplate[]

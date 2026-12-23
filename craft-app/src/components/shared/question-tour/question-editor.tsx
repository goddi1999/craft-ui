import { Check, Pencil } from 'lucide-react'
import { useState } from 'react'

import { CodeBlock } from '@/components/shared/code-block'
import type { LearningQuestion } from '@/components/ui/question-tour'

const KEYS = ['core', 'keyword', 'choices', 'criteria', 'components', 'topic'] as const

/** The text as a question, or null while it is not valid JSON or lacks a part the tour reads. */
function parseQuestion(text: string): LearningQuestion | null {
  try {
    const value: unknown = JSON.parse(text)
    if (typeof value !== 'object' || value === null) return null
    const record = value as Record<string, unknown>
    if (!KEYS.every((key) => typeof record[key] === 'object' && record[key] !== null)) return null
    const question = value as LearningQuestion
    const { core, keyword, choices, components, criteria, topic } = question
    const texts = [core.prompt, core.shortAnswer, core.oneSentence, core.explanation, keyword.text]
    const lists = [
      keyword.aliases,
      choices.correct,
      choices.distractors,
      components,
      criteria,
      topic,
    ]
    if (!texts.every((item) => typeof item === 'string') || !lists.every(Array.isArray)) return null
    return components.length > 0 ? question : null
  } catch {
    return null
  }
}

type QuestionEditorProps = {
  question: LearningQuestion
  onChange: (question: LearningQuestion) => void
}

/** The question as JSON. Point at it and press the pencil to edit; valid edits apply as you type. */
export function QuestionEditor({ question, onChange }: QuestionEditorProps) {
  const [editing, setEditing] = useState(false)
  const [text, setText] = useState(() => JSON.stringify(question, null, 2))
  const [valid, setValid] = useState(true)

  const handleChange = (next: string) => {
    setText(next)
    const parsed = parseQuestion(next)
    setValid(parsed !== null)
    if (parsed) onChange(parsed)
  }

  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm font-medium">Fragen-JSON</p>
      <div className="group relative">
        {editing ? (
          <textarea
            value={text}
            onChange={(event) => handleChange(event.target.value)}
            aria-label="Fragen-JSON bearbeiten"
            aria-invalid={!valid}
            spellCheck={false}
            autoFocus
            className="block h-96 w-full resize-y rounded-2xl border bg-muted/40 p-3.5 font-mono text-[13px] leading-6 outline-none focus-visible:ring-2 focus-visible:ring-ring aria-invalid:border-destructive"
          />
        ) : (
          <CodeBlock
            code={text}
            language="json"
            filename={`${question.id}.json`}
            className="max-h-96 overflow-auto"
          />
        )}
        <button
          type="button"
          onClick={() => setEditing((now) => !now)}
          aria-label={editing ? 'Bearbeiten beenden' : 'JSON bearbeiten'}
          className="absolute top-1.5 right-10 grid size-7 cursor-pointer place-items-center rounded-md bg-background/80 text-muted-foreground opacity-0 transition-opacity duration-150 group-hover:opacity-100 hover:text-foreground focus-visible:opacity-100 [@media(hover:none)]:opacity-100"
        >
          {editing ? (
            <Check aria-hidden className="size-4" />
          ) : (
            <Pencil aria-hidden className="size-4" />
          )}
        </button>
      </div>
      {valid ? null : (
        <p role="status" className="text-xs text-destructive">
          Kein gültiges Fragen-JSON. Die Tour zeigt weiter die letzte gültige Fassung.
        </p>
      )}
    </div>
  )
}

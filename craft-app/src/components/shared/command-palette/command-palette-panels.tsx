import { ArrowUp, Upload } from 'lucide-react'
import { useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'

import { useCommandPalette } from '@/components/ui/command-palette'

import { ADD_OPTIONS, CLOUD_FILES, QUESTIONS } from './command-palette.data'

type PanelProps = {
  /** Says what the command did. */
  onRun: (message: string) => void
}

const FOCUS = 'outline-none focus-visible:ring-2 focus-visible:ring-ring'
const TITLE = 'px-1 text-base font-semibold'

/** Every command closes the panel first, so its answer comes at once. */
function useRunAndClose(onRun: PanelProps['onRun']) {
  const { close } = useCommandPalette()
  return (message: string) => {
    close()
    onRun(message)
  }
}

export function AskPanel({ onRun }: PanelProps) {
  const run = useRunAndClose(onRun)
  const [question, setQuestion] = useState('')

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (question.trim()) run(`Asked: ${question.trim()}`)
  }

  return (
    <div className="flex flex-col gap-3 p-4">
      <h2 className={TITLE}>Ask the agent</h2>
      <div className="flex flex-wrap gap-2">
        {QUESTIONS.map((entry) => (
          <button
            key={entry}
            type="button"
            onClick={() => run(`Asked: ${entry}`)}
            className={`min-h-10 touch-manipulation rounded-full bg-muted px-4 text-sm transition-transform duration-150 select-none active:scale-[0.97] ${FOCUS}`}
          >
            {entry}
          </button>
        ))}
      </div>
      <form
        onSubmit={handleSubmit}
        className="flex h-14 items-center gap-2 rounded-2xl bg-muted pr-2 pl-4 focus-within:ring-2 focus-within:ring-ring"
      >
        <input
          data-autofocus
          aria-label="Your question"
          placeholder="Ask about your courses"
          enterKeyHint="send"
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground"
        />
        <button
          type="submit"
          aria-label="Send"
          disabled={!question.trim()}
          className={`grid size-10 place-items-center rounded-full bg-primary text-primary-foreground transition-[scale,opacity] duration-150 active:scale-95 disabled:opacity-35 ${FOCUS}`}
        >
          <ArrowUp className="size-4.5" />
        </button>
      </form>
    </div>
  )
}

export function AddPanel({ onRun }: PanelProps) {
  const run = useRunAndClose(onRun)
  return (
    <div className="flex flex-col gap-3 p-4">
      <h2 className={TITLE}>What do you want to add?</h2>
      <div className="grid grid-cols-2 gap-2">
        {ADD_OPTIONS.map(({ label, detail, icon: Icon }, index) => (
          <button
            key={label}
            type="button"
            data-autofocus={index === 0 || undefined}
            onClick={() => run(`New ${label.toLowerCase()} started`)}
            className={`flex touch-manipulation flex-col gap-1 rounded-2xl bg-muted p-4 text-left text-sm transition-transform duration-150 select-none active:scale-[0.97] ${FOCUS}`}
          >
            <Icon aria-hidden className="mb-3 size-5" />
            <span className="font-medium">{label}</span>
            <span className="text-muted-foreground">{detail}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

export function CloudPanel({ onRun }: PanelProps) {
  const run = useRunAndClose(onRun)
  return (
    <div className="flex flex-col gap-2 p-4">
      <h2 className={TITLE}>Your cloud</h2>
      <div>
        {CLOUD_FILES.map(({ label, detail, icon: Icon }, index) => (
          <button
            key={label}
            type="button"
            data-autofocus={index === 0 || undefined}
            onClick={() => run(`Opened ${label}`)}
            className={`flex h-12 w-full touch-manipulation items-center gap-3 rounded-xl px-3 text-left text-sm select-none hover:bg-muted active:bg-foreground/10 ${FOCUS}`}
          >
            <Icon aria-hidden className="size-4.5 text-muted-foreground" />
            <span className="min-w-0 flex-1 truncate font-medium">{label}</span>
            <span className="text-muted-foreground">{detail}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

export function UploadPanel({ onRun }: PanelProps) {
  const run = useRunAndClose(onRun)
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const count = event.target.files?.length ?? 0
    if (count > 0) run(count === 1 ? '1 file chosen' : `${count} files chosen`)
  }

  return (
    <div className="flex flex-col gap-3 p-4">
      <h2 className={TITLE}>Upload</h2>
      <label className="grid h-44 cursor-pointer place-content-center justify-items-center gap-1 rounded-2xl border border-dashed border-foreground/25 text-sm focus-within:ring-2 focus-within:ring-ring active:bg-muted">
        <Upload aria-hidden className="mb-2 size-6" />
        <span className="font-medium">Choose files</span>
        <span className="text-muted-foreground">They stay on this computer</span>
        <input data-autofocus type="file" multiple onChange={handleChange} className="sr-only" />
      </label>
    </div>
  )
}

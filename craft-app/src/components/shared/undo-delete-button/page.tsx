import { useState } from 'react'

import {
  DemoAction,
  DemoSettings,
  DemoSlider,
  DemoTextField,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { UndoDeleteButton } from '@/components/ui/undo-delete-button'

const DEFAULTS = { seconds: 10, label: 'Delete', cancelLabel: 'Cancel' }

const PROPS: DemoPropDoc[] = [
  { name: 'seconds', type: 'number', default: '10', description: 'Seconds the badge counts down before the delete commits.' },
  { name: 'onDelete', type: '() => void', description: 'Called once the countdown runs out.' },
  { name: 'onCancel', type: '() => void', description: 'Called when Cancel (or Escape) stops the countdown.' },
  { name: 'onPendingChange', type: '(pending: boolean) => void', description: 'Called when the countdown starts and when it ends either way.' },
  { name: 'label', type: 'string', default: "'Delete'", description: 'Text on the red pill.' },
  { name: 'cancelLabel', type: 'string', default: "'Cancel'", description: 'Text on the pale pill while the countdown runs.' },
  { name: 'disabled', type: 'boolean', description: 'Disables the button.' },
  { name: 'className', type: 'string', description: 'Merged onto the button.' },
]

export function UndoDeleteButtonPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { seconds, label, cancelLabel } = settings.values
  const [status, setStatus] = useState<'idle' | 'pending' | 'deleted'>('idle')

  const usage = toUsageSnippet({
    component: 'UndoDeleteButton',
    from: '@/components/ui/undo-delete-button',
    props: { seconds, label, cancelLabel, onDelete: { expression: 'removeFile' } },
    defaults: DEFAULTS,
  })

  return (
    <DemoPage
      eyebrow="ui / undo-delete-button"
      title="Undo Delete Button"
      description="A red delete pill with a grace period. Press it and it turns pale, its trash disc flies up to the corner and becomes a countdown badge whose digits roll down to zero. Press Cancel or Escape before then and it fades back; otherwise the delete commits."
      previewClassName="bg-[#edf2fa] dark:bg-[#121722] min-h-[22rem]"
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoSlider label="Seconds" value={seconds} min={3} max={15} unit="s" onValueChange={(next) => settings.set('seconds', next)} />
          <DemoTextField label="Label" value={label} maxLength={12} onValueChange={(next) => settings.set('label', next)} />
          <DemoTextField label="Cancel label" value={cancelLabel} maxLength={12} onValueChange={(next) => settings.set('cancelLabel', next)} />
          <DemoAction onClick={() => setStatus('idle')} disabled={status !== 'deleted'}>
            Restore file
          </DemoAction>
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/undo-delete-button/'], usage, props: PROPS }}
    >
      <div data-testid="stage" className="flex flex-col items-center gap-5">
        {status === 'deleted' ? (
          <p className="m-0 flex h-11 items-center text-sm text-muted-foreground">File deleted.</p>
        ) : (
          <UndoDeleteButton
            seconds={seconds}
            label={label}
            cancelLabel={cancelLabel}
            onPendingChange={(pending) => setStatus(pending ? 'pending' : 'idle')}
            onDelete={() => setStatus('deleted')}
          />
        )}
        <p className="m-0 h-5 text-sm text-muted-foreground">
          {status === 'pending' ? 'Deleting… press Cancel to keep it' : status === 'deleted' ? 'Use Restore file to bring it back' : 'quarterly-notes.pdf'}
        </p>
      </div>
    </DemoPage>
  )
}

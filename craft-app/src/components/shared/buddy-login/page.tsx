import { useState } from 'react'

import {
  DemoAction,
  DemoSettings,
  DemoSlider,
  DemoSwitch,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { BuddyLogin, DEFAULT_CROWD } from '@/components/ui/buddy-login'

const DEFAULTS = { buddies: DEFAULT_CROWD.length, wrong: false }

const PROPS: DemoPropDoc[] = [
  { name: 'title', type: 'string', description: 'The greeting.' },
  { name: 'description', type: 'string', description: 'A line below it.' },
  { name: 'footer', type: 'ReactNode', description: 'Below the button, e.g. the way to sign up.' },
  {
    name: 'onLogin',
    type: '({ email, password }) => void | Promise<void>',
    description:
      'Checks the login. The button waits for the promise; one that rejects counts as a wrong login.',
  },
  {
    name: 'crowd',
    type: 'LoginBuddy[]',
    default: 'DEFAULT_CROWD',
    description:
      'Who stands behind the card, back to front: x and y in percent of the card, size, lean, colours and the face each one has. `far` puts one in the second row, `peeks` lets one look at the password.',
  },
  {
    name: '...props',
    type: "ComponentProps<'section'>",
    description: 'Any other section attribute, merged onto the root.',
  },
]

const COPY = { title: 'Good to see you', description: 'Everyone has been waiting for you.' }

/** Stands in for a server. */
const answer = (ok: boolean) =>
  new Promise<void>((resolve, reject) => {
    window.setTimeout(() => (ok ? resolve() : reject(new Error('Wrong login'))), 1100)
  })

export function BuddyLoginPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { buddies, wrong } = settings.values
  const [run, setRun] = useState(0)

  const usage = toUsageSnippet({
    component: 'BuddyLogin',
    from: '@/components/ui/buddy-login',
    props: {
      ...COPY,
      onLogin: { expression: 'logIn' },
      footer: { expression: '<a href="/sign-up">Create an account</a>' },
    },
  })

  return (
    <DemoPage
      eyebrow="ui / buddy-login"
      title="Buddy Login"
      align="stretch"
      bleed
      description="A login card with a crowd behind it, just looking. They follow the mouse and what you type, look away from your password (most of them), and cheer once you are in."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoSlider
            label="Buddies"
            value={buddies}
            onValueChange={(next) => settings.set('buddies', next)}
            min={0}
            max={DEFAULT_CROWD.length}
            step={1}
          />
          <DemoSwitch
            label="Wrong password"
            checked={wrong}
            onCheckedChange={(next) => settings.set('wrong', next)}
          />
          <DemoAction onClick={() => setRun(run + 1)}>Replay</DemoAction>
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/buddy-login/'], usage, props: PROPS }}
    >
      <BuddyLogin
        key={run}
        {...COPY}
        // the front row stays longest
        crowd={DEFAULT_CROWD.slice(DEFAULT_CROWD.length - buddies)}
        onLogin={() => answer(!wrong)}
        footer="Any email and password will do."
      />
    </DemoPage>
  )
}

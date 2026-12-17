import { getAvatarUrl } from '@wq-org/avatars'
import { Ellipsis, UserMinus, UserPlus } from 'lucide-react'

import { DemoSettings, DemoSwitch, useDemoSettings } from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Huddle, type HuddlePerson } from '@/components/ui/huddle'

import { useSmallTalk } from './use-small-talk'

const photo = (id: string) => getAvatarUrl(id)?.imageUrl

const ROOM: HuddlePerson[] = [
  { id: 'ines', name: 'Ines', image: photo('avatar_female_spanish_01') },
  { id: 'tom', name: 'Tom', image: photo('avatar_male_german_01') },
]
const GUEST: HuddlePerson = { id: 'ada', name: 'Ada', image: photo('avatar_female_nigerian_01') }
const YOU: HuddlePerson = { id: 'you', name: 'You' }

const DEFAULTS = { joined: false, muted: false, guest: false }

const PROPS: DemoPropDoc[] = [
  {
    name: 'people',
    type: 'HuddlePerson[]',
    description: '{ id, name, image? } for everyone in the room without you.',
  },
  { name: 'you', type: 'HuddlePerson', description: 'You, last in the row once you have joined.' },
  {
    name: 'joined, onJoinedChange',
    type: 'boolean, (joined) => void',
    description: 'Whether you are in the room.',
  },
  {
    name: 'muted, onMutedChange',
    type: 'boolean, (muted) => void',
    description: 'Whether your microphone is off. While it is, you are never shown as talking.',
  },
  {
    name: 'speaking',
    type: 'string',
    description: 'The id of whoever is talking. Shown only while you are in the room.',
  },
  { name: 'title', type: 'string', default: "'Huddle'", description: 'The name of the room.' },
  {
    name: 'actions',
    type: 'ReactNode',
    description: 'More round keys between mute and leave, such as a menu.',
  },
  {
    name: '...props',
    type: "ComponentProps<'section'>",
    description: 'Any other section attribute, merged onto the root.',
  },
]

const USAGE = toUsageSnippet({
  component: 'Huddle',
  from: '@/components/ui/huddle',
  props: {
    people: { expression: 'people' },
    you: { expression: 'you' },
    joined: { expression: 'joined' },
    onJoinedChange: { expression: 'setJoined' },
    muted: { expression: 'muted' },
    onMutedChange: { expression: 'setMuted' },
    speaking: { expression: 'speakingId' },
  },
})

export function HuddlePage() {
  const settings = useDemoSettings(DEFAULTS)
  const { joined, muted, guest } = settings.values
  const people = guest ? [...ROOM, GUEST] : ROOM
  const voices = muted ? people : [...people, YOU]
  const speaking = useSmallTalk(
    voices.map(({ id }) => id),
    joined,
  )

  const handleJoinedChange = (next: boolean) => {
    settings.set('joined', next)
    // nobody comes back into a room still muted
    if (!next) settings.set('muted', false)
  }

  return (
    <DemoPage
      eyebrow="ui / huddle"
      title="Huddle"
      description="A voice room. Join and you pop in beside the others, who move over to make room. A sound wave plays on whoever is talking, and never on you while you are muted."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoSwitch label="Joined" checked={joined} onCheckedChange={handleJoinedChange} />
          <DemoSwitch
            label="Ada is here"
            checked={guest}
            onCheckedChange={(next) => settings.set('guest', next)}
          />
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/huddle/'], usage: USAGE, props: PROPS }}
    >
      <div className="flex w-full justify-center py-4">
        <Huddle
          people={people}
          you={YOU}
          joined={joined}
          onJoinedChange={handleJoinedChange}
          muted={muted}
          onMutedChange={(next) => settings.set('muted', next)}
          speaking={speaking}
          actions={
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  size="icon-lg"
                  variant="secondary"
                  aria-label="More options"
                  className="rounded-full"
                >
                  <Ellipsis />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem onSelect={() => settings.set('guest', !guest)}>
                  {guest ? <UserMinus /> : <UserPlus />}
                  {guest ? 'Remove Ada' : 'Invite Ada'}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          }
        />
      </div>
    </DemoPage>
  )
}

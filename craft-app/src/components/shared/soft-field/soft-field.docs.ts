import type { DemoPropDoc } from '@/components/shared/demo-docs'

export const SOFT_FIELD_PATHS = ['src/components/ui/soft-field/']
export const SOFT_FIELD_FROM = '@/components/ui/soft-field'

export const NOTES_SAMPLE = `Weekly sync for the design team.

Start with what shipped, then what is blocked.
Keep updates short and bring one open question each.
Decisions go in the notes as we make them.

Last ten minutes are for planning next week.
Anyone can add a topic before we start.`

/** The props the input and the textarea share. */
export const FIELD_PROPS: DemoPropDoc[] = [
  {
    name: 'label',
    type: 'string',
    description: 'Names the field for screen readers, and is the placeholder unless one is given.',
  },
  {
    name: 'icon',
    type: 'LucideIcon',
    description: 'Sits in front of the text. Leave it out for a plain field.',
  },
  {
    name: 'raised',
    type: 'boolean',
    default: 'false',
    description: 'Puts the icon on a white disc.',
  },
  {
    name: 'clearable',
    type: 'boolean',
    default: 'true',
    description:
      'Ends the row with a plus that turns into a cross, to clear it, once there is text.',
  },
  {
    name: 'value / defaultValue',
    type: 'string',
    description: 'The text, controlled or not.',
  },
  {
    name: 'onValueChange',
    type: '(value: string) => void',
    description: 'Called with the new text on typing and on clearing.',
  },
]

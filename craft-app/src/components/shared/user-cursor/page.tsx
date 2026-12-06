import {
  DemoControlGroup,
  DemoSettings,
  DemoSlider,
  DemoSwitch,
  DemoTextField,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import {
  USER_CURSOR_COLORS,
  UserCursor,
  type UserCursorColor,
  type UserCursorLabelColor,
  type UserCursorTrigger,
} from '@/components/ui/user-cursor'

const COLORS = Object.keys(USER_CURSOR_COLORS) as UserCursorColor[]
const LABEL_COLORS: readonly UserCursorLabelColor[] = ['white', 'ink']
const TRIGGERS: readonly UserCursorTrigger[] = ['hover', 'always']

const DEFAULTS = {
  trigger: 'hover' as UserCursorTrigger,
  showLabel: true,
  hideNativeCursor: true,
  directionalTilt: true,
  size: 28,
  tilt: -14,
  pressScale: 0.92,
  labelTiltStrength: 8,
  cursorStiffness: 380,
  cursorDamping: 32,
  cursorMass: 0.6,
  labelStiffness: 220,
  labelDamping: 26,
  labelMass: 0.7,
  color: 'orange' as UserCursorColor,
  labelTextColor: 'white' as UserCursorLabelColor,
  name: 'Sophie',
}

const COMPONENT_DEFAULTS = {
  trigger: 'hover',
  showLabel: true,
  hideNativeCursor: true,
  directionalTilt: true,
  size: 28,
  tilt: -14,
  pressScale: 0.92,
  labelTiltStrength: 8,
  color: 'orange',
  labelTextColor: 'white',
  name: 'Sophie',
}

const SPRING_TYPE = '{ stiffness: number; damping: number; mass: number }'

const PROPS: DemoPropDoc[] = [
  { name: 'name', type: 'string', default: "'Sophie'", description: 'Text in the name tag.' },
  {
    name: 'color',
    type: COLORS.map((key) => `'${key}'`).join(' | '),
    default: "'orange'",
    description: 'Arrow and tag colour, from the app palette.',
  },
  {
    name: 'labelTextColor',
    type: "'white' | UserCursorColor",
    default: "'white'",
    description: 'Tag text colour.',
  },
  {
    name: 'trigger',
    type: "'hover' | 'always'",
    default: "'hover'",
    description:
      'Hover shows the cursor while the pointer is inside and fades it out on leave; always leaves it parked.',
  },
  { name: 'showLabel', type: 'boolean', default: 'true', description: 'Show the name tag.' },
  {
    name: 'hideNativeCursor',
    type: 'boolean',
    default: 'true',
    description: 'Hide the system cursor inside the area.',
  },
  {
    name: 'directionalTilt',
    type: 'boolean',
    default: 'true',
    description:
      'The arrow turns to face the way it moves, and the tag tips up or down. Off under reduced motion.',
  },
  { name: 'size', type: 'number', default: '28', description: 'Arrow box in px.' },
  {
    name: 'tilt',
    type: 'number',
    default: '-14',
    description: 'Resting angle of the arrow, degrees.',
  },
  {
    name: 'pressScale',
    type: 'number',
    default: '0.92',
    description: 'Arrow and tag scale while the pointer is pressed.',
  },
  {
    name: 'labelTiltStrength',
    type: 'number',
    default: '8',
    description: 'Largest tag tilt in degrees.',
  },
  {
    name: 'cursorSpring',
    type: SPRING_TYPE,
    default: '{ stiffness: 380, damping: 32, mass: 0.6 }',
    description: 'Spring the arrow follows the pointer with.',
  },
  {
    name: 'labelSpring',
    type: SPRING_TYPE,
    default: '{ stiffness: 220, damping: 26, mass: 0.7 }',
    description: 'Softer spring for the tag, so it trails the arrow.',
  },
  { name: 'children', type: 'ReactNode', description: 'The area the cursor takes over.' },
  { name: 'className', type: 'string', description: 'Merged onto the wrapper.' },
]

export function UserCursorPage() {
  const settings = useDemoSettings(DEFAULTS)
  const v = settings.values
  const set = settings.set
  const cursorSpring = {
    stiffness: v.cursorStiffness,
    damping: v.cursorDamping,
    mass: v.cursorMass,
  }
  const labelSpring = { stiffness: v.labelStiffness, damping: v.labelDamping, mass: v.labelMass }
  const springsChanged =
    v.cursorStiffness !== DEFAULTS.cursorStiffness ||
    v.cursorDamping !== DEFAULTS.cursorDamping ||
    v.cursorMass !== DEFAULTS.cursorMass ||
    v.labelStiffness !== DEFAULTS.labelStiffness ||
    v.labelDamping !== DEFAULTS.labelDamping ||
    v.labelMass !== DEFAULTS.labelMass

  const usage = toUsageSnippet({
    component: 'UserCursor',
    from: '@/components/ui/user-cursor',
    props: {
      name: v.name,
      color: v.color,
      labelTextColor: v.labelTextColor,
      trigger: v.trigger,
      showLabel: v.showLabel,
      hideNativeCursor: v.hideNativeCursor,
      directionalTilt: v.directionalTilt,
      size: v.size,
      tilt: v.tilt,
      pressScale: v.pressScale,
      labelTiltStrength: v.labelTiltStrength,
      cursorSpring: springsChanged
        ? {
            expression: `{ stiffness: ${v.cursorStiffness}, damping: ${v.cursorDamping}, mass: ${v.cursorMass} }`,
          }
        : undefined,
      labelSpring: springsChanged
        ? {
            expression: `{ stiffness: ${v.labelStiffness}, damping: ${v.labelDamping}, mass: ${v.labelMass} }`,
          }
        : undefined,
    },
    defaults: COMPONENT_DEFAULTS,
  })

  return (
    <DemoPage
      eyebrow="ui / user-cursor"
      title="User Cursor"
      description="A cursor with a name tag, like a live collaborator. Inside the area the pointer becomes a coloured arrow that chases it on a spring and turns to face the way it moves; the tag trails on a softer spring and tips up or down. Press to squeeze it. Touch screens keep their normal behaviour."
      bleed
      previewClassName="min-h-[25rem]"
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoTextField
            label="Name"
            value={v.name}
            onValueChange={(next) => set('name', next)}
            maxLength={24}
          />
          <DemoControlGroup
            title="Trigger"
            options={TRIGGERS}
            value={v.trigger}
            onChange={(next) => set('trigger', next)}
          />
          <DemoControlGroup
            title="Accent"
            options={COLORS}
            value={v.color}
            onChange={(next) => set('color', next)}
          />
          <DemoControlGroup
            title="Label text"
            options={LABEL_COLORS}
            value={v.labelTextColor}
            onChange={(next) => set('labelTextColor', next)}
          />
          <DemoSwitch
            label="Show label"
            checked={v.showLabel}
            onCheckedChange={(next) => set('showLabel', next)}
          />
          <DemoSwitch
            label="Hide native cursor"
            checked={v.hideNativeCursor}
            onCheckedChange={(next) => set('hideNativeCursor', next)}
          />
          <DemoSwitch
            label="Direction-aware tilt"
            checked={v.directionalTilt}
            onCheckedChange={(next) => set('directionalTilt', next)}
          />
          <DemoSlider
            label="Size"
            value={v.size}
            onValueChange={(next) => set('size', next)}
            min={16}
            max={56}
            unit="px"
          />
          <DemoSlider
            label="Tilt"
            value={v.tilt}
            onValueChange={(next) => set('tilt', next)}
            min={-45}
            max={45}
            unit="°"
          />
          <DemoSlider
            label="Press scale"
            value={v.pressScale}
            onValueChange={(next) => set('pressScale', next)}
            min={0.7}
            max={1}
            step={0.01}
          />
          <DemoSlider
            label="Label tilt strength"
            value={v.labelTiltStrength}
            onValueChange={(next) => set('labelTiltStrength', next)}
            min={0}
            max={20}
            step={0.5}
            unit="°"
          />
          <DemoSlider
            label="Cursor stiffness"
            value={v.cursorStiffness}
            onValueChange={(next) => set('cursorStiffness', next)}
            min={50}
            max={1000}
            step={10}
          />
          <DemoSlider
            label="Cursor damping"
            value={v.cursorDamping}
            onValueChange={(next) => set('cursorDamping', next)}
            min={5}
            max={80}
          />
          <DemoSlider
            label="Cursor mass"
            value={v.cursorMass}
            onValueChange={(next) => set('cursorMass', next)}
            min={0.1}
            max={3}
            step={0.05}
          />
          <DemoSlider
            label="Label stiffness"
            value={v.labelStiffness}
            onValueChange={(next) => set('labelStiffness', next)}
            min={50}
            max={1000}
            step={10}
          />
          <DemoSlider
            label="Label damping"
            value={v.labelDamping}
            onValueChange={(next) => set('labelDamping', next)}
            min={5}
            max={80}
          />
          <DemoSlider
            label="Label mass"
            value={v.labelMass}
            onValueChange={(next) => set('labelMass', next)}
            min={0.1}
            max={3}
            step={0.05}
          />
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/user-cursor/'], usage, props: PROPS }}
    >
      <UserCursor
        name={v.name}
        color={v.color}
        labelTextColor={v.labelTextColor}
        trigger={v.trigger}
        showLabel={v.showLabel}
        hideNativeCursor={v.hideNativeCursor}
        directionalTilt={v.directionalTilt}
        size={v.size}
        tilt={v.tilt}
        pressScale={v.pressScale}
        labelTiltStrength={v.labelTiltStrength}
        cursorSpring={cursorSpring}
        labelSpring={labelSpring}
        className="flex min-h-[25rem] w-full flex-col items-center justify-center gap-3 self-stretch px-6 text-center select-none"
      >
        <p className="text-[10px] font-medium tracking-[0.3em] text-muted-foreground uppercase">
          Move your cursor here
        </p>
        <h2 className="text-4xl font-semibold tracking-tight text-foreground">
          Hello, {v.name || 'there'}
        </h2>
      </UserCursor>
    </DemoPage>
  )
}

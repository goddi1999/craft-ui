import { useTheme } from 'next-themes'

import {
  DemoControlGroup,
  DemoSettings,
  DemoSwitch,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import {
  runThemeTransition,
  ThemeSwitch,
  type ThemeSwitchTheme,
  type ThemeSwitchVariant,
} from '@/components/ui/theme-switch'

const VARIANTS: readonly ThemeSwitchVariant[] = ['reveal', 'eclipse', 'split', 'rise']

const DEFAULTS = {
  variant: 'reveal' as ThemeSwitchVariant,
  iconOnly: false,
  pageTransition: true,
}

const COMPONENT_DEFAULTS = { variant: 'reveal', iconOnly: false }

const PROPS: DemoPropDoc[] = [
  {
    name: 'theme',
    type: "'light' | 'dark'",
    description: 'The current appearance. Drives the icon and `aria-pressed`.',
  },
  {
    name: 'onThemeChange',
    type: '(next, variant, trigger: HTMLElement) => void',
    description:
      'Called on press with the next theme, the variant and the button. Apply the theme here, usually inside `document.startViewTransition`, starting from the button.',
  },
  {
    name: 'variant',
    type: "'reveal' | 'eclipse' | 'split' | 'rise'",
    default: "'reveal'",
    description: 'Names the page transition your handler runs and sets a matching icon nudge.',
  },
  {
    name: 'label',
    type: 'string',
    default: "'Switch to dark mode' | 'Switch to light mode'",
    description: 'Overrides the accessible name.',
  },
  {
    name: 'iconOnly',
    type: 'boolean',
    default: 'false',
    description: 'Hides the text for a 38px square button, for narrow headers.',
  },
  { name: 'className', type: 'string', description: 'Merged onto the button.' },
]

export function ThemeSwitchPage() {
  const { resolvedTheme, setTheme } = useTheme()
  const settings = useDemoSettings(DEFAULTS)
  const { variant, iconOnly, pageTransition } = settings.values
  const theme: ThemeSwitchTheme = resolvedTheme === 'dark' ? 'dark' : 'light'

  const switchTheme = (next: ThemeSwitchTheme, kind: ThemeSwitchVariant, trigger: HTMLElement) => {
    const apply = () => setTheme(next)
    if (pageTransition) runThemeTransition(apply, kind, next, trigger)
    else apply()
  }

  const usage = toUsageSnippet({
    component: 'ThemeSwitch',
    from: '@/components/ui/theme-switch',
    props: {
      theme: { expression: 'theme' },
      onThemeChange: { expression: 'switchTheme' },
      variant,
      iconOnly,
    },
    defaults: COMPONENT_DEFAULTS,
  })

  return (
    <DemoPage
      eyebrow="ui / theme-switch"
      title="Theme Switch"
      description="A sun and moon button that reports the next theme instead of applying it, so the page can run its own transition: reveal grows a circle from the button, eclipse slides a disc across, split opens from a centre seam and rise lifts in from the bottom. The icons swap as one turn and lean the way the page moves. This demo drives the gallery's theme through next-themes. Adapted from uiarc."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoControlGroup
            title="Variant"
            options={VARIANTS}
            value={variant}
            onChange={(next) => settings.set('variant', next)}
          />
          <DemoSwitch
            label="Icon only"
            checked={iconOnly}
            onCheckedChange={(next) => settings.set('iconOnly', next)}
          />
          <DemoSwitch
            label="Page transition"
            checked={pageTransition}
            onCheckedChange={(next) => settings.set('pageTransition', next)}
          />
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/theme-switch/'], usage, props: PROPS }}
    >
      <div className="flex flex-col items-center gap-4">
        <ThemeSwitch
          theme={theme}
          variant={variant}
          iconOnly={iconOnly}
          onThemeChange={switchTheme}
        />
        <p className="text-sm text-muted-foreground">
          {theme === 'dark' ? 'Dark' : 'Light'} appearance
        </p>
      </div>
    </DemoPage>
  )
}

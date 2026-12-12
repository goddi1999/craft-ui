import {
  DemoControlGroup,
  DemoSettings,
  DemoSlider,
  DemoSwitch,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import {
  SnippetCard,
  type SnippetBackground,
  type SnippetColor,
  type SnippetExplainerPosition,
  type SnippetStep,
  type SnippetTheme,
} from '@/components/ui/snippet-card'

const STEPS: SnippetStep[] = [
  {
    title: 'Step 1: Start with a component',
    description: 'A plain component that only knows how to say it is loading.',
    code: `export function Profile() {
  return <p>Loading…</p>
}`,
  },
  {
    title: 'Step 2: Hold the user in state',
    description: 'Nothing is fetched yet; null means "not loaded".',
    code: `import { useState } from 'react'

export function Profile() {
  const [user, setUser] = useState(null)

  return <p>Loading…</p>
}`,
    focus: [1, 4],
    highlight: [4],
  },
  {
    title: 'Step 3: Fetch when the id changes',
    description: 'The effect runs on mount and again whenever id changes.',
    code: `import { useEffect, useState } from 'react'

export function Profile({ id }) {
  const [user, setUser] = useState(null)

  useEffect(() => {
    fetch(\`/api/users/\${id}\`)
      .then((res) => res.json())
      .then(setUser)
  }, [id])

  return <p>Loading…</p>
}`,
    focus: [[6, 10]],
    highlight: [[7, 9]],
  },
  {
    title: 'Step 4: Cancel stale requests',
    description: 'Switching users fast aborts the old request, so it cannot win the race.',
    code: `import { useEffect, useState } from 'react'

export function Profile({ id }) {
  const [user, setUser] = useState(null)

  useEffect(() => {
    const controller = new AbortController()
    fetch(\`/api/users/\${id}\`, { signal: controller.signal })
      .then((res) => res.json())
      .then(setUser)
    return () => controller.abort()
  }, [id])

  return <p>Loading…</p>
}`,
    focus: [[6, 12]],
    highlight: [7, 11],
  },
  {
    title: 'Step 5: Render the result',
    description: 'A skeleton until the user arrives, then the card.',
    code: `import { useEffect, useState } from 'react'

export function Profile({ id }) {
  const [user, setUser] = useState(null)

  useEffect(() => {
    const controller = new AbortController()
    fetch(\`/api/users/\${id}\`, { signal: controller.signal })
      .then((res) => res.json())
      .then(setUser)
    return () => controller.abort()
  }, [id])

  if (!user) return <Skeleton />
  return <Card name={user.name} avatar={user.avatar} />
}`,
    focus: [[14, 15]],
    highlight: [[14, 15]],
  },
  {
    title: 'Step 6: Extract a hook',
    description: 'The fetching moves into useUser; the component only renders.',
    code: `import { useEffect, useState } from 'react'

function useUser(id) {
  const [user, setUser] = useState(null)
  useEffect(() => {
    const controller = new AbortController()
    fetch(\`/api/users/\${id}\`, { signal: controller.signal })
      .then((res) => res.json())
      .then(setUser)
    return () => controller.abort()
  }, [id])
  return user
}

export function Profile({ id }) {
  const user = useUser(id)
  if (!user) return <Skeleton />
  return <Card name={user.name} avatar={user.avatar} />
}`,
    focus: [3, 12, [15, 18]],
    highlight: [16],
  },
]

const THEMES: readonly SnippetTheme[] = [
  'github-dark',
  'github-light',
  'vitesse-dark',
  'vitesse-light',
  'one-dark-pro',
  'min-light',
  'nord',
  'dracula',
  'catppuccin-mocha',
  'rose-pine-dawn',
  'tokyo-night',
]
const BACKGROUNDS: readonly SnippetBackground[] = [
  'plain',
  'purple-pink',
  'orange-pink',
  'turquoise-blue',
  'green',
  'blue-lavender',
  'amber-red',
  'ink',
  'paper',
  'red',
  'grid-dark',
  'grid-light',
  'dots',
  'stripes',
  'aurora',
  'sunset',
  'lagoon',
]
const EXPLAINERS: readonly SnippetExplainerPosition[] = ['overlay', 'below', 'side', 'none']
const HIGHLIGHTS: readonly SnippetColor[] = ['blue', 'amber', 'green', 'pink', 'lavender', 'lime']

const DEFAULTS = {
  theme: 'github-dark' as SnippetTheme,
  background: 'plain' as SnippetBackground,
  explainerPosition: 'overlay' as SnippetExplainerPosition,
  highlightColor: 'blue' as SnippetColor,
  padding: 56,
  radius: 16,
  shadow: 24,
  borderWidth: 0,
  stepSeconds: 3,
  duration: 800,
  autoPlay: true,
  windowControls: true,
  lineNumbers: true,
  editable: true,
  lineCount: false,
}

const COMPONENT_DEFAULTS = {
  theme: 'github-dark',
  background: 'plain',
  explainerPosition: 'overlay',
  highlightColor: 'blue',
  padding: 56,
  radius: 16,
  shadow: 24,
  borderWidth: 0,
  stepDuration: 3000,
  duration: 800,
  autoPlay: true,
  windowControls: true,
  lineNumbers: true,
  editable: false,
  lineCount: false,
}

const PROPS: DemoPropDoc[] = [
  {
    name: 'steps / defaultSteps',
    type: 'SnippetStep[]',
    description:
      '`{ code, title?, description?, focus?, highlight?, duration?, fileName? }` per step. `focus` / `highlight` take 1-based lines or `[from, to]` ranges. Pass `steps` with `onStepsChange` to own the edits, or `defaultSteps` to keep them in the card.',
  },
  {
    name: 'onStepsChange',
    type: '(steps: SnippetStep[]) => void',
    description: 'Called on every edit: typing in a field, adding a step with +, removing one.',
  },
  {
    name: 'editable',
    type: 'boolean',
    default: 'false',
    description:
      'Preview / Edit tabs. Edit shows one tab per step, + to add one after the current step, and fields for title, file name, description, code, focus and highlight lines.',
  },
  {
    name: 'mode / defaultMode / onModeChange',
    type: "'preview' | 'edit'",
    default: "'preview'",
    description: 'Which tab is open, controlled or not.',
  },
  { name: 'step', type: 'number', description: 'Controlled step index (0-based).' },
  {
    name: 'defaultStep',
    type: 'number',
    default: '0',
    description: 'Starting step when uncontrolled.',
  },
  {
    name: 'onStepChange',
    type: '(step: number) => void',
    description: 'Called on autoplay, a step dot, ←/→, or a step tab in the editor.',
  },
  {
    name: 'autoPlay',
    type: 'boolean',
    default: 'true',
    description: 'Step through on a timer. Space toggles it when the card is focused.',
  },
  {
    name: 'stepDuration',
    type: 'number',
    default: '3000',
    description: 'Time per step in ms; a step can override it with `duration`.',
  },
  {
    name: 'loop',
    type: 'boolean',
    default: 'true',
    description: 'Start over after the last step.',
  },
  {
    name: 'language',
    type: "'tsx' | 'typescript' | 'jsx' | 'javascript' | 'json' | 'css' | 'html' | 'bash' | 'python' | 'sql' | 'markdown'",
    default: "'tsx'",
    description: 'Shiki grammar, loaded on demand.',
  },
  {
    name: 'theme',
    type: "'github-dark' | 'github-light' | 'vitesse-dark' | 'vitesse-light' | 'one-dark-pro' | 'min-light' | 'nord' | 'dracula' | 'catppuccin-mocha' | 'rose-pine-dawn' | 'tokyo-night'",
    default: "'github-dark'",
    description: 'Shiki theme, loaded on demand. Switching recolours every token in place.',
  },
  {
    name: 'background',
    type: 'SnippetBackground',
    default: "'purple-pink'",
    description:
      'Palette gradients, solids (`ink`, `paper`, `red`), `grid-dark`, `grid-light`, `dots`, `stripes`, animated `aurora` / `sunset` / `lagoon`, or `none`.',
  },
  { name: 'padding', type: 'number', default: '56', description: 'Space around the window in px.' },
  {
    name: 'radius',
    type: 'number',
    default: '16',
    description: 'Window radius in px; the stage uses 1.5×.',
  },
  {
    name: 'shadow',
    type: 'number',
    default: '24',
    description: 'Size of the layered soft shadow in px; 0 removes it.',
  },
  {
    name: 'shadowColor',
    type: 'SnippetColor',
    default: "'ink'",
    description: 'Shadow tint from the palette.',
  },
  {
    name: 'borderWidth',
    type: 'number',
    default: '0',
    description: 'A bezel around the window in px.',
  },
  {
    name: 'borderColor',
    type: "SnippetColor | 'glass'",
    default: "'glass'",
    description: 'Bezel colour, or a translucent glass edge.',
  },
  {
    name: 'editorBackground',
    type: "SnippetColor | 'theme'",
    default: "'theme'",
    description: "The theme's own background or a palette colour.",
  },
  {
    name: 'windowControls',
    type: 'boolean',
    default: 'true',
    description: 'Traffic lights in the title bar.',
  },
  {
    name: 'title',
    type: 'string',
    description: 'File name in the title bar; a step can override it with `fileName` (crossfades).',
  },
  {
    name: 'showLanguage',
    type: 'boolean',
    default: 'true',
    description: 'Language badge in the title bar.',
  },
  {
    name: 'lineCount',
    type: 'boolean',
    default: 'false',
    description: 'Line count beside the badge.',
  },
  {
    name: 'lineNumbers',
    type: 'boolean',
    default: 'true',
    description: 'Gutter numbers; new ones fade in with their line.',
  },
  {
    name: 'highlightColor',
    type: 'SnippetColor',
    default: "'blue'",
    description: 'Highlight band and its gutter number.',
  },
  {
    name: 'mutedOpacity',
    type: 'number',
    default: '0.35',
    description: 'How visible lines outside `focus` stay.',
  },
  {
    name: 'explainerPosition',
    type: "'overlay' | 'below' | 'side' | 'none'",
    default: "'overlay'",
    description: 'Caption on the stage, text under it, a step list beside it, or nothing.',
  },
  {
    name: 'controls',
    type: 'boolean',
    default: 'true',
    description:
      'Play / pause and one dot per step under the stage, filling while the step plays. Off hides them; autoplay still runs.',
  },
  {
    name: 'duration',
    type: 'number',
    default: '800',
    description: 'Length of one step change in ms: resize and slide, fade out, fade in.',
  },
  {
    name: 'stagger',
    type: 'number',
    default: '0',
    description: 'Per-token delay in ms for a cascading morph.',
  },
  {
    name: 'easing',
    type: 'string',
    default: "'cubic-bezier(0.25, 0.1, 0.25, 1)'",
    description: 'CSS easing for the resize, sliding and entering tokens (CSS ease by default).',
  },
  {
    name: 'fontSize',
    type: 'number',
    default: '13',
    description: 'Code size in px; rows are 1.7×.',
  },
  {
    name: 'width',
    type: "'auto' | 'fill'",
    default: "'auto'",
    description: 'Fit the window to the code (animated), or fill the stage.',
  },
  { name: 'className', type: 'string', description: 'Merged onto the root.' },
]

export function SnippetCardPage() {
  const settings = useDemoSettings(DEFAULTS)
  const v = settings.values

  const usage = toUsageSnippet({
    component: 'SnippetCard',
    from: '@/components/ui/snippet-card',
    props: {
      defaultSteps: { expression: 'steps' },
      title: 'Profile.tsx',
      theme: v.theme,
      background: v.background,
      explainerPosition: v.explainerPosition,
      highlightColor: v.highlightColor,
      padding: v.padding,
      radius: v.radius,
      shadow: v.shadow,
      borderWidth: v.borderWidth,
      stepDuration: v.stepSeconds * 1000,
      duration: v.duration,
      autoPlay: v.autoPlay,
      windowControls: v.windowControls,
      lineNumbers: v.lineNumbers,
      editable: v.editable,
      lineCount: v.lineCount,
    },
    defaults: COMPONENT_DEFAULTS,
  })

  return (
    <DemoPage
      eyebrow="ui / snippet-card"
      title="Snippet Card"
      description="A code walkthrough that animates itself. Each step morphs token by token: shared code slides, the window resizes, old tokens fade, new ones fade in. Lines outside the step mute, a highlight band lands once the code settles, and the explainer crossfades in sync. Click the card and use ← and →, or open Edit to change any step and add new ones with +. Highlighting by Shiki, token morphing by shiki-magic-move (both MIT)."
      align="stretch"
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoControlGroup
            title="Theme"
            options={THEMES}
            value={v.theme}
            onChange={(next) => settings.set('theme', next)}
          />
          <DemoControlGroup
            title="Background"
            options={BACKGROUNDS}
            value={v.background}
            onChange={(next) => settings.set('background', next)}
          />
          <DemoControlGroup
            title="Explainer"
            options={EXPLAINERS}
            value={v.explainerPosition}
            onChange={(next) => settings.set('explainerPosition', next)}
          />
          <DemoControlGroup
            title="Highlight"
            options={HIGHLIGHTS}
            value={v.highlightColor}
            onChange={(next) => settings.set('highlightColor', next)}
          />
          <DemoSlider
            label="Padding"
            value={v.padding}
            onValueChange={(next) => settings.set('padding', next)}
            min={24}
            max={96}
            step={4}
            unit="px"
          />
          <DemoSlider
            label="Radius"
            value={v.radius}
            onValueChange={(next) => settings.set('radius', next)}
            min={0}
            max={28}
            unit="px"
          />
          <DemoSlider
            label="Shadow"
            value={v.shadow}
            onValueChange={(next) => settings.set('shadow', next)}
            min={0}
            max={64}
            step={2}
            unit="px"
          />
          <DemoSlider
            label="Bezel"
            value={v.borderWidth}
            onValueChange={(next) => settings.set('borderWidth', next)}
            min={0}
            max={12}
            unit="px"
          />
          <DemoSlider
            label="Time per step"
            value={v.stepSeconds}
            onValueChange={(next) => settings.set('stepSeconds', next)}
            min={1.5}
            max={8}
            step={0.5}
            unit="s"
          />
          <DemoSlider
            label="Morph"
            value={v.duration}
            onValueChange={(next) => settings.set('duration', next)}
            min={300}
            max={1600}
            step={50}
            unit="ms"
          />
          <DemoSwitch
            label="Autoplay"
            checked={v.autoPlay}
            onCheckedChange={(next) => settings.set('autoPlay', next)}
          />
          <DemoSwitch
            label="Window controls"
            checked={v.windowControls}
            onCheckedChange={(next) => settings.set('windowControls', next)}
          />
          <DemoSwitch
            label="Line numbers"
            checked={v.lineNumbers}
            onCheckedChange={(next) => settings.set('lineNumbers', next)}
          />
          <DemoSwitch
            label="Editable"
            checked={v.editable}
            onCheckedChange={(next) => settings.set('editable', next)}
          />
          <DemoSwitch
            label="Line count"
            checked={v.lineCount}
            onCheckedChange={(next) => settings.set('lineCount', next)}
          />
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/snippet-card/'], usage, props: PROPS }}
    >
      <SnippetCard
        className={v.explainerPosition === 'side' ? 'mx-auto max-w-5xl' : 'mx-auto max-w-3xl'}
        defaultSteps={STEPS}
        title="Profile.tsx"
        theme={v.theme}
        background={v.background}
        explainerPosition={v.explainerPosition}
        highlightColor={v.highlightColor}
        padding={v.padding}
        radius={v.radius}
        shadow={v.shadow}
        borderWidth={v.borderWidth}
        stepDuration={v.stepSeconds * 1000}
        duration={v.duration}
        autoPlay={v.autoPlay}
        windowControls={v.windowControls}
        lineNumbers={v.lineNumbers}
        editable={v.editable}
        lineCount={v.lineCount}
      />
    </DemoPage>
  )
}

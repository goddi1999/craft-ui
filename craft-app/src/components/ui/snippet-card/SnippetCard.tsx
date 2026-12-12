import { motion, useReducedMotion } from 'motion/react'
import { useDeferredValue, useMemo, useState, type KeyboardEvent } from 'react'

import {
  AutoplayTabsList,
  AutoplayTabsPlayButton,
  AutoplayTabsRoot,
  AutoplayTabsTab,
} from '@/components/ui/autoplay-tabs'
import { cn } from '@/lib/utils'

import {
  CODE_PAD_X,
  CODE_PAD_Y,
  DEFAULT_EASING,
  DEFAULT_EASING_ARRAY,
  LINE_RATIO,
  MIN_WINDOW_WIDTH,
  MONO_FONT,
  OVERLAY_CAPTION_SPACE,
  PANEL_VARS,
  SNIPPET_BACKGROUNDS,
  SNIPPET_CSS,
  SNIPPET_LANGUAGES,
  SNIPPET_THEMES,
  TITLE_BAR_HEIGHT,
} from './snippet-card.constants'
import type { SnippetCardMode, SnippetCardProps, SnippetStep } from './snippet-card.types'
import {
  clampStep,
  countLines,
  layeredShadow,
  longestLine,
  normalizeCode,
  paletteHex,
  phaseTimings,
  toLineSet,
  withAlpha,
} from './snippet-card.utils'
import {
  BelowExplainer,
  CodeBody,
  OverlayExplainer,
  SideExplainer,
  TitleBar,
} from './snippet-card-parts'
import { ModeTabs, StepEditor } from './snippet-card-editor'
import { PROBE_TEXT, useCharWidth } from './use-char-width'
import { useControlled } from './use-controlled'
import { useShikiTokens } from './use-shiki-tokens'

const EMPTY: readonly SnippetStep[] = []

/**
 * A code walkthrough in an editor window. Each step morphs token by token (shared tokens
 * slide, the rest fade), the window resizes to fit, lines outside the step's focus mute, a
 * highlight band lands once the code settles, and the explainer crossfades in sync.
 */
export function SnippetCard({
  steps: stepsProp,
  defaultSteps = EMPTY,
  onStepsChange,
  step: stepProp,
  defaultStep = 0,
  onStepChange,
  editable = false,
  mode: modeProp,
  defaultMode = 'preview',
  onModeChange,
  autoPlay = true,
  stepDuration = 3000,
  loop = true,
  language = 'tsx',
  theme = 'github-dark',
  background = 'plain',
  padding = 56,
  radius = 16,
  shadow = 24,
  shadowColor = 'ink',
  borderWidth = 0,
  borderColor = 'glass',
  editorBackground = 'theme',
  windowControls = true,
  title,
  showLanguage = true,
  lineCount = false,
  lineNumbers = true,
  highlightColor = 'blue',
  mutedOpacity = 0.35,
  explainerPosition = 'overlay',
  controls = true,
  duration = 800,
  stagger = 0,
  easing = DEFAULT_EASING,
  fontSize = 13,
  width = 'auto',
  className,
  style,
  onKeyDown,
  ...props
}: SnippetCardProps) {
  const reduced = useReducedMotion() ?? false
  const [steps, setSteps] = useControlled<readonly SnippetStep[]>(
    stepsProp,
    defaultSteps,
    onStepsChange,
  )
  const [rawStep, setStep] = useControlled(stepProp, defaultStep, onStepChange)
  const [mode, setMode] = useControlled<SnippetCardMode>(modeProp, defaultMode, onModeChange)
  const editing = editable && mode === 'edit'
  const count = steps.length
  const step = clampStep(rawStep, count)
  // typing in the editor should not re-highlight every step on each key
  const shownSteps = useDeferredValue(steps)
  const codes = useMemo(() => shownSteps.map((item) => normalizeCode(item.code)), [shownSteps])

  // remember where we came from, so the highlight knows whether to wait for a morph
  const [transition, setTransition] = useState({ step, from: step })
  if (transition.step !== step) setTransition({ step, from: transition.step })
  const codeChanged = codes[transition.from] !== codes[step]

  const { tokens } = useShikiTokens(codes, theme, language)
  const themeInfo = SNIPPET_THEMES[theme]
  const bg =
    editorBackground === 'theme' ? (tokens?.[0]?.bg ?? themeInfo.bg) : paletteHex(editorBackground)
  const fg = tokens?.[0]?.fg ?? themeInfo.fg
  const stage = SNIPPET_BACKGROUNDS[background]
  const timings = useMemo(() => phaseTimings(duration, reduced), [duration, reduced])

  const lineHeight = Math.round(fontSize * LINE_RATIO)
  const [ch, probe] = useCharWidth(fontSize, MONO_FONT)
  const lineCounts = codes.map(countLines)
  const maxLines = Math.max(1, ...lineCounts)
  const gutterDigits = Math.max(2, String(maxLines).length)
  const gutterWidth = lineNumbers ? Math.ceil(gutterDigits * ch) + 18 : 0
  const hasTitleBar = windowControls || Boolean(title) || showLanguage || lineCount
  const barHeight = hasTitleBar ? TITLE_BAR_HEIGHT : 0

  const windowHeight = (lines: number) => barHeight + lines * lineHeight + CODE_PAD_Y * 2
  const windowWidth = (code: string) =>
    Math.max(MIN_WINDOW_WIDTH, Math.ceil(longestLine(code) * ch + gutterWidth + CODE_PAD_X * 2 + 2))

  const current = steps[step] ?? { code: '' }
  const lines = lineCounts[step] ?? 1
  const focus = useMemo(() => toLineSet(current.focus), [current.focus])
  const highlight = useMemo(() => toLineSet(current.highlight), [current.highlight])

  const overlay = explainerPosition === 'overlay'
  const padTop = padding
  const padBottom = padding + (overlay ? OVERLAY_CAPTION_SPACE : 0)
  // the stage is as tall as the tallest step, so the page never jumps while it plays
  const stageHeight = windowHeight(maxLines) + padTop + padBottom + borderWidth * 2
  const stageRadius = Math.round(radius * 1.5)

  const frameMotion = reduced
    ? { duration: 0 }
    : {
        duration: timings.move.duration,
        delay: timings.move.delay,
        ease: DEFAULT_EASING_ARRAY,
      }

  const fileName = current.fileName ?? title
  const badgeParts = [
    showLanguage ? SNIPPET_LANGUAGES[language].label : null,
    lineCount ? `${lines} ${lines === 1 ? 'line' : 'lines'}` : null,
  ].filter(Boolean)

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event)
    if (event.defaultPrevented || event.target !== event.currentTarget || editing) return
    if (count < 2) return
    if (event.key === 'ArrowRight') setStep(step < count - 1 ? step + 1 : loop ? 0 : step)
    else if (event.key === 'ArrowLeft') setStep(step > 0 ? step - 1 : loop ? count - 1 : 0)
    else return
    event.preventDefault()
  }

  const stageNode = (
    <div
      data-slot="snippet-card-stage"
      data-animated={'animated' in stage ? stage.animated : undefined}
      className="relative isolate flex min-w-0 items-center justify-center overflow-hidden"
      style={{
        background: stage.background,
        boxShadow: 'hairline' in stage ? 'inset 0 0 0 1px var(--sc-hairline)' : undefined,
        height: stageHeight,
        borderRadius: stageRadius,
        padding: `${padTop}px ${padding}px ${padBottom}px`,
      }}
    >
      <div
        className="max-w-full"
        style={{
          padding: borderWidth,
          borderRadius: radius + borderWidth,
          width: width === 'fill' ? '100%' : undefined,
          background:
            borderWidth > 0
              ? borderColor === 'glass'
                ? 'rgba(255,255,255,0.22)'
                : paletteHex(borderColor)
              : undefined,
          boxShadow:
            borderWidth > 0 && borderColor === 'glass'
              ? 'inset 0 0 0 1px rgba(255,255,255,0.3)'
              : undefined,
          backdropFilter: borderWidth > 0 && borderColor === 'glass' ? 'blur(12px)' : undefined,
        }}
      >
        <motion.div
          data-slot="snippet-card-window"
          className="relative flex max-w-full flex-col overflow-hidden"
          initial={false}
          animate={{
            height: windowHeight(lines),
            width: width === 'fill' ? '100%' : windowWidth(codes[step] ?? ''),
          }}
          transition={frameMotion}
          style={{
            background: bg,
            color: fg,
            borderRadius: radius,
            boxShadow: [
              layeredShadow(shadow, paletteHex(shadowColor)),
              `inset 0 0 0 1px ${withAlpha(fg, themeInfo.dark ? 0.08 : 0.06)}`,
            ]
              .filter((part) => part !== 'none')
              .join(', '),
            transition: 'background-color 300ms ease, color 300ms ease',
          }}
        >
          {hasTitleBar ? (
            <TitleBar
              title={fileName}
              titleKey={fileName ?? ''}
              windowControls={windowControls}
              badge={badgeParts.join(' · ') || undefined}
              fg={fg}
              border={withAlpha(fg, 0.08)}
              timings={timings}
              reduced={reduced}
            />
          ) : null}
          <div className="min-h-0 flex-1 overflow-x-auto overflow-y-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <CodeBody
              tokens={tokens}
              codes={codes}
              step={step}
              lineCount={lines}
              lineHeight={lineHeight}
              gutterWidth={gutterWidth}
              gutterDigits={gutterDigits}
              lineNumbers={lineNumbers}
              focus={focus}
              highlight={highlight}
              highlightHex={paletteHex(highlightColor)}
              mutedOpacity={Math.min(1, Math.max(0, mutedOpacity))}
              bg={bg}
              fg={fg}
              dark={themeInfo.dark}
              timings={timings}
              codeChanged={codeChanged}
              stagger={stagger}
              easing={easing}
              style={{ fontSize, fontFamily: MONO_FONT }}
            />
          </div>
        </motion.div>
      </div>

      {overlay ? (
        <OverlayExplainer
          step={step}
          current={current}
          tone={stage.tone}
          timings={timings}
          reduced={reduced}
        />
      ) : null}
    </div>
  )

  return (
    <div
      data-slot="snippet-card"
      role="region"
      aria-roledescription="code walkthrough"
      aria-label={title ?? 'Code walkthrough'}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      data-mode={editing ? 'edit' : 'preview'}
      className={cn(
        'relative flex w-full flex-col gap-4 rounded-[inherit] outline-none scheme-light focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background dark:scheme-dark',
        className,
      )}
      style={{ ...PANEL_VARS, ...style }}
      {...props}
    >
      <style>{SNIPPET_CSS}</style>
      <span
        ref={probe}
        aria-hidden
        className="pointer-events-none invisible absolute whitespace-pre"
        style={{ fontSize, fontFamily: MONO_FONT }}
      >
        {PROBE_TEXT}
      </span>
      <p className="sr-only" aria-live="polite">
        {`Step ${step + 1} of ${count}${current.title ? `: ${current.title}` : ''}`}
      </p>

      {editable ? (
        <div className="flex items-center gap-3">
          <ModeTabs mode={editing ? 'edit' : 'preview'} onChange={setMode} reduced={reduced} />
          <span className="ml-auto text-xs text-(--sc-muted) tabular-nums">
            {count} {count === 1 ? 'step' : 'steps'}
          </span>
        </div>
      ) : null}

      {editing ? (
        <StepEditor
          steps={steps}
          step={step}
          onSelect={setStep}
          onStepsChange={setSteps}
          style={{ minHeight: stageHeight }}
        />
      ) : explainerPosition === 'side' ? (
        <div className="grid items-start gap-4 md:grid-cols-[minmax(0,1fr)_15rem]">
          {stageNode}
          <SideExplainer steps={steps} step={step} onSelect={setStep} reduced={reduced} />
        </div>
      ) : (
        stageNode
      )}

      {!editing && explainerPosition === 'below' ? (
        <BelowExplainer
          step={step}
          count={count}
          current={current}
          timings={timings}
          reduced={reduced}
        />
      ) : null}

      {!editing && count > 1 ? (
        <AutoplayTabsRoot
          // autoplay is read once on mount; a new value starts a fresh clock
          key={String(autoPlay)}
          count={count}
          value={step}
          onValueChange={setStep}
          duration={current.duration ?? stepDuration}
          loop={loop}
          autoPlay={autoPlay}
          size="sm"
          className={controls ? undefined : 'hidden'}
        >
          <AutoplayTabsPlayButton />
          <AutoplayTabsList>
            {steps.map((item, i) => (
              <AutoplayTabsTab key={i}>{item.title ?? `Step ${i + 1}`}</AutoplayTabsTab>
            ))}
          </AutoplayTabsList>
        </AutoplayTabsRoot>
      ) : null}
    </div>
  )
}

import { motion, useReducedMotion } from 'motion/react'
import { useCallback, useMemo, useState, type KeyboardEvent } from 'react'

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
  SNIPPET_BACKGROUNDS,
  SNIPPET_CSS,
  SNIPPET_LANGUAGES,
  SNIPPET_THEMES,
  TITLE_BAR_HEIGHT,
} from './snippet-card.constants'
import type { SnippetCardProps } from './snippet-card.types'
import {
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
  ProgressSegments,
  SideExplainer,
  TitleBar,
  Toolbar,
} from './snippet-card-parts'
import { PROBE_TEXT, useCharWidth } from './use-char-width'
import { useShikiTokens } from './use-shiki-tokens'
import { useStepPlayer } from './use-step-player'

/**
 * A code walkthrough in an editor window. Each step morphs token by token (shared tokens
 * slide, the rest fade), the window resizes to fit, lines outside the step's focus mute, a
 * highlight band lands once the code settles, and the explainer crossfades in sync.
 */
export function SnippetCard({
  steps,
  step: stepProp,
  defaultStep = 0,
  onStepChange,
  autoPlay = true,
  stepDuration = 3000,
  loop = true,
  language = 'tsx',
  theme = 'github-dark',
  background = 'purple-pink',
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
  progress: showProgress = true,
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
  const count = steps.length
  const codes = useMemo(() => steps.map((item) => normalizeCode(item.code)), [steps])

  const player = useStepPlayer({
    count,
    step: stepProp,
    defaultStep,
    onStepChange,
    autoPlay,
    loop,
    durationOf: useCallback(
      (index: number) => steps[index]?.duration ?? stepDuration,
      [steps, stepDuration],
    ),
  })
  const { step } = player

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
  const padTop = padding + (showProgress && count > 1 ? 8 : 0)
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
    if (event.defaultPrevented || event.target !== event.currentTarget) return
    if (event.key === 'ArrowRight') player.next()
    else if (event.key === 'ArrowLeft') player.prev()
    else if (event.key === ' ') player.toggle()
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
        height: stageHeight,
        borderRadius: stageRadius,
        padding: `${padTop}px ${padding}px ${padBottom}px`,
      }}
    >
      {showProgress && count > 1 ? (
        <ProgressSegments
          count={count}
          step={step}
          progress={player.progress}
          tone={stage.tone}
          onSelect={player.goTo}
          titles={steps.map((item) => item.title)}
        />
      ) : null}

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
      className={cn(
        'relative flex w-full flex-col gap-4 rounded-[inherit] outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background',
        className,
      )}
      style={style}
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

      {explainerPosition === 'side' ? (
        <div className="grid items-start gap-4 md:grid-cols-[minmax(0,1fr)_15rem]">
          {stageNode}
          <SideExplainer
            steps={steps}
            step={step}
            progress={player.progress}
            onSelect={player.goTo}
            reduced={reduced}
          />
        </div>
      ) : (
        stageNode
      )}

      {explainerPosition === 'below' ? (
        <BelowExplainer
          step={step}
          count={count}
          current={current}
          timings={timings}
          reduced={reduced}
        />
      ) : null}

      {controls && count > 1 ? (
        <Toolbar
          step={step}
          count={count}
          playing={player.playing}
          onPrev={player.prev}
          onNext={player.next}
          onToggle={player.toggle}
        />
      ) : null}
    </div>
  )
}

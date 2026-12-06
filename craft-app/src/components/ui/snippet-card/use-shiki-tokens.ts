import { useEffect, useState } from 'react'
import type { HighlighterCore } from 'shiki/core'
import { codeToKeyedTokens } from 'shiki-magic-move/core'
import type { KeyedTokensInfo } from 'shiki-magic-move/types'

import { SNIPPET_LANGUAGES, THEME_LOADERS } from './snippet-card.constants'
import type { SnippetLanguage, SnippetTheme } from './snippet-card.types'

// one highlighter for every card on the page; themes and grammars are added on demand
let core: Promise<HighlighterCore> | null = null
const loading = new Map<string, Promise<unknown>>()

function getCore() {
  core ??= Promise.all([import('shiki/core'), import('shiki/engine/javascript')]).then(
    ([{ createHighlighterCore }, { createJavaScriptRegexEngine }]) =>
      createHighlighterCore({ themes: [], langs: [], engine: createJavaScriptRegexEngine() }),
  )
  return core
}

function once(key: string, load: () => Promise<unknown>) {
  let pending = loading.get(key)
  if (!pending) {
    pending = load()
    // a failed download may be retried on the next change
    pending.catch(() => loading.delete(key))
    loading.set(key, pending)
  }
  return pending
}

async function getHighlighter(theme: SnippetTheme, language: SnippetLanguage) {
  const highlighter = await getCore()
  await Promise.all([
    once(`theme:${theme}`, async () => {
      if (!highlighter.getLoadedThemes().includes(theme))
        await highlighter.loadTheme(THEME_LOADERS[theme]())
    }),
    once(`lang:${language}`, async () => {
      if (!highlighter.getLoadedLanguages().includes(language))
        await highlighter.loadLanguage(SNIPPET_LANGUAGES[language].load())
    }),
  ])
  return highlighter
}

type TokenState = { key: string; tokens: KeyedTokensInfo[] }

/**
 * Highlights every step with Shiki, lazily. Until the first result arrives it returns null and
 * the card shows plain text with the same metrics; on later theme or language changes the old
 * tokens stay up until the new ones are ready, so nothing flashes.
 */
export function useShikiTokens(
  codes: readonly string[],
  theme: SnippetTheme,
  language: SnippetLanguage,
) {
  const key = `${theme}\u0000${language}\u0000${codes.join('\u0001')}`
  const [state, setState] = useState<TokenState | null>(null)

  useEffect(() => {
    let cancelled = false
    getHighlighter(theme, language)
      .then((highlighter) => {
        if (cancelled) return
        const tokens = key
          .split('\u0000')[2]
          .split('\u0001')
          .map((code) => codeToKeyedTokens(highlighter, code, { lang: language, theme }))
        setState({ key, tokens })
      })
      .catch(() => {
        // keep the plain-text fallback when a grammar or theme cannot load
      })
    return () => {
      cancelled = true
    }
  }, [key, theme, language])

  return { tokens: state?.tokens ?? null, ready: state?.key === key }
}

import { createElement } from 'react'
import { MemoryRouter } from 'react-router-dom'

import { DemoDocsReader } from '@/components/shared'

import { EXAMPLE_SOURCES } from './gallery.sources'
import type { ExampleCode, GalleryExample } from './gallery.types'

/** Relative imports only work next to the page, so point them at the app root. */
const absoluteImports = (code: string, path: string) =>
  code
    .replaceAll("from './", `from '${path.replace('src/', '@/')}`)
    .replaceAll("from '../", "from '@/components/shared/")

/**
 * The path and snippet behind a card. They come from the demo page itself, so
 * the gallery always copies exactly what the page's docs show.
 */
export async function readExampleCode({ slug, page }: GalleryExample): Promise<ExampleCode> {
  const source = EXAMPLE_SOURCES[slug]
  if (source) {
    const { default: pageCode } = await source.load()
    return { path: source.path, snippet: absoluteImports(pageCode, source.path) }
  }

  const { renderToStaticMarkup } = await import('react-dom/server')
  let code: ExampleCode | undefined
  const read = createElement(
    DemoDocsReader.Provider,
    {
      value: (docs) => {
        code = { path: docs.paths.join('\n'), snippet: docs.usage }
      },
    },
    createElement(page),
  )
  renderToStaticMarkup(createElement(MemoryRouter, null, read))

  if (!code) throw new Error(`The "${slug}" demo page has no docs to copy`)
  return code
}

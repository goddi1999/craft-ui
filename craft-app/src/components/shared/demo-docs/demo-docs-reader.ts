import { createContext } from 'react'

import type { DemoDocsProps } from './demo-docs.types'

/**
 * Set to read a demo page's docs without showing the page: `DemoPage` then
 * reports its docs here and renders nothing.
 */
export const DemoDocsReader = createContext<((docs: DemoDocsProps) => void) | null>(null)

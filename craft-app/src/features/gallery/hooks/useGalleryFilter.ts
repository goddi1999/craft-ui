import { useEffect, useState } from 'react'

import type { GalleryCategory, GalleryExample } from '../gallery.types'
import { countByCategory, filterExamples } from '../gallery.utils'

type StoredFilter = { submittedQuery: string; categories: GalleryCategory[] }

const STORAGE_KEY = 'gallery-filter'

/** The last filter of this browser session, so coming back to the gallery shows the same list. */
function readStoredFilter(): StoredFilter {
  try {
    const stored = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? 'null') as StoredFilter | null
    return stored ?? { submittedQuery: '', categories: [] }
  } catch {
    return { submittedQuery: '', categories: [] }
  }
}

/** Search text and category chips for the gallery, with the derived results. */
export function useGalleryFilter(examples: GalleryExample[]) {
  const [stored] = useState(readStoredFilter)
  const [query, setQuery] = useState('')
  const [submittedQuery, setSubmittedQuery] = useState(stored.submittedQuery)
  const [categories, setCategories] = useState<GalleryCategory[]>(stored.categories)

  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ submittedQuery, categories }))
    } catch {
      // Storage blocked: the filter just resets on the next visit.
    }
  }, [submittedQuery, categories])

  // A live query wins; once it is submitted (and cleared) the grid keeps showing its matches.
  const activeQuery = query.trim() ? query : submittedQuery
  const searchResults = filterExamples(examples, activeQuery, [])
  const results = filterExamples(searchResults, '', categories)

  const toggleCategory = (category: GalleryCategory) => {
    setCategories((current) =>
      current.includes(category)
        ? current.filter((item) => item !== category)
        : [...current, category],
    )
  }

  return {
    query,
    setQuery,
    submittedQuery,
    setSubmittedQuery,
    categories,
    toggleCategory,
    clearCategories: () => setCategories([]),
    results,
    /** Chip counts reflect the search, so they say how many each chip would show. */
    categoryCounts: countByCategory(searchResults),
  }
}

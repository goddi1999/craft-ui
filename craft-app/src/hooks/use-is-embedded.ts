import { useSearchParams } from 'react-router-dom'

/** True when the page is shown in a frame (`?embed`), where the app's own chrome is left out. */
export function useIsEmbedded() {
  const [searchParams] = useSearchParams()
  return searchParams.has('embed')
}

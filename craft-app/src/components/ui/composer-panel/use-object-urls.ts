import { useEffect, useRef } from 'react'

import type { ComposerAttachment } from './composer-panel.types'

/**
 * Owns the `blob:` URLs made for picked images. A URL is revoked once its
 * tile has been shown and then left the list, and every remaining one on
 * unmount. `release` hands URLs to the parent (on submit) without revoking.
 */
export function useObjectUrls(attachments: readonly ComposerAttachment[]) {
  const owned = useRef(new Set<string>())
  const seen = useRef(new Set<string>())
  const pendingRevoke = useRef<number | undefined>(undefined)

  useEffect(() => {
    const present = new Set(attachments.map((attachment) => attachment.src))
    for (const url of owned.current) {
      if (present.has(url)) {
        seen.current.add(url)
      } else if (seen.current.has(url)) {
        URL.revokeObjectURL(url)
        owned.current.delete(url)
        seen.current.delete(url)
      }
    }
  }, [attachments])

  useEffect(() => {
    const urls = owned.current
    // StrictMode unmounts and remounts at once; only revoke if we stay gone.
    window.clearTimeout(pendingRevoke.current)
    return () => {
      pendingRevoke.current = window.setTimeout(() => {
        for (const url of urls) URL.revokeObjectURL(url)
        urls.clear()
      })
    }
  }, [])

  const track = (url: string | undefined) => {
    if (url) owned.current.add(url)
  }

  const release = (urls: readonly (string | undefined)[]) => {
    for (const url of urls) {
      if (!url) continue
      owned.current.delete(url)
      seen.current.delete(url)
    }
  }

  return { track, release }
}

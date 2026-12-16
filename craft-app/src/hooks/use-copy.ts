import { useEffect, useState } from 'react'

const COPIED_MS = 1600

/** Copies text to the clipboard; `copied` stays true for a moment afterwards. */
export function useCopy() {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), COPIED_MS)
    return () => clearTimeout(timer)
  }, [copied])

  const copy = async (text: string) => {
    await navigator.clipboard.writeText(text)
    setCopied(true)
  }

  return { copied, copy }
}

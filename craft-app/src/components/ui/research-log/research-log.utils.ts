import type { LucideIcon } from 'lucide-react'

import { DOMAIN_BRANDS } from './research-log.constants'
import type { ResearchSource } from './research-log.types'

export function resolveBrand(brand: string | undefined, domain?: string) {
  if (brand) return brand
  if (!domain) return undefined
  const host = domain.toLowerCase().replace(/^www\./, '')
  const match = Object.keys(DOMAIN_BRANDS).find(
    (known) => host === known || host.endsWith(`.${known}`),
  )
  return match ? DOMAIN_BRANDS[match] : undefined
}

export type SourceMark = { key: string; brand?: string; domain: string; icon?: LucideIcon }

/** One mark per site or per icon, so three Reddit threads read as one Reddit mark. */
export function uniqueMarks(sources: ResearchSource[]) {
  const marks = new Map<string, SourceMark>()
  for (const source of sources) {
    const brand = resolveBrand(source.brand, source.domain)
    const site = brand ?? source.domain.toLowerCase().replace(/^www\./, '')
    // sources with the same icon share one mark, like three threads from one site
    const key = source.icon ? `icon:${source.icon.displayName ?? source.icon.name}` : site
    if (!marks.has(key)) marks.set(key, { key, brand, domain: source.domain, icon: source.icon })
  }
  return [...marks.values()]
}

export function hash(value: string) {
  let h = 0
  for (let i = 0; i < value.length; i++) h = (h * 31 + value.charCodeAt(i)) | 0
  return Math.abs(h)
}

export function plural(count: number, one: string, many = `${one}s`) {
  return `${count} ${count === 1 ? one : many}`
}

export function formatDuration(seconds: number) {
  const total = Math.max(0, Math.round(seconds))
  if (total < 60) return `${total}s`
  const rest = total % 60
  return rest ? `${Math.floor(total / 60)}m ${rest}s` : `${total / 60}m`
}

import type { DashboardProject } from './swarm-dashboard.types'

const WHOLE = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 })

export const formatWhole = (value: number) => WHOLE.format(value)

export const formatChange = (change: number) =>
  `${change < 0 ? '−' : '+'}${Math.abs(change).toFixed(1)}%`

/** The points of a line that fills a box of the given size. */
export function linePoints(values: readonly number[], width: number, height: number) {
  const low = Math.min(...values)
  const range = Math.max(...values) - low || 1
  return values
    .map((value, index) => {
      const x = (index / Math.max(1, values.length - 1)) * width
      const y = height - ((value - low) / range) * height
      return `${x.toFixed(1)},${y.toFixed(1)}`
    })
    .join(' ')
}

export function findProjects(projects: readonly DashboardProject[], query: string) {
  const wanted = query.trim().toLowerCase()
  if (!wanted) return projects
  return projects.filter(({ tag, title, text }) =>
    `${tag} ${title} ${text}`.toLowerCase().includes(wanted),
  )
}

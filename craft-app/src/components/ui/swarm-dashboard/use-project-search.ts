import { useState } from 'react'

import type { DashboardProject } from './swarm-dashboard.types'
import { findProjects } from './swarm-dashboard.utils'

export function useProjectSearch(projects: readonly DashboardProject[]) {
  const [query, setQuery] = useState('')
  return { query, setQuery, found: findProjects(projects, query) }
}

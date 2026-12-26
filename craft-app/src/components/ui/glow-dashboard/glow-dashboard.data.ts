import {
  Activity,
  CalendarDays,
  ChartLine,
  ChartPie,
  Folder,
  Landmark,
  LayoutDashboard,
  Mail,
  MessageSquare,
  Package,
  Server,
  ShoppingBag,
  Truck,
  Users,
} from 'lucide-react'

import type { CountryRow, Metric, NavItem, PageRow, SourceRow } from './glow-dashboard.types'

export const ACTIVE_NAV = 'Analytics'

export const DASHBOARD_NAV: NavItem[] = [
  { label: 'Overview', icon: LayoutDashboard },
  { label: 'Customers', icon: Users },
  { label: 'Finance', icon: Landmark },
  { label: 'Analytics', icon: ChartLine },
  { label: 'Productivity', icon: Activity },
  { label: 'Shop', icon: ShoppingBag },
  { label: 'Logistics', icon: Truck },
  { label: 'Servers', icon: Server },
  { label: 'Files', icon: Folder },
  { label: 'Reports', icon: ChartPie, tag: 'New' },
  { label: 'Stock', icon: Package, tag: 'Soon' },
]

export const PAGES_NAV: NavItem[] = [
  { label: 'Mail', icon: Mail },
  { label: 'Chat', icon: MessageSquare },
  { label: 'Calendar', icon: CalendarDays },
]

export const TABS = ['Overview', 'Audience', 'Acquisition', 'Engagement', 'Conversions'] as const

export const METRICS: Metric[] = [
  { label: 'Visitors', value: '186.4k', before: '180.1k', change: 3.5 },
  { label: 'Sessions', value: '231.9k', before: '226.8k', change: 2.2 },
  { label: 'Page views', value: '512.7k', before: '529.4k', change: -3.2 },
  { label: 'Engagement', value: '58.6%', before: '56.1%', change: 4.5 },
  { label: 'Conversion', value: '7.2%', before: '7.6%', change: -5.3 },
]

/** Change in percent, twelve readings a week. */
export const TRAFFIC = {
  now: [
    0, 0.4, 1.6, 2.1, 2, 2.6, 3.2, 1.4, -0.4, -1.2, -0.6, -2.3, -1.7, -4.4, -2, 0.2, 1.1, -1.4, 3.8,
    3, 2.6, 3.1, 2.4, 2.9, -1.8, 0.4, 1.7, 1.2, 2.8, 2.3, 3.9, 2.6, 1.5, 2.9, 2.6, 4.2, 4.9, 4.1,
    5.1, 4.6, 4.2, 5, 4.4, 5.2, 4.5, 4.9, 4.3, 4.7,
  ],
  before: [
    -1.3, -1.1, -1.4, -0.7, -0.4, -0.2, 0.3, 1.5, 0.6, 0.3, 2.7, 0.9, 0.2, 1.6, 1.4, 2.2, 1.9, 2.4,
    5.6, 4.1, 3.6, 3.2, 3.8, 2.7, 3.3, 2.8, 3.9, 1.9, -0.4, -1.3, -0.7, -1.2, 0.3, 1.3, 2.4, 3.6, 4,
    5.2, 4.3, 4.8, 4.2, 5.1, 4.4, 4.7, 5.2, 4.5, 4.9, 4.6,
  ],
}

export const TRAFFIC_LIMIT = 6

/** Visitors in each of the last thirty minutes. */
export const LIVE_MINUTES = [
  1, 6, 12, 19, 11, 0, 5, 6, 0, 3, 0, 18, 13, 4, 6, 0, 4, 9, 17, 0, 4, 18, 9, 0, 6, 5, 0, 19, 3, 5,
]

export const COUNTRIES: CountryRow[] = [
  { label: 'Germany', code: 'DE', visitors: 13 },
  { label: 'Ghana', code: 'GH', visitors: 6 },
  { label: 'Canada', code: 'CA', visitors: 4 },
  { label: 'India', code: 'IN', visitors: 3 },
]

export const PAGE_ROWS: PageRow[] = [
  { path: '/dashboard', views: '58.3k', time: '3m 04s', bounce: '22%' },
  { path: '/pricing', views: '37.5k', time: '2m 11s', bounce: '29%' },
  { path: '/docs/start', views: '21.9k', time: '4m 36s', bounce: '18%' },
]

export const SOURCES: SourceRow[] = [
  { label: 'Organic search', visits: 81.2 },
  { label: 'Direct', visits: 49.7 },
  { label: 'Newsletter', visits: 27.4 },
]

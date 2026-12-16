type ExampleSource = {
  /** File or folder to copy, relative to the app root. */
  path: string
  /** Loads the demo page's own code, used as its example. */
  load: () => Promise<{ default: string }>
}

/** Older pages without a docs section. Remove an entry once its page passes `docs`. */
export const EXAMPLE_SOURCES: Record<string, ExampleSource> = {
  'faux-pip-video': {
    path: 'src/components/shared/faux-pip-video/',
    load: () => import('@/components/shared/faux-pip-video/page.tsx?raw'),
  },
  'you-can-select-things-styleable-select': {
    path: 'src/components/shared/styleable-select/',
    load: () => import('@/components/shared/styleable-select/page.tsx?raw'),
  },
  'you-can-scroll': {
    path: 'src/components/shared/you-can-scroll/',
    load: () => import('@/components/shared/you-can-scroll/page.tsx?raw'),
  },
  'carousel-slider': {
    path: 'src/components/shared/carousel-slider/',
    load: () => import('@/components/shared/carousel-slider/page.tsx?raw'),
  },
  'year-in-dots': {
    path: 'src/components/shared/year-in-dots/',
    load: () => import('@/components/shared/year-in-dots/page.tsx?raw'),
  },
  'youtube-embed': {
    path: 'src/components/shared/youtube-embed/',
    load: () => import('@/components/shared/youtube-embed/page.tsx?raw'),
  },
  'flickering-grid': {
    path: 'src/components/shared/flickering-grid/',
    load: () => import('@/components/shared/flickering-grid/page.tsx?raw'),
  },
  'calendar-widget': {
    path: 'src/components/shared/calendar-widget/',
    load: () => import('@/components/shared/calendar-widget/page.tsx?raw'),
  },
  'card-swipe': {
    path: 'src/components/shared/card-swipe/',
    load: () => import('@/components/shared/card-swipe/page.tsx?raw'),
  },
  'fund-widget': {
    path: 'src/components/shared/fund-widget/',
    load: () => import('@/components/shared/fund-widget/page.tsx?raw'),
  },
  'tree-search': {
    path: 'src/components/ui/tree-search.tsx',
    load: () => import('@/pages/TreeSearchPage.tsx?raw'),
  },
  'signature-pad': {
    path: 'src/components/shared/signature-pad/',
    load: () => import('@/components/shared/signature-pad/page.tsx?raw'),
  },
  'expandable-card': {
    path: 'src/components/shared/expandable-card/',
    load: () => import('@/components/shared/expandable-card/page.tsx?raw'),
  },
  'expandable-text': {
    path: 'src/components/shared/expandable-text/',
    load: () => import('@/components/shared/expandable-text/page.tsx?raw'),
  },
  'streamgraph': {
    path: 'src/components/shared/streamgraph/',
    load: () => import('@/components/shared/streamgraph/page.tsx?raw'),
  },
  'brush-chart': {
    path: 'src/components/shared/brush-chart/',
    load: () => import('@/components/shared/brush-chart/page.tsx?raw'),
  },
  'waffle-chart': {
    path: 'src/components/shared/waffle-chart/',
    load: () => import('@/components/shared/waffle-chart/page.tsx?raw'),
  },
  'slope-chart': {
    path: 'src/components/shared/slope-chart/',
    load: () => import('@/components/shared/slope-chart/page.tsx?raw'),
  },
  'sparkline': {
    path: 'src/components/shared/sparkline/',
    load: () => import('@/components/shared/sparkline/page.tsx?raw'),
  },
  'ridgeline': {
    path: 'src/components/shared/ridgeline/',
    load: () => import('@/components/shared/ridgeline/page.tsx?raw'),
  },
  'strands': {
    path: 'src/components/shared/strands/',
    load: () => import('@/components/shared/strands/page.tsx?raw'),
  },
  'refine-frame': {
    path: 'src/components/shared/refine-frame/',
    load: () => import('@/components/shared/refine-frame/page.tsx?raw'),
  },
  'folder-float': {
    path: 'src/components/shared/folder-float/',
    load: () => import('@/components/shared/folder-float/page.tsx?raw'),
  },
  'comet-dial': {
    path: 'src/components/shared/comet-dial/',
    load: () => import('@/components/shared/comet-dial/page.tsx?raw'),
  },
  'svg-filter-scroller': {
    path: 'src/components/shared/svg-filter-scroller/',
    load: () => import('@/components/shared/svg-filter-scroller/page.tsx?raw'),
  },
  'canvas-pointer-lines': {
    path: 'src/components/shared/canvas-pointer-lines/',
    load: () => import('@/components/shared/canvas-pointer-lines/page.tsx?raw'),
  },
  'wq-dashboard': {
    path: 'src/components/shared/wq-dashboard/',
    load: () => import('@/components/shared/wq-dashboard/page.tsx?raw'),
  },
  'shimmer-accordion': {
    path: 'src/components/shared/shimmer-accordion/',
    load: () => import('@/components/shared/shimmer-accordion/page.tsx?raw'),
  },
  'floating-squares-3d': {
    path: 'src/components/shared/floating-squares-3d/',
    load: () => import('@/components/shared/floating-squares-3d/page.tsx?raw'),
  },
}

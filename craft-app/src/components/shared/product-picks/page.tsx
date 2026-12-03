import { BookOpen } from 'lucide-react'
import { useState } from 'react'

import { DemoAction, DemoSettings, DemoSlider, DemoTextField, useDemoSettings } from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { BookCover, ProductPicks, type ProductPick } from '@/components/ui/product-picks'

const PRODUCTS: ProductPick[] = [
  {
    id: 'get-together',
    title: 'Get Together',
    price: 10,
    cover: <BookCover title="Get Together" motif="type" ink="#7a2410" background="linear-gradient(180deg,#f2c45a 0%,#f2a33a 55%,#e8452c 100%)" />,
  },
  {
    id: 'quiet-systems',
    title: 'Quiet Systems',
    price: 35,
    cover: <BookCover title="Quiet Systems for Teams" motif="branch" ink="#1d1d1f" background="#fbfbf8" />,
  },
  {
    id: 'boom-cycles',
    title: 'Boom Cycles',
    price: 35,
    cover: <BookCover title="Boom Cycles" motif="ring" ink="#ff5fb8" background="radial-gradient(circle at 50% 45%,#7a1747,#4a0d2c 70%)" />,
  },
  {
    id: 'plain-almanac',
    title: 'The Plain Almanac',
    price: 30,
    cover: <BookCover title="The Plain Almanac" motif="dots" ink="#d9cf7a" background="#26315c" />,
  },
]

const DEFAULTS = { vendor: 'Paper Lane Press', processing: 1.4 }

const PROPS: DemoPropDoc[] = [
  { name: 'products', type: 'ProductPick[]', description: '{ id, title, price, cover } for each card, in row order.' },
  { name: 'vendor', type: 'string', default: "'Store'", description: 'Seller name on the sheet and in the region label.' },
  { name: 'noun', type: '[one, many]', default: "['item', 'items']", description: 'Words for the Buy button: “Buy 2 books”.' },
  { name: 'currency', type: 'string', default: "'USD'", description: 'ISO 4217 code for every price and the total.' },
  { name: 'loadingMs / processingMs', type: 'number', default: '650 / 1400', description: 'How long Buy and Pay spin.' },
  { name: 'onCheckout', type: '(lines) => void', description: 'Called after payment with { id, quantity } per line.' },
  { name: 'className', type: 'string', description: 'Merged onto the card row panel.' },
]

export function ProductPicksPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { vendor, processing } = settings.values
  const [run, setRun] = useState(0)
  const [last, setLast] = useState<string | null>(null)

  const usage = toUsageSnippet({
    component: 'ProductPicks',
    from: '@/components/ui/product-picks',
    imports: ['BookCover'],
    props: {
      products: { expression: 'products' },
      vendor,
      noun: { expression: "['book', 'books']" },
      processingMs: Math.round(processing * 1000),
    },
    defaults: { vendor: 'Store', processingMs: 1400 },
  })

  return (
    <DemoPage
      eyebrow="ui / product-picks"
      title="Product Picks"
      description="Product cards inside a chat reply. Tap + to pick a book: the card outline turns green with a check and a Buy button opens under the row. Buy spins briefly, a compact checkout sheet springs up with quantities and a rolling total, and Pay ends in “Checkout completed!”."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoTextField label="Vendor" value={vendor} onValueChange={(next) => settings.set('vendor', next)} maxLength={24} />
          <DemoSlider
            label="Processing"
            value={processing}
            onValueChange={(next) => settings.set('processing', next)}
            min={0.4}
            max={3}
            step={0.1}
            unit="s"
          />
          <DemoAction onClick={() => setRun((current) => current + 1)}>Start over</DemoAction>
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/product-picks/'], usage, props: PROPS }}
    >
      <div data-testid="stage" className="flex w-full max-w-[40rem] flex-col gap-3 py-2">
        <p className="m-0 ml-auto rounded-full bg-muted px-3.5 py-1.5 text-sm">technology and investing</p>
        <p className="m-0 flex items-center gap-2 text-sm font-medium text-muted-foreground">
          <span className="grid size-5 place-items-center rounded-md bg-foreground text-background">
            <BookOpen className="size-3" />
          </span>
          {vendor}
        </p>
        <ProductPicks
          key={run}
          products={PRODUCTS}
          vendor={vendor}
          noun={['book', 'books']}
          processingMs={processing * 1000}
          onCheckout={(lines) => setLast(`${lines.reduce((sum, line) => sum + line.quantity, 0)} bought`)}
        />
        <p className="m-0 text-sm leading-relaxed text-foreground/80">
          A few picks that sit right where technology meets investing. Add the ones you like and check out without leaving the chat.
        </p>
        <p className="m-0 h-5 text-xs text-muted-foreground" aria-live="polite">
          {last ?? 'Tap + on a cover'}
        </p>
      </div>
    </DemoPage>
  )
}

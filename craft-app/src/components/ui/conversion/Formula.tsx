import { Badge } from '@/components/ui/badge'

export function Formula({ children }: { children: string }) {
  return (
    <p data-slot="formula" className="flex items-center gap-2 px-1 text-sm tabular-nums">
      <Badge variant="secondary">Formula</Badge>
      {children}
    </p>
  )
}

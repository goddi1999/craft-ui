import { Check, Copy } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { useCopy } from '@/hooks'
import { cn } from '@/lib/utils'

const ICON = 'col-start-1 row-start-1 transition-[opacity,scale,filter] duration-200 ease-out'
const HIDDEN = 'scale-75 opacity-0 blur-[2px]'

export function CopyKey({ text }: { text: string }) {
  const { copied, copy } = useCopy()
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      aria-label={copied ? 'Copied' : 'Copy'}
      className="grid rounded-full text-muted-foreground"
      onClick={() => void copy(text)}
    >
      <Copy className={cn(ICON, copied && HIDDEN)} />
      <Check className={cn(ICON, !copied && HIDDEN)} />
    </Button>
  )
}

import { Check, Code, Copy, Folder } from 'lucide-react'
import { useState } from 'react'

import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useCopy } from '@/hooks'

import type { ExampleCode, GalleryExample } from '../gallery.types'
import { readExampleCode } from '../read-example-code'

/** Copies a card's component path or its example code. */
export function GalleryCopyMenu({ example }: { example: GalleryExample }) {
  const { copied, copy } = useCopy()
  const [code, setCode] = useState<ExampleCode | null>(null)

  // Read on open, so the copy itself happens inside the click, as Safari requires.
  const handleOpenChange = async (open: boolean) => {
    if (open && !code) setCode(await readExampleCode(example))
  }

  return (
    <DropdownMenu onOpenChange={handleOpenChange}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={copied ? 'Copied' : `Copy ${example.title}`}
          className="shrink-0 rounded-full text-muted-foreground"
        >
          {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem disabled={!code} onSelect={() => code && copy(code.path)}>
          <Folder aria-hidden="true" />
          Copy path
        </DropdownMenuItem>
        <DropdownMenuItem disabled={!code} onSelect={() => code && copy(code.snippet)}>
          <Code aria-hidden="true" />
          Copy example
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

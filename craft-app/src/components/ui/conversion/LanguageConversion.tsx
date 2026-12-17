import { Volume2 } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

import type { LanguageConversionProps, Phrase } from './conversion.types'
import { CopyKey } from './CopyKey'
import { MorphPicker } from './MorphPicker'
import { SwapCard } from './SwapCard'

function speak(text: string, language: string) {
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = language
  speechSynthesis.cancel()
  speechSynthesis.speak(utterance)
}

/** A phrase in two languages. The ids of the languages are their codes, such as "ja". */
export function LanguageConversion({
  languages,
  from,
  to,
  source,
  translation,
  onPairChange,
  pending = false,
  showReading = true,
  className,
  ...props
}: LanguageConversionProps) {
  const handleSwap = () => onPairChange({ from: to, to: from })

  return (
    <section aria-label="Translation" {...props} data-slot="conversion" className={className}>
      <SwapCard
        swapLabel="Swap the languages"
        onSwap={handleSwap}
        source={
          <>
            <MorphPicker
              label="Translate from"
              options={languages}
              value={from}
              onValueChange={(next) => (next === to ? handleSwap() : onPairChange({ from: next, to }))}
            />
            <PhraseText phrase={source} language={from} showReading={showReading} />
          </>
        }
        result={
          <>
            <div className="flex items-center gap-1">
              <MorphPicker
                label="Translate to"
                options={languages}
                value={to}
                onValueChange={(next) =>
                  next === from ? handleSwap() : onPairChange({ from, to: next })
                }
              />
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label="Listen"
                className="ml-auto rounded-full text-muted-foreground"
                onClick={() => speak(translation.text, to)}
              >
                <Volume2 />
              </Button>
              <CopyKey text={translation.text} />
            </div>
            <div aria-live="polite" aria-busy={pending}>
              <PhraseText
                phrase={translation}
                language={to}
                showReading={showReading}
                className={cn(
                  'transition-[opacity,filter] duration-200 ease-out',
                  pending && 'animate-pulse opacity-40 blur-[3px]',
                )}
              />
            </div>
          </>
        }
      />
    </section>
  )
}

type PhraseTextProps = {
  phrase: Phrase
  language: string
  showReading: boolean
  className?: string
}

function PhraseText({ phrase, language, showReading, className }: PhraseTextProps) {
  return (
    <div className={cn('px-2 pt-4 pb-1', className)}>
      <p lang={language} className="text-lg">
        {phrase.text}
      </p>
      {showReading && phrase.reading && (
        <p className="mt-2 text-sm text-muted-foreground">{phrase.reading}</p>
      )}
    </div>
  )
}

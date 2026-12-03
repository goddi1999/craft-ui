import { BlurStackTitle } from '@/components/ui/blur-stack-title'

// three words at three sizes, as in the edit: a small "this", a huge "Grow" hanging over the top
// edge of the pin, and "Effect" stepped right onto the photo. Sizes are in cqw of the pin.
const WORDS = [
  { word: 'this', size: 12.5, left: 27, top: -27.5 },
  { word: 'Grow', size: 25, left: 7.5, top: -20.5 },
  { word: 'Effect', size: 21, left: 37.5, top: 2 },
] as const

/** The "this Grow Effect" title for a PinCard overlay. Change `run` to replay it. */
export function GrowEffectTitle({ run = 0, delay = 0.15 }: { run?: number; delay?: number }) {
  return (
    <div>
      {WORDS.map(({ word, size, left, top }, index) => (
        <div key={word} className="absolute" style={{ left: `${left}cqw`, top: `${top}cqw`, fontSize: `${size}cqw` }}>
          <BlurStackTitle
            key={`${word}-${run}`}
            lines={[word]}
            delay={delay + index * 0.36}
            className="font-extrabold tracking-[-.045em] normal-case"
          />
        </div>
      ))}
    </div>
  )
}

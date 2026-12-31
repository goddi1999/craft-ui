import { FilmPlayer } from './FilmPlayer'
import { DEFAULT_HIGHLIGHT, DEFAULT_WORDS, STILL_FRAME } from './hello-film.constants'
import type { HelloFilmProps } from './hello-film.types'
import { BoxFlight } from './parts/BoxFlight'
import { BoxRow } from './parts/BoxRow'
import { CodeWheel } from './parts/CodeWheel'
import { FlippingMark } from './parts/FlippingMark'
import { Greeting } from './parts/Greeting'
import { GreetingRows } from './parts/GreetingRows'
import { GridPaper } from './parts/GridPaper'
import { HangingWord } from './parts/HangingWord'
import { LanguageCaret } from './parts/LanguageCaret'
import { LetterMorph } from './parts/LetterMorph'
import { PaperPage } from './parts/PaperPage'
import { SelectedLine } from './parts/SelectedLine'
import { Sentence } from './parts/Sentence'

/**
 * Ten seconds in which a greeting leaves its code: a wall of `hello, world` loses its letters, and
 * the empty boxes come back as Spanish, Hindi and Japanese. All of it is vector, and every part
 * below also plays by itself inside a `FilmPlayer`.
 */
export function HelloFilm({
  label = 'A greeting in code turns into the same greeting in other languages',
  words = DEFAULT_WORDS,
  highlight = DEFAULT_HIGHLIGHT,
  ...props
}: HelloFilmProps) {
  return (
    <FilmPlayer data-slot="hello-film" label={label} still={STILL_FRAME} {...props}>
      <SelectedLine />
      <GreetingRows />
      <CodeWheel />
      <LanguageCaret />
      <Sentence words={words} highlight={highlight} />
      <LetterMorph words={words} highlight={highlight} />
      <BoxRow />
      <PaperPage />
      <Greeting />
      <BoxFlight />
      <FlippingMark />
      <HangingWord />
      <GridPaper />
    </FilmPlayer>
  )
}

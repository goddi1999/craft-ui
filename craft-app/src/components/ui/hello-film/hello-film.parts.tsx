import type { FilmPart } from './hello-film.types'
import { INKS, STAGE } from './hello-film.constants'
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

const WHOLE = [0, 0, STAGE.width, STAGE.height] as const
const paper = <rect width={STAGE.width} height={STAGE.height} fill={INKS.paper} />

/** Every part of the film on a stage of its own, in the order it appears. */
export const FILM_PARTS: readonly FilmPart[] = [
  { id: 'selected-line', name: 'Selected line', motion: 'Follows the camera', from: 0, to: 60, still: 30, crop: WHOLE, children: <SelectedLine /> },
  { id: 'code-wheel', name: 'Code wheel', motion: 'Turns line by line', from: 0, to: 60, still: 25, crop: WHOLE, children: <CodeWheel /> },
  { id: 'language-caret', name: 'Language caret', motion: 'The tag names each language', from: 0, to: 60, still: 25, crop: [1080, 240, 960, 540], children: <LanguageCaret /> },
  { id: 'greeting-rows', name: 'Greeting rows', motion: 'Letters break into boxes', from: 56, to: 136, still: 112, crop: WHOLE, children: <GreetingRows /> },
  { id: 'sentence', name: 'Sentence', motion: 'Blocks uncover the words', from: 113, to: 168, still: 150, crop: WHOLE, children: <Sentence /> },
  { id: 'letter-morph', name: 'Letter morph', motion: 'Letters bend into boxes', from: 168, to: 188, still: 177, crop: [480, 270, 1440, 540], children: <LetterMorph /> },
  { id: 'box-row', name: 'Box row', motion: 'Codes type, paper wipes in', from: 172, to: 236, still: 215, crop: [480, 270, 1440, 540], children: <BoxRow /> },
  { id: 'paper-page', name: 'Paper page', motion: 'Opens sideways, then up', from: 231, to: 246, still: 237, crop: WHOLE, children: <PaperPage /> },
  { id: 'box-flight', name: 'Box flight', motion: 'Boxes jump, grow and recode', from: 231, to: 251, still: 240, crop: WHOLE, children: <>{paper}<BoxFlight /></> },
  { id: 'greeting', name: 'Greeting', motion: 'The caret sets the letters', from: 239, to: 274, still: 259, crop: WHOLE, children: <>{paper}<Greeting /></> },
  { id: 'flipping-mark', name: 'Flipping mark', motion: 'Arcs over and lands upside down', from: 252, to: 268, still: 256, crop: WHOLE, children: <>{paper}<FlippingMark /></> },
  { id: 'hanging-word', name: 'Hanging word', motion: 'Hangs from the rising edge', from: 265, to: 299, still: 285, crop: WHOLE, children: <>{paper}<HangingWord /></> },
  { id: 'grid-paper', name: 'Grid paper', motion: 'A sheet slides in, ink fills a cell', from: 290, to: 301, still: 299, crop: WHOLE, children: <GridPaper /> },
]

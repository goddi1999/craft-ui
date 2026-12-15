import { Coin, Gem, Poster, Synth, Tube } from './waitlist-card-art'
import type { WaitlistPiece } from './waitlist-card.types'
import { token } from './waitlist-card.utils'

const DOME = `radial-gradient(circle at 25% 60%, ${token('lime')} 0 18%, transparent 46%), radial-gradient(circle at 80% 10%, ${token('violet')}, transparent 55%), linear-gradient(160deg, ${token('pink')}, ${token('orange')})`
const PETAL = `radial-gradient(circle at 70% 20%, ${token('orange')} 0 20%, transparent 60%), conic-gradient(from 210deg at 40% 70%, ${token('violet')}, ${token('pink')}, ${token('indigo')}, ${token('violet')})`
const DUSK = `radial-gradient(circle at 60% 30%, ${token('orange')} 0 14%, transparent 45%), linear-gradient(${token('teal')}, ${token('orange')})`
const RAYS = `repeating-conic-gradient(from 8deg at 0% 60%, ${token('pink')} 0 1.5deg, black 4deg 8deg, ${token('blue')} 9.5deg, black 12deg 17deg)`
const RINGS = `repeating-radial-gradient(circle, ${token('indigo')} 0 8%, white 8% 14%, ${token('pink')} 14% 22%, black 22% 26%, ${token('orange')} 26% 32%)`
const SILK = `repeating-linear-gradient(115deg, ${token('blue')} 0, ${token('teal')} 14%, oklch(0.35 0.08 230) 22%, ${token('indigo')} 34%)`

const LOOP = 'M14 88C2 40 60 -8 92 22C118 48 70 92 44 70C18 46 74 10 112 44C140 70 132 106 104 112'
const HOOK = 'M22 10C18 44 6 84 26 104C40 116 60 108 66 96'
const RIBBON =
  'M10 150C60 120 40 40 84 14C118 -2 122 44 92 74C62 102 40 130 74 144C98 152 116 142 128 138'
const SIGNATURE =
  'M12 40C30 4 52 4 44 34C36 62 18 84 30 62C48 28 66 22 62 44C60 60 76 52 86 36C98 18 108 28 100 50C90 80 66 104 70 84C76 62 104 52 130 46'

/** Back to front. All of it sits around the rim, so the card hides the inner halves. */
export const DEFAULT_PIECES: WaitlistPiece[] = [
  {
    id: 'petal',
    art: <Poster background={PETAL} />,
    x: 1,
    y: 14,
    width: 112,
    rotate: -16,
    depth: 0.35,
  },
  {
    id: 'dome',
    art: <Poster background={DOME} />,
    x: -8,
    y: 60,
    width: 150,
    rotate: -12,
    depth: 0.4,
  },
  {
    id: 'silk',
    art: <Poster background={SILK} />,
    x: 2,
    y: 84,
    width: 126,
    rotate: 9,
    depth: 0.55,
  },
  {
    id: 'rings',
    art: <Poster background={RINGS} />,
    x: 104,
    y: 18,
    width: 118,
    rotate: -9,
    depth: 0.5,
  },
  {
    id: 'dusk',
    art: <Poster background={DUSK} />,
    x: 104,
    y: 60,
    width: 122,
    rotate: 12,
    depth: 0.45,
  },
  {
    id: 'rays',
    art: <Poster background={RAYS} />,
    x: 106,
    y: 80,
    width: 108,
    rotate: -9,
    depth: 0.6,
  },
  { id: 'gem', art: <Gem />, x: 62, y: -2, width: 96, rotate: 4, depth: 0.5 },
  { id: 'synth', art: <Synth />, x: 24, y: 1, width: 170, rotate: -14, depth: 0.65 },
  {
    id: 'loop',
    art: <Tube d={LOOP} viewBox="0 0 136 120" colors={['orange', 'pink', 'violet']} />,
    x: 92,
    y: 3,
    width: 138,
    rotate: 6,
    depth: 0.85,
  },
  {
    id: 'hook',
    art: <Tube d={HOOK} viewBox="0 0 76 120" colors={['pink', 'orange']} />,
    x: -8,
    y: 29,
    width: 66,
    rotate: 0,
    depth: 1,
  },
  {
    id: 'ribbon',
    art: <Tube d={RIBBON} viewBox="0 0 136 160" colors={['cyan', 'blue']} />,
    x: 112,
    y: 43,
    width: 130,
    rotate: 4,
    depth: 0.9,
  },
  {
    id: 'signature',
    art: <Tube d={SIGNATURE} viewBox="0 0 140 110" colors={['darkblue', 'violet', 'cyan']} />,
    x: 6,
    y: 101,
    width: 140,
    rotate: -6,
    depth: 0.8,
  },
  {
    id: 'coin-orange',
    art: <Coin color="orange" />,
    x: 80,
    y: 101,
    width: 56,
    rotate: 0,
    depth: 0.9,
  },
  {
    id: 'coin-violet',
    art: <Coin color="violet" />,
    x: 96,
    y: 98,
    width: 56,
    rotate: 0,
    depth: 0.75,
  },
  { id: 'coin-lime', art: <Coin color="lime" />, x: 108, y: 93, width: 56, rotate: 0, depth: 0.9 },
  { id: 'coin-blue', art: <Coin color="blue" />, x: 103, y: 103, width: 56, rotate: 0, depth: 1 },
]

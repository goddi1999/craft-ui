import { useFilmStage } from '@/components/ui/hello-film'
import { mixColors } from '@/lib/colors'

const WIDTHS = [
  [300, 430, 260, 480, 380],
  [420, 280, 520, 300, 340],
  [240, 500, 330, 420, 370],
  [380, 340, 460, 260, 420],
  [310, 420, 300, 520, 310],
] as const
const GREYS = ['#efeeea', '#1b1c1e', '#c9c8c3', '#e2e1dc', '#3a3b3e'] as const

/** What the gate closes over if nothing else is given: a wall of plain cards in the accent. */
export function TileWall() {
  const { accent } = useFilmStage()
  const inks = [...GREYS, accent, mixColors(accent, '#ffffff', 0.55)]
  return (
    <>
      <rect width={1920} height={1080} fill="#0d0d0e" />
      {WIDTHS.map((row, line) =>
        row.map((width, i) => (
          <rect
            key={`${line}-${i}`}
            x={row.slice(0, i).reduce((sum, next) => sum + next + 16, 0) - 12}
            y={line * 232 - 40}
            width={width}
            height={216}
            fill={inks[(line * 3 + i * 5) % inks.length]}
          />
        )),
      )}
    </>
  )
}

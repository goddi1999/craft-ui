import { DemoControlLabel } from '@/components/shared/demo-controls'
import type { VersusPlayer } from '@/components/ui/buddy-versus'
import { Button } from '@/components/ui/button'

type OutsideButtonsProps = {
  players: readonly VersusPlayer[]
  /** Percent each button gives or takes. */
  amount: number
  format: (points: number) => string
  onChange: (playerId: string, points: number) => void
}

/** Plays the match without touching a buddy: a minus and a plus for each player. */
export function OutsideButtons({ players, amount, format, onChange }: OutsideButtonsProps) {
  return (
    <div role="group" aria-label="From outside" className="flex flex-col gap-2.5">
      <DemoControlLabel>From outside</DemoControlLabel>
      <div className="flex flex-wrap gap-1.5">
        {players.flatMap(({ id, name }) =>
          [-amount, amount].map((points) => (
            <Button
              key={`${id} ${points}`}
              size="sm"
              variant="outline"
              onClick={() => onChange(id, points)}
            >
              {name} {format(points)}
            </Button>
          )),
        )}
      </div>
    </div>
  )
}

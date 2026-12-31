import { RENAISSANCE_COLORS, RENAISSANCE_RAMPS } from '@/lib/colors'

/** The twelve plain colours by name, and the three hues from light to dark. */
export function RenaissancePalette() {
  return (
    <section aria-labelledby="renaissance-title" className="flex flex-col gap-6">
      <h2 id="renaissance-title" className="text-lg font-semibold">
        Renaissance
      </h2>
      <ul className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6">
        {Object.entries(RENAISSANCE_COLORS).map(([name, hex]) => (
          <li key={name} className="flex flex-col gap-2 text-sm">
            <span
              aria-hidden
              className="h-16 rounded-lg ring-1 ring-foreground/15 ring-inset"
              style={{ background: hex }}
            />
            <span className="flex flex-col">
              <span className="font-medium capitalize">{name}</span>
              <span className="font-mono text-xs text-muted-foreground">{hex}</span>
            </span>
          </li>
        ))}
      </ul>
      <dl className="flex flex-col gap-3">
        {Object.entries(RENAISSANCE_RAMPS).map(([name, ramp]) => (
          <div key={name} className="flex flex-col gap-1.5 text-sm">
            <dt className="font-medium capitalize">{name}</dt>
            <dd className="flex h-8 overflow-hidden rounded-lg ring-1 ring-foreground/15">
              {Object.entries(ramp).map(([step, hex]) => (
                <span
                  key={step}
                  title={`${step} ${hex}`}
                  className="flex-1"
                  style={{ background: hex }}
                />
              ))}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

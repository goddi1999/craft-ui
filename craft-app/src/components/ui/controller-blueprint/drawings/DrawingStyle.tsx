/*
 * The draw-in. The dashes only exist while it runs, so a finished drawing is plain lines.
 * `--bp-wait` on any parent holds its lines back.
 */
const CSS = `
@keyframes controller-blueprint-draw{from{stroke-dasharray:1.01;stroke-dashoffset:1.01}to{stroke-dasharray:1.01;stroke-dashoffset:0}}
@keyframes controller-blueprint-fade{from{opacity:0}}
[data-blueprint]{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-weight:500}
[data-blueprint][data-animated] [data-draw]{animation:controller-blueprint-draw 1.5s cubic-bezier(.65,0,.35,1) var(--bp-wait,0s) backwards}
[data-blueprint][data-animated] [data-fade]{animation:controller-blueprint-fade .8s ease-out calc(var(--bp-wait,0s) + .9s) backwards}
@media (prefers-reduced-motion:reduce){[data-blueprint][data-animated] :is([data-draw],[data-fade]){animation:none}}
`

/** React keeps one copy in the head, however many drawings a page has. */
export function DrawingStyle() {
  return (
    <style href="controller-blueprint" precedence="component">
      {CSS}
    </style>
  )
}

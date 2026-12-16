/*
 * The draw-in. The dashes only exist while it runs, so a finished drawing is plain lines.
 * `--bp-wait` on any parent holds its lines back.
 */
const CSS = `
@keyframes xbox-controller-draw{from{stroke-dasharray:1.01;stroke-dashoffset:1.01}to{stroke-dasharray:1.01;stroke-dashoffset:0}}
@keyframes xbox-controller-fade{from{opacity:0}}
[data-xbox-drawing]{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-weight:500}
[data-xbox-drawing][data-animated] [data-draw]{animation:xbox-controller-draw 1.5s cubic-bezier(.65,0,.35,1) var(--bp-wait,0s) backwards}
[data-xbox-drawing][data-animated] [data-fade]{animation:xbox-controller-fade .8s ease-out calc(var(--bp-wait,0s) + .9s) backwards}
@media (prefers-reduced-motion:reduce){[data-xbox-drawing][data-animated] :is([data-draw],[data-fade]){animation:none}}
`

/** React keeps one copy in the head, however many drawings a page has. */
export function DrawingStyle() {
  return (
    <style href="xbox-controller" precedence="component">
      {CSS}
    </style>
  )
}

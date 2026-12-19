# Design States: reference

## State matrix

| View | Idle | Loading | Empty | Error | Success | Other (partial, stale, offline) |
| --- | --- | --- | --- | --- | --- | --- |

With TanStack Query: `isPending` → loading; `isError` → error; `isSuccess` with zero items → empty; `isSuccess` with items → success; `isFetching` while data is shown → stale (keep the content, show a small indicator).

## Waiting thresholds

| Expected wait | Show | Why |
| --- | --- | --- |
| Under about 1 s | Nothing, or keep the old content | An indicator that flashes is worse than none |
| 1–10 s, layout known | Skeleton in the final layout | Makes the wait feel shorter and prevents jumps |
| 1–10 s, one small module | Spinner inside the module | The rest of the page stays usable |
| Over 10 s | Progress bar with a number or a step name, an explanation, and a way to leave and come back | Attention is lost at about 10 s |

Basis: Nielsen's response-time limits (0.1 s feels instant, 1 s keeps the flow of thought, 10 s keeps attention) and the Doherty Threshold (respond within 400 ms). The exact cut-offs in this table are a working convention built on those limits, not figures from one source.

Skeleton details: same height and width as the content; `aria-hidden="true"` on the placeholder shapes and `aria-busy="true"` on the region; one loading boundary per region, not one for the page.

## Empty states

| Kind | Say | Offer |
| --- | --- | --- |
| First use | What will appear here and why it is worth having | The primary action that creates the first item |
| No results | The query or filter that returned nothing | Clear the filter, change the search |
| All done / cleared | That the work is finished | The next place to go |

## Error states

| Kind | Say | Offer |
| --- | --- | --- |
| The user can fix it (invalid input, no permission) | What is wrong, at the field | The fix |
| A retry may help (network, timeout) | That it did not load or save, and that the input is kept | Retry |
| Only we can fix it (server fault) | That the fault is on our side | Retry later, contact, the saved draft |

Field errors: `aria-invalid="true"` on the field, the message linked with `aria-describedby`. On submit, move focus to the first invalid field or to an error summary. Announce status changes with `role="status"` or `aria-live="polite"`.

## Copy pattern

`What happened.` `What you can do.` → one button.

- ✗ "Error 500"
- ✗ "Something went wrong."
- ✓ "The list did not load. Check your connection and try again." → **Try again**
- ✓ "No orders yet. An order appears here as soon as a customer pays." → **Create a test order**

## Sources

- https://www.nngroup.com/articles/response-times-3-important-limits/
- https://www.nngroup.com/videos/skeleton-screens-vs-progress-bars-vs-spinners/
- https://www.nngroup.com/articles/empty-state-interface-design/
- https://lawsofux.com/doherty-threshold/
- Nielsen's heuristics 1 (visibility of system status) and 9 (recover from errors)

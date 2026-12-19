---
name: design-states
description: Designs every state of a data view (loading, empty, error, partial and success), picks the loading indicator that fits the wait, and writes copy that says what to do next. Use when building or reviewing a list, table, dashboard, detail page, form submit or any screen that fetches or saves data. Not for app launch or for search results.
---

# Design States

## What It Does

Closes one failure mode: **only the happy path is designed.** The screen looks right with ten rows of sample data. With no data it is blank, on a slow connection it jumps, and on an error it shows "Something went wrong". Here each data view gets a matrix of states, and each state is forced in the browser before the work counts as done.

## When to Reach for It

- "Add loading and error states", "what should this show when it is empty?", "the page flashes while loading", "build the orders list"
- Any new screen that reads or writes server data

Use **hig-first-run** for app launch and onboarding. Use **hig-search** for empty search results. Use **form-validation** for the validation stack. Use **fix-layout-shift** when content jumps. Use **break-ui** to stress the filled state with extreme data; step 8 hands over to it.

## Prerequisites & Seams

- The screen and its data sources (queries and mutations)
- [reference.md](reference.md): the matrix, the waiting thresholds and the copy patterns. Read it before step 2.

## Process

1. **List the data views.** Each region that fetches or saves on its own is one view. Signal: a list of view → data source.
2. **Write the state matrix.** Per view: idle · loading · empty · error · success, plus partial, stale or offline where they can happen. Signal: every cell says what is shown, or "cannot occur" with the reason.
3. **Pick the loading indicator by the wait** (reference.md): nothing, a skeleton, a spinner, or a progress bar with a number. A skeleton has the size of the content that replaces it. Signal: each loading cell names the expected wait and the indicator.
4. **Write the empty states.** Tell three kinds apart: first use, no results, and all done. Each one says why it is empty and offers the next action. Signal: every empty cell has one sentence and one action.
5. **Write the error states.** What happened in plain words, what the user can do, and a retry. Keep what the user typed. Field errors sit at the field. Signal: no error text contains a status code or stops without a next step.
6. **Cover saving.** The control shows pending, then success. Prefer an undo over a confirmation where the action can be reversed. Signal: each mutation has pending, success and failure rows.
7. **Force every state in the browser.** Throttle the network, return an empty list, fail the request. Signal: one screenshot per matrix cell.
8. **Hand the success state to break-ui** for long names, 0, 1 and 1,000 items.

## Rules & Constraints

- **Never** show a blank region while data loads or when there is none.
- **Never** use a full-page spinner where the layout is known. Use a skeleton.
- **Never** show a skeleton whose size differs from the loaded content.
- **Never** discard the user's input on an error.
- **Never** show an empty state without a next action.
- **Never** show an error by colour alone, or a raw status code or stack trace.
- **Never** leave a wait of more than 10 seconds without progress and a way to leave.
- **Never** animate a skeleton shimmer when reduced motion is on.

## Deliverables

1. The state matrix per data view
2. The copy for every empty and error state
3. The implementation, with one screenshot per cell

# Compose Primitives: reference

## State matrix

Copy this table per component. Delete nothing: write "cannot occur" and the reason.

| State | Carried by | What changes |
| --- | --- | --- |
| Default | — | |
| Hover | `:hover`, inside `@media (hover: hover) and (pointer: fine)` | |
| Focus | `:focus-visible` | A ring of at least 2 px with 3:1 contrast |
| Pressed | `:active` | |
| Disabled | `disabled`, or `aria-disabled` with `data-disabled` | |
| Open / closed | `data-state="open"` / `"closed"` | |
| Selected / checked | `data-state="checked"`, `aria-selected`, `aria-checked` | |
| Invalid | `aria-invalid="true"` | Not colour alone: add an icon or text |
| Loading | `aria-busy="true"`, the control stays the same size | |
| Read-only | `readonly`, `aria-readonly` | |

State layers from Material 3, as an overlay of `currentColor` when no design is given: hover 8%, focus 10%, pressed 10%, dragged 16%.

## Native first

| Need | Native element |
| --- | --- |
| An action | `button` |
| Navigation | `a href` |
| Show and hide one block | `details` with `summary` |
| A simple choice from a list | `select` |
| A modal | `dialog` with `showModal()` |
| On / off | `input type="checkbox"` (add `role="switch"` for a switch) |

Reach for a primitive when the native element cannot be styled or lacks behaviour you need (typeahead, collision-aware positioning, nested menus).

## What a primitive gives you

Radix states five principles: accessible, functional, composable, customizable, interoperable. In practice:

- WAI-ARIA roles and attributes, tested with screen readers
- Keyboard support, focus trapping, scroll lock, collision detection
- One DOM element per part, refs forwarded, event handlers composed
- No styles; state exposed as `data-state`, `data-disabled`, `data-orientation`
- `asChild`, which merges the behaviour onto the element you pass in
- Controlled and uncontrolled APIs; right-to-left support

## Keyboard models (ARIA Authoring Practices)

| Pattern | Keys |
| --- | --- |
| Button | Enter and Space activate |
| Dialog | Tab cycles inside. Esc closes. Focus returns to the trigger |
| Menu | Enter or ↓ opens. ↑ ↓ move. Esc closes. Typing jumps to an item |
| Tabs | One Tab stop. ← → move between tabs. Tab goes into the panel |
| Radio group | One Tab stop. Arrows move and select |
| Combobox | ↓ opens the list. ↑ ↓ move. Enter selects. Esc closes |
| Accordion | Enter or Space toggles a header. Tab moves between headers |
| Tooltip | Appears on focus as well as hover. Esc hides it |

Composite widgets have **one** Tab stop and use the arrow keys inside (roving tabindex).

APG examples are reference designs, not production code, and they do not cover touch.

## Sources

- https://www.radix-ui.com/primitives/docs/overview/introduction
- https://ui.shadcn.com/docs
- https://www.w3.org/WAI/ARIA/apg/patterns/
- Material 3 state layers (hover 0.08, focus 0.10, pressed 0.10, dragged 0.16)

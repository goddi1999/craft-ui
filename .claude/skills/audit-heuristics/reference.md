# Audit Heuristics: reference

Source: Jakob Nielsen, "10 Usability Heuristics for User Interface Design", https://www.nngroup.com/articles/ten-usability-heuristics/. The heuristic names are Nielsen's. The check questions are this skill's wording.

## The ten heuristics

| # | Heuristic | Ask on every step |
| --- | --- | --- |
| 1 | Visibility of system status | Does the user see what is happening within 1 s: loading, saved, selected, where they are? |
| 2 | Match between system and the real world | Are the words the user's words, or internal names (IDs, table names, jargon)? |
| 3 | User control and freedom | Is there an undo, a cancel, a back that works, an Esc that closes? |
| 4 | Consistency and standards | Does the same thing have the same name, place and look everywhere? Does it behave like other products? |
| 5 | Error prevention | Could a constraint, a default or a picker have made this mistake impossible? |
| 6 | Recognition rather than recall | Must the user remember something from an earlier step that could be shown? |
| 7 | Flexibility and efficiency of use | Is there a faster path for frequent users: shortcuts, bulk actions, templates, recents? |
| 8 | Aesthetic and minimalist design | Which elements on this step do not serve the step's goal? |
| 9 | Help users recognize, diagnose and recover from errors | Does the error say what happened, in plain words, and what to do next? |
| 10 | Help and documentation | Is help available at the point of need, and searchable? |

## Severity scale (Nielsen)

| Rating | Meaning | Act |
| --- | --- | --- |
| 0 | Not a usability problem | Nothing |
| 1 | Cosmetic | Fix if time allows |
| 2 | Minor | Low priority |
| 3 | Major | High priority |
| 4 | Catastrophe | Fix before release |

Rate from three factors: **frequency** (how many users meet it), **impact** (can they get past it), **persistence** (does it hit once or every time).

## Findings table

| # | Step | Heuristic | What happens | Evidence | Severity | Why this rating |
| --- | --- | --- | --- | --- | --- | --- |

## Fix table

| Finding | Before | After | Why | Built with |
| --- | --- | --- | --- | --- |

"Built with" names the skill: **design-states** (1, 9), **map-ia** (2, 6), **apply-ux-laws** (4, 8), **compose-primitives** (3, 7), **audit-a11y** (anything on keyboard, focus or contrast).

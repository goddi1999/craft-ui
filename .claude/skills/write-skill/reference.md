# Write Skill: reference

## Worked split decisions

| Skill | Jobs compared | Alone / output / process | Verdict |
| --- | --- | --- | --- |
| `animation-principles` | build a motion · find out why one looks wrong | yes / yes / yes | Split off `animation-diagnosis` |
| `animation-principles` | the 12 principles | no / no / no | Keep: nobody animates with one of them. One reference file |
| `design-review` | list findings in the code · decide where to invest | yes / yes / yes | Split off `refactor-strategy` |
| `design-review` | seven focuses (errors, layers, comments, …) | yes / no / no | Keep: same steps, same table, other checklist. One reference file |
| `commit-message` | write the message · push | no / yes / yes | Keep: pushing is its last step |
| `write-skill` | write · split or prune | yes / no / no | Keep: both end in skills that pass the same test |

The trap is the fourth row: "can be asked for alone" is not enough. Splitting it would give seven skills with the same process, and every change to the process would have to be made seven times.

## Signs of low cohesion

- The description needs "and", "or also" or two unrelated "Use when" parts
- A menu whose options end in different kinds of output
- Steps that begin with "if the user wants X instead"
- The reference file repeats the process, or contradicts it
- Two sections that never change together

## Signs of a split that went too far

- Skills that always run one after the other
- The same step copied into both
- A request that fits both, so that the agent guesses
- A skill that only says "now use that skill"

## Granularity in Matt Pocock's catalogue

| Failure mode | Skill | Mechanism |
| --- | --- | --- |
| Misalignment, scope drift | `/grill-me` | Interview along a design tree, before code |
| Untested code | `/tdd` | Vertical slices; the test fails before the code exists |
| Architectural entropy | `/improve-codebase-architecture` | Find shallow modules, deepen the interfaces |

None of them is "write good code". Each names one way in which agents reliably fail.

## Folder

```
<skills folder>/
└── <skill-name>/          # the command
    ├── SKILL.md           # required: steps and guardrails
    ├── reference.md       # optional: loaded when a step asks for it; a speaking name is better
    ├── scripts/           # optional
    └── agents/openai.yaml # only where the repo uses it: display name and short description
```

Project facts stay outside: `CONTEXT.md` for the vocabulary, `docs/adr/` for decisions.

## A check that works

- ❌ "Write a clear summary of the change."
- ✅ "Run the type check. Do not go on until it passes."
- ✅ "Write the failing test first. Show the failure before implementing."

## Sources

- `github.com/mattpocock/skills`: the catalogue and the open folder standard
- Matt Pocock's `writing-for-agents` and `writing-great-skills`

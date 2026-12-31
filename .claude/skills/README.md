# Agents

Cursor/agent skills for this repo live in this folder. Each skill is one folder: `SKILL.md` (required), optional reference files for depth.

Authoring rules: [`write-skill`](./write-skill/SKILL.md) — one failure mode, short trigger descriptions, progressive disclosure.

Pinned upstream skills (hashes): [`skills-lock.json`](../../skills-lock.json).

## All skills

| Skill                                                                | What it does                                                                     | When to use                                                          |
| -------------------------------------------------------------------- | -------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| [`animation-diagnosis`](./animation-diagnosis/SKILL.md) | Finds why an existing animation looks wrong and proves the fix on its frames | Motion looks stiff, floaty or robotic; animation critique |
| [`animation-principles`](./animation-principles/SKILL.md) | Builds expressive motion with the 12 principles of animation | Animating characters, logos, motion graphics, 2D/3D scenes |
| [`audit-data`](./audit-data/SKILL.md)                         | Keeps audit events on the DSGVO allowlist; blocks free-text PII                  | Writing or changing audit triggers, payloads, retention, or audit UI |
| [`clean-code`](./clean-code/SKILL.md)                         | Places and shapes React/TS under `src/` (folders, barrels, naming, JSX)          | Adding, moving, or refactoring modules/components                    |
| [`code-review`](./code-review/SKILL.md)                       | Two-axis review of a diff: Standards vs Spec (parallel sub-agents)               | Reviewing a branch/PR/WIP — “review since \<fixed-point\>”           |
| [`commit-message`](./commit-message/SKILL.md)                 | Writes WQ Problem/Decision/Changes/Impact commit messages                        | Creating commits or drafting commit messages                         |
| [`design-review`](./design-review/SKILL.md) | One design focus per pass, findings table with concrete fixes | Design/architecture review of a linked folder or module |
| [`diagram-codebase`](./diagram-codebase/SKILL.md)             | Evidence-backed Mermaid flowchart / sequence / state / ER from a folder          | Diagram, map, or explain architecture of a repo or service           |
| [`explain-simply`](./explain-simply/SKILL.md)                 | Beginner-English breakdown: what / why / how / pros / cons                       | “Explain X”, “break down X”, “what is X”                             |
| [`feature-layers`](./feature-layers/SKILL.md)                 | Enforces Component → Hook → API → types; no Supabase in UI                       | Structuring a feature or wiring data flow                            |
| [`form-validation`](./form-validation/SKILL.md)               | Wires submit forms with RHF + Zod + resolvers                                    | Collecting and submitting validated input                            |
| [`github-ci`](./github-ci/SKILL.md)                           | Authors WQ GitHub Actions with stable aggregator required checks                 | Creating/editing `.github/workflows` CI (app/libs/workers/sql)       |
| [`grilling`](./grilling/SKILL.md)                             | Design-tree interview until assumptions are settled                              | Stress-testing a plan/decision (“grill me”) before coding            |
| [`hig-card-thumbnail-svg`](./hig-card-thumbnail-svg/SKILL.md) | Builds an Apple-HIG 1024×576 card thumbnail SVG (lucide + WQ color)              | Generating game/card thumbnail SVGs                                  |
| [`hig-feedback-prompts`](./hig-feedback-prompts/SKILL.md)     | Times rating/feedback/permission prompts after value, never mid-task             | Adding a rate-us, survey, feedback entry, or permission request      |
| [`hig-first-run`](./hig-first-run/SKILL.md)                   | Launch straight to content: no sign-up wall, tutorials, or blank spinner         | App entry, first-run, onboarding, or loading states                  |
| [`hig-layout-hierarchy`](./hig-layout-hierarchy/SKILL.md)     | One reading order: rank, group, progressively disclose                           | Laying out or reviewing a flat/crowded screen                        |
| [`hig-modality`](./hig-modality/SKILL.md)                     | Picks push vs sheet vs alert vs popover vs full-screen; one clear exit           | Adding a dialog, drawer, sheet, confirmation, or new screen          |
| [`hig-navigation`](./hig-navigation/SKILL.md)                 | Tab bar vs stack vs sidebar/split view from structure; honest back               | Adding sections, routes, tab bar, sidebar, back, or breadcrumbs      |
| [`hig-search`](./hig-search/SKILL.md)                         | Progressive search: pre-typing state, live filtering, scopes, useful empties     | Adding or reviewing a search field, filter bar, or results list      |
| [`react-state`](./react-state/SKILL.md)                       | Named-problem hooks; server data via `useQuery`, not hand-rolled fetch; MD first | Adding state, effects, custom hooks, or TanStack Query               |
| [`implement`](./implement/SKILL.md)                           | Implements work from a spec or tickets (user-invoked)                            | After a spec/tickets exist and you want code                         |
| [`lexical-technical`](./lexical-technical/SKILL.md)           | Lexical + React/Vite/TS/Supabase editor guidance                                 | Building or changing rich-text editors, plugins, persistence         |
| [`pytest`](./pytest/SKILL.md)                                 | Worker pytest for contracts, boundaries, failure modes (CI-safe, no live LLMs)   | Adding or changing `*-worker/**/app/tests`                           |
| [`python-clean-code`](./python-clean-code/SKILL.md)           | Pure function → module → class in WQ Python workers                              | Writing or reviewing FastAPI, workers, or scripts                    |
| [`readme`](./readme/SKILL.md)                                 | Generates/audits READMEs with a workflow-first skeleton                          | Writing or reviewing repository/package README docs                  |
| [`refactor-strategy`](./refactor-strategy/SKILL.md) | Decides where design effort pays off and what to leave alone | Where to start refactoring; general architecture advice |
| [`shadcn-components`](./shadcn-components/SKILL.md)           | Builds reusable UI like shadcn (composition, variants, `cn`)                     | Adding/refactoring `components/ui` or shared composables             |
| [`supabase-schema`](./supabase-schema/SKILL.md)               | Writes Supabase migrations with RLS and tenant isolation                         | Changing schema, policies, RPCs, or storage rules                    |
| [`teach`](./teach/SKILL.md)                                   | Multi-session teaching with knowledge → practice → wisdom (user-invoked)         | User asks to learn a concept in this workspace                       |
| [`to-spec`](./to-spec/SKILL.md)                               | Synthesizes the conversation into a tracker spec (user-invoked)                  | Conversation is ready to become a published spec — no interview      |
| [`to-tickets`](./to-tickets/SKILL.md)                         | Breaks a plan/spec into tracer-bullet tickets with blockers (user-invoked)       | Slicing an agreed plan into implementable tickets                    |
| [`user-story`](./user-story/SKILL.md)                         | Turns a vague idea into a 7-keyword developer-ready spec (user-invoked)          | Raw feature request before coding                                    |
| [`apply-ux-laws`](./apply-ux-laws/SKILL.md) | Picks the 4–7 Laws of UX that matter for one screen and turns them into checks (was `ux-laws`, user-invoked) | Planning or reviewing one screen |
| [`audit-a11y`](./audit-a11y/SKILL.md) | WCAG 2.2 AA audit: scan, keyboard pass, names and roles, measurements, drag alternatives, reduced motion | Accessibility audit or fix; WCAG, ARIA, keyboard, BFSG |
| [`audit-heuristics`](./audit-heuristics/SKILL.md) | Reviews one flow against Nielsen's 10 heuristics with severity 0–4 and a fix each (read-only) | Heuristic evaluation, usability review of a flow |
| [`build-color-tokens`](./build-color-tokens/SKILL.md) | OKLCH ramps and semantic colour roles in background/foreground pairs, contrast measured | Brand colours, a theme, dark mode, a new semantic colour |
| [`compose-primitives`](./compose-primitives/SKILL.md) | Builds a widget on a headless primitive and fills its state matrix and keyboard model | Dropdown, dialog, tabs, select, tooltip; missing states |
| [`design-states`](./design-states/SKILL.md) | Loading, empty, error and success for every data view, each forced in the browser | Any screen that fetches or saves data |
| [`map-ia`](./map-ia/SKILL.md) | Inventory, card sort, text tree and tree-test tasks; primary vs disclosed options | Navigation, menus, sitemap, naming sections |
| [`set-type`](./set-type/SKILL.md) | Body size, line height, line length, one type scale and the typographic details | Hard-to-read text, type scale, typography fixes |
| [`space-on-grid`](./space-on-grid/SKILL.md) | Spacing, sizes, radius and shadows on a 4/8 pt scale; groups tighter inside than outside | Cramped or uneven layout, arbitrary spacing values |
| [`golden-ratio`](./golden-ratio/SKILL.md) | Proportion of a large division (two panes, hero, card shape, image crop): φ or the ratio that fits better | Column widths, aspect ratios, focal point of a picture |
| [`test-with-users`](./test-with-users/SKILL.md) | Plans a 5-user round per role and ranks findings by users affected | Preparing or evaluating a usability test |
| [`tokenize`](./tokenize/SKILL.md) | W3C design tokens in three tiers, built into CSS variables | Setting up or migrating tokens, theming brands or modes |
| [`where-it-breaks`](./where-it-breaks/SKILL.md)               | Lists concrete failure modes + fixes, then a surviving design                    | Critical failure-mode critique of an idea or folder                  |
| [`write-skill`](./write-skill/SKILL.md) | Writes, splits, merges or prunes skills so each does one job | Creating, reviewing or restructuring a skill |
| [`cinetic-studio`](./cinetic-studio/SKILL.md) | Directs, animates, scores and finishes moving text and graphic stories (MIT) | Kinetic type, visual stories, product ads, reviewing an edit |
| [`hyperframes`](./hyperframes/SKILL.md) | Renders HTML to video, frame by frame (Apache 2.0) | Any video from code |
| [`hyperframes-registry`](./hyperframes-registry/SKILL.md) | About 450 ready-made HyperFrames blocks and components | Before building a named effect, title or caption by hand |
| [`motionmaxxing`](./motionmaxxing/SKILL.md) | Directs and builds launch and brand films from one idea (Apache 2.0, bundled parts in its NOTICE) | A launch video or brand film |

## Quick router

| Situation                        | Prefer                                 |
| -------------------------------- | -------------------------------------- |
| Vague idea, need structure       | `user-story` → optional `grilling`     |
| Decisions still open             | `grilling`                             |
| Publish / slice work             | `to-spec` → `to-tickets` → `implement` |
| Feature data flow                | `feature-layers`                       |
| Onboarding / launch / loading    | `hig-first-run`                        |
| Dialog vs sheet vs push          | `hig-modality`                         |
| Tabs / sidebar / back button     | `hig-navigation`                       |
| Search / filter                  | `hig-search`                           |
| Screen feels flat or crowded     | `hig-layout-hierarchy`                 |
| Rate-us / feedback / permissions | `hig-feedback-prompts`                 |
| Where things live / what to call them | `map-ia` → `hig-navigation`        |
| Plan one screen with UX laws     | `apply-ux-laws`                        |
| Type, colour, spacing values     | `set-type`, `build-color-tokens`, `space-on-grid` → `tokenize` |
| Dropdown / dialog / tabs / states of a widget | `compose-primitives`      |
| Loading / empty / error of a data view | `design-states`                  |
| Accessibility, WCAG, keyboard    | `audit-a11y`                           |
| Usability review of a flow       | `audit-heuristics` → `test-with-users` |
| Where a file goes / naming       | `clean-code`                           |
| Reusable button/input/etc.       | `shadcn-components`                    |
| Forms                            | `form-validation`                      |
| Hooks misuse / hand-rolled fetch | `react-state`                          |
| SQL / RLS                        | `supabase-schema`                      |
| Audit payloads                   | `audit-data`                           |
| Python workers                   | `python-clean-code`                    |
| Worker pytest / CI-safe tests    | `pytest`                               |
| Diff review                      | `code-review`                          |
| GitHub Actions / required checks | `github-ci`                            |
| Folder architecture, faults      | `design-review`                        |
| Where to start refactoring       | `refactor-strategy`                    |
| Diagram / visualize a folder     | `diagram-codebase`                     |
| Understand a concept / term      | `explain-simply`                       |
| Will this design die?            | `where-it-breaks`                      |
| Commit text                      | `commit-message`                       |
| Package README                   | `readme`                               |
| Motion looks stiff or floaty     | `animation-diagnosis`                  |
| Animate a character / logo       | `animation-principles`                 |
| Launch video or brand film       | `motionmaxxing`                        |
| Moving text, graphic stories     | `cinetic-studio`                       |
| Video from code, ready-made parts | `hyperframes` + `hyperframes-registry` |
| Writing / splitting a skill      | `write-skill`                          |

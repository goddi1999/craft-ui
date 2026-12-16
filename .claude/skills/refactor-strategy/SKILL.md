---
name: refactor-strategy
description: Decides where design effort in a codebase pays off and what to leave alone. Use when the user asks where to start refactoring, what to invest in next, or for general architecture advice on a domain.
---

# Refactor Strategy

## What It Does

Closes one failure mode: **refactoring effort goes where the code is ugly, not where it costs the most.** It ends in one investment and a list of things not to touch, without line-level findings.

## When to Reach for It

- "Where should we start?", "what should we clean up next?", "is this worth refactoring?"
- General design advice for a whole domain

Concrete faults in a known folder: use **design-review**. Will an idea survive: **where-it-breaks**. How is it built: **diagram-codebase**.

## Prerequisites & Seams

- The folder can be read, with its git history
- What the team plans to build next. Ask once if it is not known; without an answer, say that the advice rests on history alone

## Process

1. **Measure change.** Count commits per file, and files that change together:
   `git log --since="6 months ago" --format= --name-only -- <folder> | grep . | sort | uniq -c | sort -rn | head -20`
   `git log --since="6 months ago" --format=--- --name-only -- <folder>` shows which files share a commit.
   Check: a ranked list, and the pairs that share most commits. With fewer than about 20 commits, take the whole history; if that is still few, say so and let step 4 weigh more.

2. **Measure depth.** For each module compare its interface (exports, parameters, things a caller must know) with what it hides. Skip barrels, types and constants: they have no inside.
   Check: the three deepest and the three shallowest, each with one line of reason. Fewer modules: rank those there are.

3. **Cross them.** Shallow and often changed costs the most. Shallow and never changed costs nothing.
   "Often" means the upper half of the list from step 1.
   Check: every shallow module is marked often or rarely changed.

4. **Look ahead.** Name where the planned work will add complexity next.
   Check: it names a module and the change that will hurt.

5. **Choose one investment**, small enough to run beside normal work: the change, what becomes cheaper, its first PR.
   Check: the gain is shown on one planned change: it touches fewer files, or a caller has to know less, than before.

6. **Say what to leave alone**, and why.
   Check: at least one ugly module is on this list, or say that there is none.

## Rules & Constraints

- **Never** recommend more than one investment.
- **Never** rank by taste, file length or age. Use change and depth.
- **Never** list line-level findings. Hand the chosen module to **design-review**.
- **Never** propose a rewrite without a first step that can ship alone.
- **Never** change code in this skill.

## Deliverables

- Deepest and shallowest modules, where complexity will grow, one investment with its first PR, what not to refactor

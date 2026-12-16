---
name: write-skill
description: Writes, splits, merges or prunes agent skills so that each one does one job. Use when creating, reviewing or restructuring a skill.
---

# Write Skill

## What It Does

Closes one failure mode: **skills that do more than one job.** They trigger at the wrong time, load text nobody needs, and their steps contradict each other.

A prompt asks for an outcome; a skill enforces a **process**. Output may differ every run, the process must not.

## When to Reach for It

- Writing a new skill
- Reviewing, splitting, merging or pruning an existing one
- An agent keeps failing the same way and no skill covers it

**Not** for project docs, ADRs, glossaries or user stories. A skill may produce those; they are not skills.

## Prerequisites & Seams

- The text of the skill and of every skill it names or resembles, read in full
- The skills folder (`.claude/skills/` or `.agents/skills/`) and its README. If a skill of the same name is also installed elsewhere, find out which copy runs
- [reference.md](reference.md): worked split decisions and folder layout. Read it when a verdict in step 2 is unclear

## Process

1. **List the jobs.** One row per thing the skill does, or will do. For an existing skill, go through it section by section, reference files included.

   | Job | Trigger: what the user says | Output | Failure it prevents |
   | --- | --- | --- | --- |

   A section that only holds facts (a template, an example, a list of rules) is not a job. Note which job uses it.
   Check: every section is a job or serves one. A section that does neither is deleted.

2. **Run the cohesion test.** First set aside every job that nobody asks for alone: it is a step and stays. Compare the rest in pairs. Ask three questions:

   1. **Alone?** Would somebody ask for one without the other?
   2. **Different output?** Is the finished result another kind of thing?
   3. **Different process?** Would the steps differ, not only the facts used in them?

   Take the first row that fits:

   | Answers | Verdict |
   | --- | --- |
   | Another skill already does it | **Hand off**: delete it here, name that skill |
   | Yes to all three | **Split**: own skill |
   | Any no | **Keep** in one skill, and name each no. Different facts go to a reference file |

   Check: one verdict with its reason per pair, also when nothing is split. This step runs for every skill, new or old.

3. **Name each failure mode** in one sentence. Check: no "and" that joins two failures.

4. **Check overlap.** Compare the descriptions of all skills, then read the two nearest in full. One of them has the same failure mode: extend it and repeat step 2 on it. Check: the two are named, with the difference.

5. **Choose the invocation.** Explicit command only → `disable-model-invocation: true`. Found by the agent → omit it; its description then costs context on every turn. Check: the choice has a reason.

6. **Write the description.** What it does, then "Use when …", in the words of the user. Check with the **trigger test**: write three requests per skill, and one near miss per neighbour. Each must lead to exactly one skill. Two fit: sharpen the descriptions, or go back to step 2.

7. **Write the process** as a numbered loop. An existing skill that is only a report has none yet: write it, and move the report to a reference file. Check: every step ends in a signal that can be seen: a test, a diff, a file, a picture.

8. **Write the guardrails** as prohibitions ("Never X"), with the destructive commands the agent must not run.

9. **Push depth down.** What the next action does not need → a reference file. Project facts → `CONTEXT.md`. Check: nothing is said in two files. Shared knowledge has one owner, the others link to it.

10. **Prune with the no-op test.** Delete every line that would not change behaviour if it were gone.

11. **Wire it up.** Folder name = command. After a split, each half names the other under "When to Reach for It". Update the README table, its router, and every skill that mentions an old name. Check: search for the old names and open every relative link.

12. **Run it twice** on real input, in fresh agents that have not seen this conversation. Check: same steps, same verdicts. The wording may differ. If you could not run it, say so.

### Sections of a SKILL.md

Frontmatter (`name`, `description`), then: What It Does · When to Reach for It · Prerequisites & Seams · Process · Rules & Constraints · Deliverables.

## Rules & Constraints

- **Never** skip the cohesion test because a skill is short, new or already works.
- **Never** split by length or by topic. A long skill with one job needs a reference file, not a second skill.
- **Never** split off something that cannot be asked for alone.
- **Never** split without wiring the hand-off. Two skills that do not know each other are worse than one.
- **Never** drop a rule during a split. Account for each: moved, merged, or deleted with a reason.
- **Never** explain a concept the model already knows. Name it (**Red-Green-Refactor**, **Tracer Bullet**, **Deep Modules**, **vertical slice**, **seam**).
- **Never** add `disable-model-invocation` to a skill the agent should find by itself.
- **Never** let an interview-style skill ask without a limit per round.

## Deliverables

- The job table and the verdicts, shown to the user
- One folder per job with its `SKILL.md`, and reference files where needed
- README table, router and cross-references up to date
- The results of the trigger test and of the two runs

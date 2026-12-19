---
name: test-with-users
description: Plans a round of usability testing with about five users per role (scenario tasks, a think-aloud script, consent, an observation sheet) and turns the session notes into findings ranked by how many users hit them. Use when the user wants to test a design or prototype with real users, validate a flow, or prepare or evaluate a usability test.
---

# Test with Users

## What It Does

Closes one failure mode: **a "user test" that is a demo followed by "do you like it?"** People are polite, so opinions say little. Here participants get a goal and no help, the observer writes down what they do, and a finding counts by how many of them ran into it.

## When to Reach for It

- "Plan a usability test", "how do I test this prototype with users?", "write tasks for the test", "here are my session notes, what did we learn?"
- After a redesign, before building it out

Use **audit-heuristics** for an expert review without users. Use **map-ia** for the content of a card sort or tree test. Use **personal-data-lifecycle** and **no-pii-leak** for how recordings and notes are stored.

## Prerequisites & Seams

- The thing to test: a prototype, a staging build, or the live product
- Access to real participants. The agent plans and analyses; people run the sessions.
- [reference.md](reference.md): group sizes, the script, the observation sheet and the findings table. Read it before step 1.

## Process

1. **State the question and the roles.** One sentence on what decision the test informs. One row per user role; roles are never mixed. Signal: the question, and a table of role → number of participants (reference.md).
2. **Write three to six scenario tasks.** Each gives a goal and a starting point, uses no word from the interface, and has a success criterion. Signal: a table of task → start → success criterion.
3. **Write the script.** Introduction, consent, think-aloud warm-up, tasks, closing questions (reference.md). Signal: a script the moderator can read aloud.
4. **Pilot once** with someone outside the project and repair the tasks. Signal: what changed after the pilot.
5. **Observe.** One sheet per participant: task, completed (yes / with difficulty / no), what happened, a quote. Signal: one filled sheet per session, handed over by the user.
6. **Synthesize.** Merge the sheets into findings: issue, users affected as "n of N", severity, evidence, fix. Sort by users affected, then severity. Signal: the table, with every finding traced to at least one sheet.
7. **Fix and test again** with new participants. Plan two or three small rounds, not one large one. Signal: the date and the changed tasks of the next round.

## Rules & Constraints

- **Never** play the participants, simulate sessions or invent findings.
- **Never** let the moderator demonstrate, hint or answer "is this right?". Return the question: "What would you expect?"
- **Never** use "would you use this?" or "do you like it?" as evidence. Record behaviour.
- **Never** write percentages from a round of five. Write "4 of 5".
- **Never** record a session without consent that names purpose, storage period and the right to withdraw.
- **Never** claim measured task times or success rates from a qualitative round. Those need about 20 or more users.
- **Never** write an instruction as a task ("Click on Reports").

## Deliverables

1. The test plan: question, roles and numbers, tasks, script
2. An empty observation sheet
3. After the sessions: the findings table and the plan for the next round

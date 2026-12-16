---
name: design-review
description: Reviews existing code in a folder against one design focus (Ousterhout) and returns a findings table with concrete fixes. Use when the user asks for a design or architecture review of a folder or module.
---

# Design Review

## What It Does

Closes one failure mode: **design reviews that stay vague.** One focus per pass, every finding with a place, a quote and a fix. Standard: _A Philosophy of Software Design_ (change amplification, cognitive load, unknown unknowns).

## When to Reach for It

- The user links a folder, module or domain and wants to know what is wrong with its design

"Where should we start?", "what should we leave alone?": use **refactor-strategy**. A diff or PR: **code-review**. An idea that may fail: **where-it-breaks**. Open decisions: **grilling**.

## Prerequisites & Seams

- The linked files can be read; branch or version known
- [focuses.md](focuses.md): one checklist per focus. Read only the chosen section

## Process

1. **Fix the focus** before reading for findings. The user named one: confirm it in a line. Otherwise ask one question, with your recommendation and its reason:
   1 Errors · 2 Conventions · 3 Layers · 4 Comments · 5 Patterns · 6 Encapsulation · 7 Classes or functions · 8 You pick.
   For 8, scan all files, count red flags per focus, and announce the one with the most impact.
   Check: exactly one focus is named.

2. **List the files.** More than 30: batches of about 20, and say which one you are on.
   Check: the list is complete, in reading order.

3. **Read every file** with the checklist of the focus. Note per issue: file, symbol, red flag, quote.
   Check: each file is read, or stands under "Not reviewed" with the reason.

4. **Cluster.** An issue in two or more files is system-wide and ranks above any single one.
   Check: every cluster lists all its files.

5. **Report** in the format below. Offer the next batch or focus in one line; do not start it.
   Check: every row has all its columns, and every quote can be found in the file.

### Report

Impact is high when the issue is system-wide or every change pays for it, medium in one module, otherwise low. Effort: S under an hour, M under a day, L more.

**Verdict.** At most three sentences: the state of this focus, and the one thing to change. Name the branch.

**Findings.** At most ten, highest impact first.

| # | File · symbol | Red flag | Evidence | Before → after | Impact / effort |
| --- | --- | --- | --- | --- | --- |
| 1 | `gameApi.ts · getGame` | Information leakage | Third copy of the column list | Three inline strings → one exported `GAME_SELECT` | High / S |

**Top 3 system-wide simplifications.** Each: the pattern, every file it is in, the one change that removes it everywhere, the principle behind it. Fewer than three exist: list fewer.

**Not reviewed.** Files and reasons, or "none".

## Rules & Constraints

- **Never** review more than one focus per pass.
- **Never** report on a file you did not read. A file outside the folder may serve as evidence once its quoted part is read; it is never the place of a finding.
- **Never** write "consider", "maybe", "could" or "in several places". Name the places and the change.
- **Never** propose a fix that is larger than one PR, or whose gain does not fit in one sentence.
- **Never** list formatting or import order, unless the focus is Conventions.
- **Never** accept "it works" as a defence. Working code that adds complexity is a finding.
- **Never** change code in this skill. The review ends with the report.
- `CONTEXT.md` names review dimensions, such as roles or access rules: add them to each finding they touch.

## Deliverables

- Verdict, findings table, up to three simplifications, the "Not reviewed" list

---
name: audit-heuristics
description: Reviews one user flow against Nielsen's 10 usability heuristics and returns a findings table with a severity from 0 to 4 and a fix per finding, without editing code. Use when the user asks for a heuristic evaluation, a usability review, or what is wrong with a flow.
---

# Audit Heuristics

## What It Does

Closes one failure mode: **a usability review that is a list of opinions.** "The page feels cluttered" cannot be ranked or fixed. Here every finding names a heuristic, shows evidence, and gets a severity, so the worst problem is fixed first.

## When to Reach for It

- "Do a heuristic evaluation of the checkout", "review the usability of this flow", "what is wrong with onboarding?"
- Before a round of user tests, to remove the problems an expert can already see

Use **apply-ux-laws** to plan one screen before building it. Use **audit-a11y** for WCAG, keyboard and screen readers. Use **design-review** for code structure. Use **test-with-users** when real users should find the problems: this review does not replace them.

## Prerequisites & Seams

- One flow with a start and a goal, reachable in the browser pane or readable as code or screenshots
- [reference.md](reference.md): the ten heuristics with their check questions, the severity scale and the report tables. Read it before step 3.

## Process

1. **Fix the flow.** Write one sentence: "As a `<role>`, from `<start>` to `<goal>`." List the steps. Signal: the sentence and a numbered step list.
2. **Walk it.** Open each step. Also walk one error path (wrong input, failed request) and one empty path (no data yet). Signal: one screenshot or `file:line` per step.
3. **Check all ten heuristics, in order, on every step.** Record each violation as one row. A heuristic with no violation gets a row that says "no finding". Signal: the table has at least ten rows and none is skipped.
4. **Rate severity 0–4** from frequency, impact and persistence (reference.md). Signal: every finding has one number and the reason for it.
5. **Write a fix for every finding rated 2 or higher**, as Before / After / Why, and name the skill that builds it. Signal: no row rated 2+ has an empty fix.
6. **Report** sorted by severity, the top three first.

## Rules & Constraints

- **Never** edit code or files. This skill reports.
- **Never** report a finding without evidence: a screenshot, a quote from the screen, or `file:line`.
- **Never** rate severity by how it looks. Rate by what it costs the user's task.
- **Never** file an accessibility failure here. Hand it to **audit-a11y** with the step it occurred on.
- **Never** call the result "tested". It is an expert review. Say so in the report.

## Deliverables

1. The flow sentence and step list
2. The findings table, sorted by severity
3. Before / After / Why for every finding rated 2+, each with the skill that builds the fix

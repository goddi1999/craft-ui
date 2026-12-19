---
name: map-ia
description: Works out how a product's content is grouped and labelled across screens, from a content inventory through a card sort to a text tree with tree-test tasks, and which options move behind an advanced step. Use when deciding what goes where in menus, a settings area or a sitemap, when users cannot find things, or when naming sections. Not for the container (tab bar or sidebar) or the order within one screen.
---

# Map IA

## What It Does

Closes one failure mode: **a structure that mirrors how the team thinks.** Menus follow the database tables or the org chart, and labels use internal names, so users look in the wrong place. Here the structure starts from the users' words, is written as a plain text tree, and gets findability tasks before anyone builds a menu.

## When to Reach for It

- "Restructure the navigation", "users cannot find the export", "what should we call this section?", "plan the sitemap", "the settings page has too many options"
- A product that has grown by adding one menu entry per feature

Use **hig-navigation** to pick the container (tab bar, stack, sidebar) once the tree exists. Use **hig-layout-hierarchy** for the reading order of one screen. Use **hig-search** for search. Use **test-with-users** to plan and moderate the sessions with real people.

## Prerequisites & Seams

- The current routes and navigation code, or a list of features
- Any material in the users' own words: support requests, interview notes, search logs
- [reference.md](reference.md): card sort and tree test compared, task writing, the tree template. Read it before step 2.

## Process

1. **Take inventory.** List every destination and every feature a user can reach. Signal: a flat, numbered list.
2. **Collect the users' words.** From existing material; or write an open card sort (cards and instructions, reference.md) for the user to run. Signal: a glossary of user term → internal term, or a card-sort kit ready to run.
3. **Draft the tree** as indented text. Two or three levels deep. Labels in the users' words. Each item in exactly one place. The most used items first or last in their group. Signal: the tree, and every item from step 1 placed or deliberately removed.
4. **Write the tree test.** Eight to ten tasks of the form "Where would you go to …?", none using a word from the labels, each with its expected path. Signal: a table of task → expected path.
5. **Run or walk the test.** With users: record where they click first. Without users: walk each task and note every point where two labels compete. Signal: a success count per task, or the list of competing labels. Mark the tree **tested** or **untested hypothesis**.
6. **Set the disclosure.** On each screen with many options, split them into primary (by frequency or task analysis) and advanced. One reveal step, named for what it reveals. Signal: a primary/advanced list per screen.
7. **Hand the tree to hig-navigation.**

## Rules & Constraints

- **Never** group by database table, team or technical module.
- **Never** use an internal name as a label.
- **Never** put one item in two places. Link across instead.
- **Never** use more than two levels of disclosure.
- **Never** present a tree as validated when no user has tested it.
- **Never** treat "seven plus or minus two" as a hard limit on menu items. It supports grouping, nothing more.
- **Never** invent card-sort or tree-test results.

## Deliverables

1. The inventory and the glossary
2. The tree as indented text, marked tested or untested
3. The tree-test tasks with expected paths, and results where they exist
4. The primary/advanced split per screen

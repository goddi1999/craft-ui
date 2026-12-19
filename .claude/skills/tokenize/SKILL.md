---
name: tokenize
description: Structures design values as W3C design tokens in three tiers (primitive, semantic, component) in a .tokens.json file and builds CSS variables from it. Use when setting up or migrating design tokens, theming several brands or modes from one source, or syncing tokens between a design tool and code.
---

# Tokenize

## What It Does

Closes one failure mode: **the same design value kept in several places.** A colour lives in the CSS, again in the Tailwind theme and again in the design tool, and a rebrand means a search through all of them. Here each value is stored once, components point at a meaning, and code is generated from the file.

## When to Reach for It

- "Set up design tokens", "move our theme to tokens", "we need a second brand", "sync Figma variables with the code"
- A component that points straight at a raw value such as `blue-500`

Use **build-color-tokens** to decide the colour values. Use **space-on-grid** and **set-type** for the spacing and type scales. Use **generate-design-systems** to read the values of an existing website. This skill stores and wires the values; it does not choose them.

## Prerequisites & Seams

- The values to store, already decided
- The build setup of the repo (Tailwind version, CSS entry file)
- [reference.md](reference.md): an example file, the token types and the build wiring. Read it before step 2.
- The current docs of the build tool (Style Dictionary or Terrazzo). Read them before step 6: the config format changes between versions.

## Process

1. **Take inventory.** List where each value lives today and what uses it. Signal: a table of value → location → used by.
2. **Write the primitive tier.** Raw values, named by scale and never by use: `color.blue.500`, `space.4`, `radius.md`, `duration.fast`. Signal: no primitive name contains a role or a component.
3. **Write the semantic tier.** Aliases only, named by meaning: `color.background.surface`, `color.text.muted`. Light and dark, or brand A and brand B, differ only in this tier. Signal: no semantic token holds a raw value.
4. **Add a component tier only where a component differs** from the semantic default, for example `button.primary.background`. Signal: every component token points at a semantic token and is not equal to an existing one.
5. **Validate the file** against the DTCG format (reference.md). Signal: the file parses, every token has `$value`, and every token has a `$type` of its own or from its group.
6. **Build.** Generate CSS custom properties from the file and connect them to the theme (`@theme inline` in Tailwind v4). Signal: the build command exits with 0 and the generated CSS contains the semantic names.
7. **Replace.** Components use semantic or component tokens only. Signal: a search for primitive names in component code returns nothing, and screenshots before and after are the same.

## Rules & Constraints

- **Never** put a raw value in the semantic or component tier.
- **Never** let a component use a primitive token.
- **Never** leave `$type` to be guessed by a tool.
- **Never** create an alias that points back at itself through other aliases.
- **Never** remove or rename a token that is in use. Mark it `$deprecated` and point to its replacement.
- **Never** edit the generated CSS by hand. Change the token file and build again.

## Deliverables

1. The `.tokens.json` file or files, with all tiers
2. The build config and the generated CSS
3. The migration diff, with the search result (0 primitives in components) and the matching screenshots

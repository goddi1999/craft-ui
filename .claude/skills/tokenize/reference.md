# Tokenize: reference

The format is the Design Tokens Format Module of the W3C Design Tokens Community Group. First stable version: 2025.10 (28 October 2025). The spec does not prescribe tiers; it supports them through aliases.

## Example file

`tokens/base.tokens.json`

```json
{
  "color": {
    "$type": "color",
    "blue": {
      "500": { "$value": "oklch(0.62 0.19 262)" },
      "600": { "$value": "oklch(0.53 0.19 262)" }
    },
    "neutral": {
      "50": { "$value": "oklch(0.98 0.005 262)" },
      "900": { "$value": "oklch(0.21 0.01 262)" }
    },
    "background": {
      "surface": { "$value": "{color.neutral.50}", "$description": "Page background" },
      "primary": { "$value": "{color.blue.600}" }
    },
    "text": {
      "default": { "$value": "{color.neutral.900}" }
    }
  },
  "space": {
    "$type": "dimension",
    "2": { "$value": "8px" },
    "4": { "$value": "16px" }
  },
  "duration": {
    "$type": "duration",
    "fast": { "$value": "150ms" }
  },
  "button": {
    "primary": {
      "background": { "$type": "color", "$value": "{color.background.primary}" }
    }
  }
}
```

The colour values above are written as CSS strings to keep the example short. The 2025.10 Color module defines a structured colour value (colour space plus components). Check the module and the build tool's docs for the shape your tool expects.

## Properties

| Property | Rule |
| --- | --- |
| `$value` | Required. An object with `$value` is a token; an object without is a group |
| `$type` | Set on the token or inherited from the nearest group. Tools must not guess it |
| `$description` | Free text |
| `$deprecated` | `true` or a string that names the replacement |
| `$extensions` | Tool data under a reverse-domain key (`com.example.spring`). Unknown keys are kept |
| Names | No `{`, `}` or `.`, and not starting with `$` |
| Alias | `"{group.token}"` for a whole value |

## Types

| Kind | Types |
| --- | --- |
| Primitive | `color`, `dimension` (px, rem), `fontFamily`, `fontWeight` (1–1000 or a name), `duration` (ms, s), `cubicBezier` (four numbers, x within 0–1), `number` |
| Composite | `strokeStyle`, `border`, `transition`, `shadow`, `gradient`, `typography` |

Springs have no type. Store them in `$extensions`.

## Tiers

| Tier | Named by | Holds | Example |
| --- | --- | --- | --- |
| Primitive | scale | raw values | `color.blue.600` |
| Semantic | meaning | aliases to primitives | `color.background.primary` |
| Component | component and part | aliases to semantic tokens, only where they differ | `button.primary.background` |

Themes: one file per mode or brand that overrides semantic tokens only. The primitive file is shared.

## Build wiring

```
*.tokens.json ─▶ Style Dictionary or Terrazzo ─▶ tokens.css (custom properties) ─▶ @theme inline (Tailwind v4) ─▶ components
```

```css
@import "./tokens.css";

@theme inline {
  --color-surface: var(--color-background-surface);
  --color-primary: var(--color-background-primary);
}
```

Keep references in the output (`outputReferences` in Style Dictionary) so a semantic variable still points at its primitive variable in CSS.

## Sources

- https://www.designtokens.org/tr/2025.10/
- https://www.w3.org/community/design-tokens/2025/10/28/design-tokens-specification-reaches-first-stable-version/
- https://styledictionary.com/ and https://terrazzo.app/ for the build config
- https://ui.shadcn.com/docs/theming for `@theme inline`

# Themes

For a dark theme, or any second theme: one that's there already, or one the user
asks for.

## The choice

- **Offer light, dark and "match device",** and start on the device's setting.
  People choose a theme once, for everything they use. [t1]
- **The switch can always go back** to matching the device. Build it from the
  project's own controls, beside its other settings. [t2]

## Colors

- **Soft surfaces, not extremes,** when you choose the values: neither pure
  white nor pure black. A plain white page that's there already isn't a fault by
  itself. [t3]
- **A pair to start from,** when the project has no colors to build on: light
  `#f7f7f5` with text `#24262b`, which is 14.1:1, and dark `#1b1d21` with text
  `#e3e4e6`, which is 13.3:1. [t4]
- **Soft never means faint.** Dark surfaces swallow thin letters, so lesser text
  there keeps a regular weight, even when its contrast passes. When the light
  weight comes from a shared style outside the target, report it with its
  one-line fix. [t5]
- **`prefers-contrast: more`** gets stronger text and edges in a theme you add.
  For one that's there already, suggest it. [t6]
- **A theme that's there already** keeps its values, unless one is the fault you
  diagnosed. [t7]

## Adding a theme

- **Only when asked,** and show options first. When the theme is partly there,
  fill the gaps and keep the rest. [t8]
- **The shared tokens and styles are the target,** since a theme can't work on
  one screen alone. The theme that was there first looks exactly as it did.
  [t9]
- **With no tokens,** add the few variables the theme needs, and no more. [t10]
- **Every screen changes,** so list the main ones and capture each in both
  themes. Check the error, warning and success colors in each. Name every screen
  and state you didn't see. [t11]

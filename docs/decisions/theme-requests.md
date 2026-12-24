---
type: Decision
title: "What a theme request may change"
description: "Asking for a theme makes the shared tokens and styles the target on every screen, while the theme that was there before keeps every value."
tags:
  - colors
  - dark-mode
  - design-tokens
  - permission
  - scope
  - themes
sources:
  - id: skill
    resource: ../../skills/design-pass/SKILL.md
    title: "The skill"
  - id: themes
    resource: ../../skills/design-pass/references/themes.md
    title: "The theme rules"
status: stable
generated: { by: "claude-code/claude-opus-5-6", at: "2026-12-24T16:41:21Z" }
verified: { by: "human:jjloneman", at: "2026-12-24T16:54:34Z" }
---

# What a theme request may change

- A pass may only suggest a change to a shared token, since that reaches other
  screens.
- A theme can't be added that way, because its colors live in those tokens.

## Decision

- **Asking for a theme makes the shared tokens and styles the target**[^skill],
  on every screen.
- **The theme that was there first keeps every value**[^themes].
  - That holds for people whose device asks for more contrast too. The new theme
    gets stronger text and edges for them, and the pass suggests the same for
    the old one.
  - **Rejected: strengthening both themes.** Both dark theme runs in the trial
    did this, but it changes a theme nobody asked to change.
  - **Rejected: no rule on contrast.** The new theme would be harder to read for
    those people.
- **With no tokens,** the pass adds the few variables the theme needs.
- **The report names every screen and state it didn't see,** since all of them
  change.
- **Rejected: suggesting the token changes without making them.** The user asked
  for a theme and would get a list.
- **Rejected: a dark theme for one screen only.** Moving between screens would
  switch from dark to light and back.

## Why

- The owner approved this in the plan on 2026-12-24, and the part on contrast
  the same day, after the review found two rules that clashed.

## Links

- [#9], which added this.

[^skill]:
    [The skill](../../skills/design-pass/SKILL.md), "Rules that settle
    conflicts".

[^themes]:
    [The theme rules](../../skills/design-pass/references/themes.md), "Adding a
    theme".

[#9]: https://github.com/jjloneman/design-pass/issues/9

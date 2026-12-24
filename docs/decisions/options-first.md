---
type: Decision
title: "When a pass shows options before editing"
description: "A pass shows two or three working options first only when asked, for a new theme, or when two good fixes have different structures; anything smaller goes straight to the edit."
tags:
  - figma
  - mockups
  - options
  - passes
  - permission
  - themes
sources:
  - id: options
    resource: ../../skills/design-pass/references/options.md
    title: "The options step"
  - id: skill
    resource: ../../skills/design-pass/SKILL.md
    title: "The skill"
status: stable
generated: { by: "claude-code/claude-opus-5-6", at: "2026-12-24T16:45:18Z" }
verified: { by: "human:jjloneman", at: "2026-12-24T16:54:34Z" }
---

# When a pass shows options before editing

- For a big change, a person can judge a working page better than a description.
- For a small one, options only slow the fix down.

## Decision

- **A pass shows options first in three cases**[^skill]: when the user asks for
  them, for a new theme, and when two good fixes have different structures.
  - Unless the user asks, it never does for wording, spacing or a small fix.
- **Each option is a standalone page in the temporary folder**[^options], so the
  project doesn't change until the user picks.
- **With nobody to answer,** the pass makes the fix its diagnosis recommends,
  and skips a new theme.
  - A request for options means somebody will answer, even in an unattended run,
    so the pass shows them and stops.
- **Rejected: mockups for every change.** The running page is a better test of a
  small edit.
- **Rejected: requiring Figma.** Many projects have no files there, and a second
  copy of a design drifts from the code. Files a project has are read as a
  reference.

## Why

- The owner approved this in the plan on 2026-12-24, and the part on requests in
  an unattended run the same day, after the review.

## Links

- [#9], which added this.

[^options]: [The options step](../../skills/design-pass/references/options.md).

[^skill]:
    [The skill](../../skills/design-pass/SKILL.md), "Options, themes and
    motion".

[#9]: https://github.com/jjloneman/design-pass/issues/9

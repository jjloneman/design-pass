---
type: Decision
title: "When a pass may add motion"
description: "Only `polish` and `bolder` may add motion, and only a small transition for feedback or a change of state that people would miss, named in the diagnosis first."
tags:
  - animation
  - motion
  - over-editing
  - passes
  - permission
  - transitions
sources:
  - id: skill
    resource: ../../skills/design-pass/SKILL.md
    title: "The skill"
status: stable
generated: { by: "claude-code/claude-opus-5-6", at: "2026-12-24T14:20:58Z" }
verified: { by: "human:jjloneman", at: "2026-12-24T16:54:34Z" }
---

# When a pass may add motion

- The first version told every pass to add no motion.
- Some screens change without showing it, such as a row that moves or a note
  that opens far from the button that opened it.

## Decision

- **Only `polish` and `bolder` may add motion**[^skill], and only a small
  transition that shows feedback or a change of state.
  - The diagnosis names it first. The fault it answers is a change people would
    miss, so a sound screen gains none.
- **Added motion obeys `prefers-reduced-motion`,** as motion that's already
  there does.
- **`quieter` and `polish` still shorten or remove motion.**
- **Rejected: adding none at all,** the first rule. It keeps edits smallest, but
  leaves a pass unable to fix a change nobody notices.
- **Rejected: a full animation pass.** Motion for its own sake is a new look,
  which this skill doesn't make.

## Why

- The owner approved this in the plan on 2026-12-24.

## Links

- [#9], which added this.

[^skill]:
    [The skill](../../skills/design-pass/SKILL.md), "Options, themes and
    motion".

[#9]: https://github.com/jjloneman/design-pass/issues/9

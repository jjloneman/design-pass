---
type: Decision
title: "When a sign of generic design may be removed"
description: "A sign of generic design already in the target is fixed without a second yes only when it causes the fault the user described; any other is named and left until they agree."
tags:
  - defaults
  - impeccable
  - over-editing
  - passes
  - permission
  - trials
sources:
  - id: floor
    resource: ../../skills/design-pass/references/floor.md
    title: "The floor"
  - id: skill
    resource: ../../skills/design-pass/SKILL.md
    title: "The skill"
status: stable
generated: { by: "claude-code/claude-opus-5-6", at: "2026-12-23T15:43:05Z" }
verified: { by: "human:jjloneman", at: "2026-12-24T00:20:04Z" }
---

# When a sign of generic design may be removed

- The skill lists habits that make a page look generic, such as a row of
  matching cards or text filled with a gradient[^floor].
- A project may have chosen one on purpose, so removing it can be a redesign
  nobody asked for.

## Decision

- **No pass adds one.**
- **One already in the target is fixed at once when it causes the fault the user
  described**, since their request is the yes[^skill].
- **Any other is named, and removed only with a yes.**
- **Rejected: always asking first,** the first plan's rule. In the first trial
  it made the skill leave the main fault it had been asked to fix.
- **Rejected: removing some on sight,** as Impeccable does. It would change
  things the user didn't mention.

## Why

- The owner chose this on 2026-12-23, after the first trial.
- It keeps the user's own words as the limit on what changes.

## Links

- [#1], which ran the trials.

[^floor]:
    [The floor](../../skills/design-pass/references/floor.md), "Signs of generic
    design".

[^skill]:
    [The skill](../../skills/design-pass/SKILL.md), "Rules that settle
    conflicts".

[#1]: https://github.com/jjloneman/design-pass/issues/1

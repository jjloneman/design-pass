---
type: Decision
title: "How far a pass goes on errors and undo"
description: "Every pass asks what can go wrong in its target, but only `clarify` and `polish` fix what they find, and anything that needs server work is suggested rather than faked."
tags:
  - error-states
  - forms
  - passes
  - scope
  - undo
sources:
  - id: errors
    resource: ../../skills/design-pass/references/errors.md
    title: "The error rules"
  - id: skill
    resource: ../../skills/design-pass/SKILL.md
    title: "The skill"
status: stable
generated: { by: "claude-code/claude-opus-5-6", at: "2026-12-23T17:13:46Z" }
verified: { by: "human:jjloneman", at: "2026-12-24T16:54:34Z" }
---

# How far a pass goes on errors and undo

- Error states get missed because nobody looks at them, and few requests mention
  them.
- Fixing them on every pass would let a color change rewrite error handling
  nobody asked about.

## Decision

- **Every pass asks what can go wrong in its target,** and reports each state
  that's missing, broken or that it didn't see[^skill].
- **Only `clarify` and `polish` fix those faults.** Any other pass names them,
  unless one is the fault the user described.
- **Undo, drafts or retries that need server work are suggested,** with the
  reason, and never faked in the interface[^errors].
- **Rejected: a separate errors pass.** It's simpler, but would run only when
  someone remembers to ask, which is how error states get missed now.
- **Rejected: checking only the states the target already has.** A missing state
  is often the fault.
- **Rejected: every pass fixing them.** It widens every request.

## Why

- The owner approved this in the plan on 2026-12-23.
- Reporting costs little and changes nothing, so it's safe on every pass.

## Links

- [#2], which added the rules.

[^errors]:
    [The error rules](../../skills/design-pass/references/errors.md), "Stay
    honest".

[^skill]: [The skill](../../skills/design-pass/SKILL.md), "What can go wrong".

[#2]: https://github.com/jjloneman/design-pass/issues/2

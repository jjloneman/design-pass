---
type: Decision
title: "Which words name a pass"
description: "A request's leading words are passes only while each is exactly a pass name, and when such a name could belong to the target, as in `quieter review cards`, the skill asks instead of guessing."
tags:
  - arguments
  - parsing
  - passes
  - permission
  - slash-command
sources:
  - id: skill
    resource: ../../skills/design-pass/SKILL.md
    title: "The skill"
status: stable
generated: { by: "claude-code/claude-opus-5-6", at: "2026-12-23T15:43:05Z" }
verified: { by: "human:jjloneman", at: "2026-12-23T16:11:51Z" }
---

# Which words name a pass

- `/design-pass [pass] [target]` takes plain words, so a pass name and the start
  of a target can look the same.
- `quieter review cards` could mean two passes on the cards, or one pass on the
  review cards.

## Decision

- **Words count as passes from the start of the request**, while each one is
  exactly the name of a pass, or of one the skill lacks[^skill].
  - The rest is the target, so `layout.tsx` alone names no pass.
- **When a pass name could belong to the target, the skill asks.**
  - **Rejected: always reading a leading pass name as a pass,** the first plan's
    rule. It would run a pass nobody asked for on part of the target's name.
- **A pass the skill lacks isn't swapped for another.** It says so, then runs
  any other pass named, or stops.

## Why

- One question costs less than undoing the wrong pass.
- The skill's whole promise is changing only what was asked for.

## Links

- [#1], whose review settled this.

[^skill]: [The skill](../../skills/design-pass/SKILL.md), "Read the request".

[#1]: https://github.com/jjloneman/design-pass/issues/1

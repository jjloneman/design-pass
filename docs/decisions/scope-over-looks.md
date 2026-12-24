---
type: Decision
title: "The skill ships for staying in its target"
description: "The skill is offered for keeping an edit inside the part of the page the user named, not for better-looking results, since three trials showed the first and not the second."
tags:
  - acceptance-bar
  - blind-comparison
  - over-editing
  - scope
  - trials
sources:
  - id: skill
    resource: ../../skills/design-pass/SKILL.md
    title: "The skill"
status: stable
generated: { by: "claude-code/claude-opus-5-6", at: "2026-12-23T15:43:05Z" }
verified: { by: "human:jjloneman", at: "2026-12-24T16:54:34Z" }
---

# The skill ships for staying in its target

- The plan set a bar before the first trial: a blind judge had to prefer the
  skill's version in at least 3 of every 4 pairs.
- Three trials in December 2026 missed it: 0 of 4, 2 of 8 and 2 of 4.
- The same trials counted edits outside the target: none in 20 runs with the
  skill, and 6 in 20 runs without it.

## Decision

- **The skill ships for keeping an edit inside its target**[^skill], and the bar
  on looks is dropped.
- **The README says so first,** and gives all three results.
- **Nothing here claims better-looking designs** until a trial shows them.
- **Rejected: closing the issue and shipping nothing.** It would suit someone
  who mainly wanted better-looking designs, but it throws away the part that
  worked.

## Why

- The owner chose this on 2026-12-23, after judging the third trial.
- **What isn't known:** a one-line instruction to stay inside the target might
  give most of the benefit. That wasn't tested.

## Links

- [#1], with the trials' method and results.

[^skill]: [The skill](../../skills/design-pass/SKILL.md), "Principles".

[#1]: https://github.com/jjloneman/design-pass/issues/1

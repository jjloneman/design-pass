---
type: Decision
title: "Which rules the skill leaves out"
description: "A rule stays out of the skill when Claude already follows it without the skill, as practice runs showed for mixed icons, slow motion and three other faults."
tags:
  - baseline
  - context-size
  - evidence
  - over-editing
  - research
  - trials
sources:
  - id: skill
    resource: ../../skills/design-pass/SKILL.md
    title: "The skill"
status: stable
generated: { by: "claude-code/claude-opus-5-6", at: "2026-12-24T16:41:21Z" }
verified: { by: "human:jjloneman", at: "2026-12-24T16:54:34Z" }
---

# Which rules the skill leaves out

- The plan for [#9] had rules on mixed icon sets, icon labels, how long motion
  lasts, and telling things apart on a dark page.
- Before any was written, Claude Opus 5.6 polished a made-up screen with those
  faults 12 times without the skill, in three rounds, some of them harder to
  spot each time.

| Planted fault                                   | Fixed without the skill |
| ----------------------------------------------- | ----------------------- |
| two icon sets mixed                             | 12 of 12                |
| a status too faint to read                      | 12 of 12                |
| a slow transition                               | 12 of 12                |
| a dialog that blends into a dark page           | 12 of 12                |
| a button with only an icon                      | 12 of 12                |
| thin gray on pure black, on one screen          | 8 of 8                  |
| thin gray on pure black, in the shared style    | 0 of 4                  |
| a theme switch with no way back to the device's | 0 of 12                 |

## Decision

- **A rule stays out when Claude already follows it without the skill.** So the
  first five faults have no rule of their own[^skill].
- **The rules on the last two stay.** Both faults were in shared code, which the
  skill mostly reports rather than changes.
  - The rule on thin gray text covers the sixth fault too, since one rule holds
    both cases.
- **Rejected: keeping every planned rule.** Each one takes up room in a pass and
  may bring edits nobody needed, for no gain seen in practice.
- **Rejected: a trial on the two faults Claude missed.** That would be choosing
  the test after seeing the answers.

## Why

- The owner chose this on 2026-12-24, after seeing the practice results.
- **What isn't known:** this was one small app, one model and one request. A
  weaker model might need the rules that were left out.

## Links

- [#9], with the plan and the trial.

[^skill]:
    [The skill](../../skills/design-pass/SKILL.md), "Options, themes and
    motion".

[#9]: https://github.com/jjloneman/design-pass/issues/9

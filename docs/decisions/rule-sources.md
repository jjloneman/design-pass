---
type: Decision
title: "Where the skill's rules come from"
description: "Every rule this project adds ends with an ID, and one file lists each ID's source, how strong it is and when it was last read, so advice rests on named guidance without loading links into a pass."
tags:
  - citations
  - copyright
  - evidence
  - licensing
  - research
  - usability
sources:
  - id: evidence
    resource: ../../skills/design-pass/references/evidence.md
    title: "The evidence file"
  - id: evidence-check
    resource: ../../scripts/check-evidence.ts
    title: "The evidence check"
  - id: sources-file
    resource: ../../sources.json
    title: "What each file draws on"
status: stable
generated: { by: "claude-code/claude-opus-5-6", at: "2026-12-23T17:13:46Z" }
verified: { by: "human:jjloneman", at: "2026-12-24T00:20:04Z" }
---

# Where the skill's rules come from

- The first version's advice was adapted from one project, Impeccable.
- The rules added since come from standards bodies, government design systems
  and usability research, which differ in how strong they are.

## Decision

- **Each added rule ends with an ID,** such as `[c3]`, and `evidence.md` lists
  the source behind it[^evidence].
  - A pass doesn't load that file. It's for when someone asks why, or two rules
    disagree.
- **Each source has a label:** Tested, Standard, Advice or Ours. Ours is this
  project's own judgment, and needs no link.
- **When sources disagree,** the order is the law and WCAG 2.2 AA, the project's
  own design system, research that fits, platform convention, then taste.
- **Rules are in our own words,** and `sources.json` marks a file that draws on
  nothing in Impeccable as original[^sources-file].
- **A script checks that every rule and source match,** and warns about a source
  last read over 90 days ago[^evidence-check].
  - **A person approves each rule change.** Nothing rewrites one by itself.
- **Rejected: a large copied library.** It goes stale, fills the context and
  raises reuse problems.
- **Rejected: looking sources up on every run.** It's slow, differs each time,
  and some sites forbid automated access.
- **Rejected: a link beside every rule.** It's easier to check, but every pass
  would pay for links it rarely needs.

## Why

- The owner approved this in the plan on 2026-12-23.
- A label lets a reader give a formal standard more weight than an opinion.

## Links

- [#2], which added the rules.

[^evidence]:
    [The evidence file](../../skills/design-pass/references/evidence.md).

[^evidence-check]: [The evidence check](../../scripts/check-evidence.ts).

[^sources-file]: [What each file draws on](../../sources.json), `files`.

[#2]: https://github.com/jjloneman/design-pass/issues/2

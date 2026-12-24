---
type: Decision
title: "When a pass may bring in an icon set or library"
description: "A pass asks before it brings in an icon set, palette or library a project lacks, whether as a package or as copied files, and downloads nothing before the yes."
tags:
  - components
  - dependencies
  - downloads
  - icons
  - licensing
  - permission
sources:
  - id: starting-points
    resource: ../../skills/design-pass/references/starting-points.md
    title: "The starting points"
status: stable
generated: { by: "claude-code/claude-opus-5-6", at: "2026-12-24T15:23:06Z" }
verified: { by: "human:jjloneman", at: "2026-12-24T16:54:34Z" }
---

# When a pass may bring in an icon set or library

- The first wording said to install nothing without a yes, but let a pass copy a
  few icons in as files.
- In the trial for [#9], a request for icons on some buttons led one run to
  download Lucide's files from a public site without asking.

## Decision

- **A pass asks before it brings anything in,** as a package or as copied files,
  and downloads nothing before the yes[^starting-points].
  - A request for icons isn't that yes, since a set is a choice for the whole
    project.
- **With nobody to answer,** it names its pick and leaves it out.
- **Rejected: letting a request for icons cover a few files.** It's quicker, but
  the skill would download from the web without being asked.

## Why

- The owner chose this on 2026-12-24, after seeing that run. The same request,
  run again with the new wording, named Lucide, downloaded nothing and asked.

## Links

- [#9], which added this.

[^starting-points]:
    [The starting points](../../skills/design-pass/references/starting-points.md),
    "Before you pick".

[#9]: https://github.com/jjloneman/design-pass/issues/9

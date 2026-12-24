---
type: Decision
title: "How CI gets Impeccable's files"
description: "CI downloads the one Impeccable commit `sources.json` records and compares the skill's wording with it on every pull request, so copied text can't merge unnoticed."
tags:
  - ci
  - copyright
  - impeccable
  - licensing
  - network
sources:
  - id: fetch-script
    resource: ../../scripts/fetch-upstream.ts
    title: "The download script"
  - id: sources-file
    resource: ../../sources.json
    title: "What each file draws on"
  - id: wording-script
    resource: ../../scripts/check-wording.ts
    title: "The wording check"
status: stable
generated: { by: "claude-code/claude-opus-5-6", at: "2026-12-23T15:56:24Z" }
verified: { by: "human:jjloneman", at: "2026-12-24T00:20:04Z" }
---

# How CI gets Impeccable's files

- The skill adapts ideas from Impeccable, in its own words. A script compares
  the two and lists any five words in a row they share[^wording-script].
- That needs Impeccable's files, which this repo doesn't hold.

## Decision

- **The `📜 Wording` job downloads them on every pull request**[^fetch-script].
  - It gets only the commit `sources.json` records[^sources-file], which took
    1.9 seconds and 13 megabytes on 2026-12-23.
  - It checks out no files, and never runs anything it downloaded.
- **`pnpm check:wording` does the same locally,** and keeps the copy in
  `.impeccable/`, which git ignores, so only the first run needs the network.
- **The job is a required check.** If Impeccable's repo disappears or GitHub
  fails, merges wait until that's fixed.
- **Rejected: a local step only,** since copied wording could then pass CI.
- **Rejected: committing fingerprints of Impeccable's text.** They'd work
  offline, but add a generated file to rebuild with each update.

## Why

- The owner chose this on 2026-12-23.
- The check is what backs the claim that the text is written fresh, so it
  shouldn't depend on someone remembering it.

## Links

- [#4], which added the job.
- [#1], which wrote the check.

[^fetch-script]: [The download script](../../scripts/fetch-upstream.ts).

[^sources-file]: [What each file draws on](../../sources.json), `upstream`.

[^wording-script]: [The wording check](../../scripts/check-wording.ts).

[#1]: https://github.com/jjloneman/design-pass/issues/1
[#4]: https://github.com/jjloneman/design-pass/issues/4

---
type: Decision
title: "What a release means here"
description: "A release is a version, a changelog entry, a git tag and a GitHub Release, made by merging one version pull request the owner approves, with nothing published to npm."
tags:
  - changelog
  - changesets
  - git-tags
  - github-releases
  - jj-kit
  - semver
sources:
  - id: changesets-private
    resource: https://github.com/changesets/changesets/blob/main/docs/guide/beyond-npm.md
    title: "Changesets, beyond npm"
  - id: release-workflow
    resource: ../../.github/workflows/release.yml
    title: "The release workflow"
status: stable
generated: { by: "claude-code/claude-opus-5-6", at: "2026-12-23T16:11:27Z" }
verified: { by: "human:jjloneman", at: "2026-12-23T16:11:51Z" }
---

# What a release means here

- People install the skill by cloning the repo, so there's no package to
  publish.
- They still need to see what changed, and to go back to a version that worked.

## Decision

- **A release is a version, a `CHANGELOG.md` entry, a git tag such as `v0.1.0`
  and a GitHub Release.** Nothing goes to npm.
  - `package.json` is private, and Changesets versions and tags a private
    package when its config says to[^changesets-private].
- **Every pull request adds a changeset**, an empty one when nothing a user of
  the skill would notice changes.
- **Merging to `main` opens or updates one version pull request**, and merging
  that one makes the release[^release-workflow].
  - The owner first approves its waiting workflow runs on GitHub, then the pull
    request itself; `🔏 Owner approval` fails until then.
- **While the version is `0.x`,** a new pass, a changed rule or a new way to
  call the skill is a minor, and anything smaller is a patch.
- **jj-kit's `pack-release` stays, though nothing is packed,** since
  `version-or-release` needs its answer on what to do next.
- **Rejected: attaching a zip of the skill to each release.** People could
  upload it to claude.ai without cloning the repo. But claude.ai rejects a skill
  that has the `argument-hint` line, according to
  [Claude Code's docs](https://code.claude.com/docs/en/skills#using-skill-frontmatter-outside-claude-code),
  so each release would need a script to remove it first. The README says how to
  do that by hand, and a zip can be added later.
- **Rejected: no releases,** which leaves no way to tell what changed.

## Why

- The owner chose this on 2026-12-23.
- Approving each release keeps the owner in charge of what ships.

## Links

- [#4], which set releases up.

[^changesets-private]:
    [Changesets, beyond npm](https://github.com/changesets/changesets/blob/main/docs/guide/beyond-npm.md).

[^release-workflow]:
    [The release workflow](../../.github/workflows/release.yml).

[#4]: https://github.com/jjloneman/design-pass/issues/4

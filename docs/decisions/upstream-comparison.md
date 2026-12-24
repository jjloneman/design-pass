---
type: Decision
title: "How the skill hears about newer Impeccable releases"
description: "Once a month a workflow compares the Impeccable files the skill draws on with the newest finished release, and keeps one issue listing what changed; a person decides what to take."
tags:
  - ci
  - dependencies
  - github-releases
  - impeccable
  - network
  - schedule
sources:
  - id: compare-script
    resource: ../../scripts/compare-upstream.ts
    title: "The comparison"
  - id: github-schedule
    resource: https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule
    title: "GitHub, the schedule event"
  - id: issue-script
    resource: ../../scripts/upstream-issue.ts
    title: "The issue it keeps"
  - id: upstream-workflow
    resource: ../../.github/workflows/upstream.yml
    title: "The workflow"
  - id: wording-script
    resource: ../../scripts/check-wording.ts
    title: "The rule for what differs"
status: stable
generated: { by: "claude-code/claude-opus-5-6", at: "2026-12-24T12:45:11Z" }
verified: { by: "human:jjloneman", at: "2026-12-24T12:52:49Z" }
---

# How the skill hears about newer Impeccable releases

- The skill adapts files from one recorded release of Impeccable, which had 29
  skill releases in the 60 days before 2026-12-23. A useful fix there is easy to
  miss.

## Decision

- **A workflow compares the two on the 1st of each month,** and can be started
  by hand[^upstream-workflow]. It changes nothing in the skill: a person reads
  each change and decides what to take.
- **It compares with the newest finished release,** by version
  number[^compare-script].
  - Impeccable publishes each skill release as a prerelease first, and finishes
    only some.
  - **Rejected: counting prereleases,** since a monthly look needs only what
    Impeccable calls finished.
  - **Rejected: GitHub's "latest release" address.** It covers every product in
    Impeccable's repo, so another tool's release could take its place.
- **It reads file names and hashes from GitHub's API,** and no file's contents.
  - **Rejected: downloading the release with git,** about 13 megabytes for the
    same hashes.
- **It reports used files that changed or are gone, and new files.** It leaves
  out ignored files, and quotes the deliberate differences, since they're
  written in prose and no script can match a change to one.
  - The wording check applies the same rule, through one
    function[^wording-script].
  - An ignored file that Impeccable moves shows as new, under its new path.
- **It keeps one issue, assigned to the owner**[^issue-script].
  - While the issue is open, its text is replaced when the list changes. It
    closes once nothing differs.
  - Closing it by hand keeps it closed until something else changes. The next
    issue then folds away what the closed one listed.
  - Recording the newer release in `sources.json` is what dismisses a change for
    good.
  - **Rejected: a new issue each month,** since unread ones would pile up with
    mostly the same list.
  - **Rejected: opening the same list again after it was closed,** since a
    change the owner declined would come back every month.
  - **Rejected: closing an open issue once every change left was already in the
    last closed one.** It would also close an issue the owner had reopened, on
    every run. Closing a leftover one by hand is the smaller nuisance.
  - **Rejected: leaving declined changes out of later issues.** Only a closed
    issue would then say they were skipped.
  - **Rejected: a comment or a phone push for each update,** which is noise for
    a monthly report. A push would also need a new secret.

### What to know

- **GitHub turns off a schedule** in a public repo after 60 days with no
  activity[^github-schedule]. Someone then has to turn it on again.
- **A run that couldn't compare fails,** so it never reads as "nothing changed".

## Why

- The owner approved this on 2026-12-24.
- One issue shows whether there's anything to look at, without asking for an
  answer every month.

## Links

- [#5], which added the comparison.
- [#1], which first recorded what each file draws on.

[^compare-script]: [The comparison](../../scripts/compare-upstream.ts).

[^github-schedule]:
    [GitHub, the schedule event](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule).

[^issue-script]: [The issue it keeps](../../scripts/upstream-issue.ts).

[^upstream-workflow]: [The workflow](../../.github/workflows/upstream.yml).

[^wording-script]:
    [The rule for what differs](../../scripts/check-wording.ts),
    `compareSources`.

[#1]: https://github.com/jjloneman/design-pass/issues/1
[#5]: https://github.com/jjloneman/design-pass/issues/5

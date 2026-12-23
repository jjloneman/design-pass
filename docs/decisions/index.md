---
okf_version: "0.3"
---

# Decisions

- [How CI gets Impeccable's files](wording-check.md) - CI downloads the one
  Impeccable commit `sources.json` records and compares the skill's wording with
  it on every pull request, so copied text can't merge unnoticed.
- [The skill ships for staying in its target](scope-over-looks.md) - The skill
  is offered for keeping an edit inside the part of the page the user named, not
  for better-looking results, since three trials showed the first and not the
  second.
- [What a release means here](releases.md) - A release is a version, a changelog
  entry, a git tag and a GitHub Release, made by merging one version pull
  request the owner approves, with nothing published to npm.
- [When a sign of generic design may be removed](generic-design-signs.md) - A
  sign of generic design already in the target is fixed without a second yes
  only when it causes the fault the user described; any other is named and left
  until they agree.
- [Which shared tooling this repo uses](repo-tooling.md) - The repo takes every
  jj-kit and okf-tools setting that fits it, tests with Vitest and runs on Node
  26 only; Markdown wrapping stays out of `skills/`, where it breaks the skill.
- [Which words name a pass](choosing-passes.md) - A request's leading words are
  passes only while each is exactly a pass name, and when such a name could
  belong to the target, as in `quieter review cards`, the skill asks instead of
  guessing.

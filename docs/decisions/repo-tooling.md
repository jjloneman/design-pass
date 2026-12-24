---
type: Decision
title: "Which shared tooling this repo uses"
description: "The repo takes every jj-kit and okf-tools setting that fits it, tests with Vitest and runs on Node 26 only; Markdown wrapping stays out of `skills/`, where it breaks the skill."
tags:
  - coverage
  - dependencies
  - formatting
  - jj-kit
  - markdown
  - node
  - okf-tools
  - vitest
sources:
  - id: format-check
    resource: ../../scripts/check-format.ts
    title: "The format check"
  - id: jj-kit-guide
    resource: https://github.com/jjloneman/jj-kit/blob/main/docs/references/consuming.md
    title: "jj-kit, using the kit in a repo"
  - id: prettier-config
    resource: ../../prettier.config.ts
    title: "The Prettier config"
  - id: vitest-config
    resource: ../../vitest.config.ts
    title: "The Vitest config"
status: stable
generated: { by: "claude-code/claude-opus-5-6", at: "2026-12-23T15:43:05Z" }
verified: { by: "human:jjloneman", at: "2026-12-24T00:20:04Z" }
---

# Which shared tooling this repo uses

- [jj-kit](https://github.com/jjloneman/jj-kit) holds the lint, format, hook and
  CI setup the owner's repos share, and
  [okf-tools](https://github.com/jjloneman/okf-tools) checks these records.
- The owner asked for as many of their recommended settings as possible.

## Decision

- **As of 2026-12-23,** the repo takes every setting that fits, following
  jj-kit's guide[^jj-kit-guide].
- **Nothing in `skills/` depends on any of it,** so a copied skill folder still
  works alone.
- **Markdown wraps at 80 columns, except in `skills/`**[^prettier-config].
  - Wrapping split the one-line `description` and every credit line, and the
    format check reads each as one line[^format-check].
  - **Rejected: no shared settings in `skills/` at all,** since only wrapping
    broke it.
- **Code blocks in Markdown are left as written.** The shared shell formatter
  turned `<clone>` into `< clone >`, which breaks the command.
- **Tests run on Vitest, with coverage held at 100%**[^vitest-config].
  - **Rejected: staying on `node --test`.** It needs no packages, but the shared
    lint settings have a rule against it, and coverage needs separate setup.
- **Node 26 runs everything.**
  - **Rejected: keeping Node 22.18 for the two check scripts.** They pass there,
    but proving it takes another CI job, and only people changing this repo run
    them. Using the skill needs no Node.

### Left out

- **Signing records off from GitHub,** since it needs a GitHub App and secrets.
  - Without it, the `⏳ OKF drafts` status isn't a required check either, or a
    draft the owner chose to leave would block its pull request for good.
- **Copilot's copy of the agent rules,** since the repo has no Copilot file.
- **GitHub's workflow lockfile,** since each action update would need it rebuilt
  by hand until Renovate runs here.
- **Renovate,** until the owner's central runner takes new repos. Updates are by
  hand until then.
- **The settings for published packages, bundlers, zsh and nested `AGENTS.md`
  files,** since the repo has none of those.
- **The dependencies, stars, last-commit and VS Code badges,** which say nothing
  useful about a skill.
- **A test of the release job's install on each pull request,** since a failed
  release job is visible and can be run again.

## Why

- Copied settings drift apart between repos; inherited ones don't.
- Each piece left out has a reason that can stop being true, so it's listed here
  rather than forgotten.

## Links

- [#4], which adopted the tooling.

[^format-check]:
    [The format check](../../scripts/check-format.ts), `CREDIT_LINE` and
    `parseFrontmatter`.

[^jj-kit-guide]:
    [jj-kit, using the kit in a repo](https://github.com/jjloneman/jj-kit/blob/main/docs/references/consuming.md).

[^prettier-config]: [The Prettier config](../../prettier.config.ts).

[^vitest-config]: [The Vitest config](../../vitest.config.ts).

[#4]: https://github.com/jjloneman/design-pass/issues/4

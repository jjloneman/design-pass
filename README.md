# design-pass

<!-- jj-kit-badges:start -->

[![CI](https://img.shields.io/github/actions/workflow/status/jjloneman/design-pass/ci.yml?branch=main&label=CI&logo=githubactions&logoColor=white)](https://github.com/jjloneman/design-pass/actions/workflows/ci.yml)
[![License: Apache-2.0](https://img.shields.io/github/license/jjloneman/design-pass?logo=opensourceinitiative&logoColor=white)](LICENSE)
[![OpenSSF Scorecard](https://img.shields.io/ossf-scorecard/github.com/jjloneman/design-pass?label=OpenSSF%20Scorecard)](https://scorecard.dev/viewer/?uri=github.com/jjloneman/design-pass)
[![Latest GitHub release](https://img.shields.io/github/v/release/jjloneman/design-pass?logo=github&logoColor=white)](https://github.com/jjloneman/design-pass/releases)
[![Node >=26](https://img.shields.io/badge/node-%3E%3D26-5FA04E?logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![pnpm version design-pass uses](https://img.shields.io/badge/dynamic/regex?url=https%3A%2F%2Fraw.githubusercontent.com%2Fjjloneman%2Fdesign-pass%2Fmain%2Fpackage.json&search=%22packageManager%22%3A%20%22pnpm%40%28%5B0-9%5D%2B%5C.%5B0-9%5D%2B%5C.%5B0-9%5D%2B%29&replace=%241&label=pnpm&color=F69220&logo=pnpm&logoColor=white)](https://pnpm.io/)
[![TypeScript version design-pass uses](https://img.shields.io/badge/dynamic/regex?url=https%3A%2F%2Fraw.githubusercontent.com%2Fjjloneman%2Fdesign-pass%2Fmain%2Fpackage.json&search=%22typescript%22%3A%20%22%28%5B0-9%5D%2B%5C.%5B0-9%5D%2B%5C.%5B0-9%5D%2B%29%22&replace=%241&label=TypeScript&color=3178C6&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![ESLint](https://img.shields.io/badge/lint-ESLint-4B32C3?logo=eslint&logoColor=white)](https://eslint.org/)
[![Prettier version design-pass uses](https://img.shields.io/badge/dynamic/regex?url=https%3A%2F%2Fraw.githubusercontent.com%2Fjjloneman%2Fdesign-pass%2Fmain%2Fpackage.json&search=%22prettier%22%3A%20%22%28%5B0-9%5D%2B%5C.%5B0-9%5D%2B%5C.%5B0-9%5D%2B%29%22&replace=%241&label=Prettier&color=F7B93E&logo=prettier&logoColor=white)](https://prettier.io/)
[![Vitest](https://img.shields.io/badge/tests-Vitest-6E9F18?logo=vitest&logoColor=white)](https://vitest.dev/)
[![CodeQL status](https://img.shields.io/github/actions/workflow/status/jjloneman/design-pass/github-code-scanning%2Fcodeql?branch=main&label=CodeQL&logo=github&logoColor=white)](https://github.com/jjloneman/design-pass/actions/workflows/github-code-scanning/codeql)
[![Design decisions in OKF](https://img.shields.io/badge/dynamic/regex?url=https%3A%2F%2Fraw.githubusercontent.com%2Fjjloneman%2Fdesign-pass%2Fmain%2Fdocs%2Fdecisions%2Findex.md&search=okf_version%3A%20%22%28.%2A%29%22&replace=v%241&label=%F0%9F%93%9A%20OKF)](https://github.com/jjloneman/design-pass/blob/main/docs/decisions/index.md)

<!-- jj-kit-badges:end -->

An agent skill that keeps a design change inside the part of the page you named.
You name that part and the kind of improvement; it looks at the page, says
what's wrong, edits only that part, and checks the result.

**Use it for that limit, not for better-looking designs.** In
[its trials](#-trial-results), its edits stayed inside the target every time,
but blind judges didn't reliably prefer them to what Claude made without it.

It works in Claude Code. Its files follow the
[Agent Skills specification](https://agentskills.io/specification), but it
hasn't been tried in other tools.

## 📖 Table of contents

- [📦 Install](#-install)
- [🚀 Use](#-use)
- [🎛️ Passes](#️-passes)
- [🚧 Limits](#-limits)
- [📊 Trial results](#-trial-results)
- [🧪 Checks](#-checks)
- [🏷️ Releases](#️-releases)
- [🙏 Credits](#-credits)
- [⚖️ License](#️-license)

## 📦 Install

Clone this repo, then link the skill into your personal skills folder:

```sh
git clone https://github.com/jjloneman/design-pass.git
mkdir -p ~/.claude/skills
ln -s "$PWD/design-pass/skills/design-pass" ~/.claude/skills/design-pass
```

- **Update** with `git pull` in the clone.
- **To stay on one version,** check out its tag from the
  [releases](https://github.com/jjloneman/design-pass/releases) instead.
- **For one project only,** link or copy the folder into that project's
  `.claude/skills/` instead.
- **A copy works too,** since the folder carries its own license and notice.
- **Claude Code may ask before the skill opens its own files,** since a linked
  folder's files sit outside your project. Say yes. A copy inside the project
  doesn't ask.
- **To upload it to claude.ai or the Skills API,** delete the `argument-hint`
  line from `SKILL.md` first. Only Claude Code accepts that field, and
  [the others reject the whole skill](https://code.claude.com/docs/en/skills#using-skill-frontmatter-outside-claude-code)
  over it.

## 🚀 Use

```text
/design-pass [pass] [target]
```

The target can be a URL, a file or a description:

- `/design-pass bolder the pricing section`
- `/design-pass clarify src/components/LoginForm.tsx`
- `/design-pass layout polish http://localhost:3000/settings`

With no pass, it diagnoses the target, suggests one and waits for a yes. Plain
requests, such as "make the pricing section bolder", can load it too.

## 🎛️ Passes

| Pass       | What it does                                        |
| ---------- | --------------------------------------------------- |
| `clarify`  | rewrites labels, messages, errors and help text     |
| `layout`   | fixes structure, grouping and spacing               |
| `typeset`  | fixes fonts, sizes and line length                  |
| `colorize` | gives color a purpose                               |
| `bolder`   | gives one flat section more conviction              |
| `quieter`  | calms an overloaded screen                          |
| `polish`   | fixes what's left before shipping, worst first      |
| `review`   | gets a fresh opinion from a subagent, with no edits |

## 🚧 Limits

- **It stays in the target.** It suggests changes to shared components and
  tokens that would affect other screens, but doesn't make them.
- **Web interfaces only.** There's no native iOS or Android guidance.
- **It doesn't** plan new screens, add animation or make image mockups.
- **It sees the page only if your session can,** through a browser or screenshot
  tool. Otherwise it works from the source and says so.

## 📊 Trial results

Three trials in December 2026 gave Claude Opus 5.6 the same requests with and
without the skill. "Preferred" counts pairs where the skill's version won a
blind comparison.

| Trial                                      | Judge     | Preferred |
| ------------------------------------------ | --------- | --------- |
| 1. Two made-up pages                       | Claude    | 0 of 4    |
| 2. Those pages and two more, skill revised | Claude    | 2 of 8    |
| 3. A real app screen                       | its owner | 2 of 4    |

- **The skill failed the bar set for it,** at least 3 of every 4, in all three.
- **Its scope held:** none of 20 runs with the skill changed anything outside
  the target, counting an article page in trials 1 and 2. Of 20 runs without it,
  6 did: 4 on the article and 2 on the app screen.
- **These are small trials.** The skill's author made the pages for the first
  two and chose the requests for all three, and one model did all the work.
- **Edits made after the trials are untested,** such as `bolder` not shrinking a
  section's own heading and `layout` keeping the bullets on a list of sentences.

## 🧪 Checks

These are for changing the skill; using it needs none of them. They need Node.js
26 or later and [pnpm](https://pnpm.io):

```sh
pnpm install
pnpm check
```

`pnpm check` runs everything, and fixes what it can. The skill's own checks also
run alone:

- **Format:** `pnpm check:format` checks the frontmatter, links, lengths, credit
  lines and license copies.
- **Wording:** `pnpm check:wording` checks `sources.json` against Impeccable's
  recorded commit, and lists any five words in a row the skill shares with it.
  The first run downloads that commit, about 13 megabytes, into `.impeccable/`,
  which git ignores.
- **Tests:** `pnpm test` tests the scripts.

[AGENTS.md](AGENTS.md) has the rules for a change, and
[the decision records](docs/decisions/index.md) say why things are the way they
are.

## 🏷️ Releases

- **Each release has** a version, a git tag, a
  [GitHub Release](https://github.com/jjloneman/design-pass/releases) and an
  entry in `CHANGELOG.md`. The first will be `0.1.0`.
- **Nothing is on npm,** since the skill is installed by cloning.
- [What a release means here](docs/decisions/releases.md) has the reasons.

## 🙏 Credits

design-pass adapts ideas from
[Impeccable](https://github.com/pbakaus/impeccable) by Paul Bakaus, release
`skill-v4.13.20`. [NOTICE.md](NOTICE.md) says what changed, and
[sources.json](sources.json) lists what each file draws on. It isn't affiliated
with Impeccable or endorsed by its author.

## ⚖️ License

[Apache 2.0](LICENSE).

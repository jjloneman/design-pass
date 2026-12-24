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
- [🧭 What it checks](#-what-it-checks)
- [🚧 Limits](#-limits)
- [📊 Trial results](#-trial-results)
  - [🎨 How the designs compare](#-how-the-designs-compare)
  - [🧭 What the sourced rules add](#-what-the-sourced-rules-add)
  - [🌗 What themes and options add](#-what-themes-and-options-add)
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

**It shows two or three working options before editing** when you ask for them,
when you ask for a new theme, or when two good fixes have different structures.
They're pages in a temporary folder, so your project doesn't change until you
pick one.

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

## 🧭 What it checks

Every pass checks the first two of these. `layout`, `polish` and `review` also
check controls, and `clarify` checks wording:

- **Access:** it aims for WCAG 2.2 AA, plus roomy touch targets, reduced motion,
  pinch to zoom, and links that open in a new tab like any other.
- **When things go wrong:** mistakes in a form, failed loads and saves, expired
  sessions, and undo. Every pass reports what's missing; `clarify` and `polish`
  fix it.
- **Controls:** when radio buttons, a dropdown, a toggle or tabs fit. It
  suggests a swap and waits for a yes.
- **Wording:** short sentences, plain words and useful error messages.

Some rules only come up when they're needed:

- **Themes:** light, dark and matching the device, with soft surfaces and text
  that stays readable. Ask for a theme and it changes your shared styles, on
  every screen.
- **Motion:** `polish` and `bolder` may add a small transition where people
  would miss a change. No other pass adds any.
- **Starting points:** icons, colors and components to begin with when a project
  has none. It installs nothing without a yes.

The rules added for these end with an ID, such as `[c3]`.
[evidence.md](skills/design-pass/references/evidence.md) gives each one's source
and says how strong it is.

## 🚧 Limits

- **It stays in the target.** It suggests changes to shared components and
  tokens that would affect other screens, but doesn't make them unless you ask
  for a theme.
- **Web interfaces only.** There's no native iOS or Android guidance.
- **It doesn't** plan new screens, design animations or make image mockups.
- **It can't tell you a page is accessible.** It reports what it checked and
  what it didn't. Trying a real screen reader, voice control and a real phone
  still takes a person.
- **It doesn't build server features,** such as undo or saved drafts that need
  the server. It suggests them.
- **It sees the page only if your session can,** through a browser or screenshot
  tool. Otherwise it works from the source and says so.

## 📊 Trial results

### 🎨 How the designs compare

Three trials in December 2026 gave Claude Opus 5.6 the same requests with and
without the skill. "Preferred" counts pairs where the skill's version won a
blind comparison. They ran before the rules in
[What it checks](#-what-it-checks) were added.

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

### 🧭 What the sourced rules add

A fourth trial, also in December 2026, asked Claude Opus 5.6 to polish a made-up
app screen with 15 planted faults, four times with each version. A second
screen, meant to have no faults, was polished twice with each.

| Version                | Faults handled, of 15 | Edits to the second screen |
| ---------------------- | --------------------- | -------------------------- |
| With the sourced rules | 14 in every run       | 11 and 12                  |
| Before they were added | 13 in every run       | 11 and 16                  |
| Without the skill      | 13 in every run       | 20 and 22                  |

"Handled" means fixed or, for the few faults where that was enough, named in the
report.

- **It failed two of the bars set for it:** at least 3 more faults than each
  other version, where it managed 1, and at most 2 edits to the second screen.
- **The one extra fault** was a toggle that waited for a Submit button. No run
  mentioned the other control that didn't fit, a dropdown with three options.
- **The second screen wasn't as sound as intended.** Every run fixed at least 5
  real problems there. Runs without the skill fixed 7 and 8, but also made about
  twice as many changes nobody needed.
- **No run changed anything outside the target,** with or without the skill.
- **Reports were franker with the skill:** all 8 of its reports on the first
  screen said what wasn't tested, against 1 of 4 without it.
- **This is a small trial too.** The rules' author made both screens, and Claude
  counted the edits without knowing which version made them.

### 🌗 What themes and options add

A fifth trial, also in December 2026, tested the rules on themes, motion,
starting points and showing options. It polished the fourth trial's faulty
screen again, and a new screen with no faults. That one was ready only when a
fresh Claude session, asked to look for faults, found none, on the seventh try.

| Version                | Faults handled, of 15 | Edits nobody needed, a run |
| ---------------------- | --------------------- | -------------------------- |
| With these rules       | 14, 14, 14 and 13     | 0, 0, 1 and 0              |
| Before they were added | 14, 14, 14 and 13     | 0, 0, 0 and 0              |
| Without the skill      | not run               | 2 and 5                    |

- **These rules don't catch more faults.** They do add new kinds of request.
- **Dark themes worked in 2 of 2 runs.** Each showed three options and waited
  for a pick. The theme it then built was readable on every screen checked, and
  the light theme kept its colors, except for people who ask for more contrast.
- **Options worked in 3 of 3 runs.** A request for options got three and changed
  no project file, even when the run was stopped partway. A small label fix got
  none.
- **It missed one of its bars.** Asked to add icons, one run downloaded them
  without a yes. The rule now covers copied files too, and one more run with the
  new wording asked first.
- **Nothing tested added motion.** No run added any.
- **Three rules changed after the trial, and those changes are untested.** For
  people who ask for more contrast, both runs strengthened the light theme too;
  now only the new theme changes. The other two let a request for options win
  for a small fix and in an unattended run.
- **It loaded when it should** on 16 of 16 requests, and stayed out of 16 of 16
  others.
- **Rules Claude already follows were left out.** In 12 practice runs without
  the skill, it fixed mixed icons, slow motion and three other planted faults
  every time. [The record](docs/decisions/rules-left-out.md) has the details.
  The rules were written after that practice, so they could lean towards it.
- **This is a small trial too.** The rules' author made the screens, and Claude
  counted the needless edits without knowing which version made them.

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
- **Evidence:** `pnpm check:evidence` checks that every rule with an ID has a
  source and every source is used, and warns about one last read over 90 days
  ago.
  - `pnpm check:evidence --online` also requests each source's link. A link that
    works doesn't prove the page still says what the rule says; only reading it
    does.
- **Wording:** `pnpm check:wording` checks `sources.json` against Impeccable's
  recorded commit, and lists any five words in a row the skill shares with it.
  The first run downloads that commit, about 13 megabytes, into `.impeccable/`,
  which git ignores.
- **Upstream:** `pnpm compare:upstream` lists what changed in Impeccable's
  newest release among the files this skill draws on, and any new files.
  `pnpm check` leaves it out.
  - A workflow runs it on the 1st of each month and keeps
    [one issue](docs/decisions/upstream-comparison.md) up to date. Nothing in
    the skill changes on its own.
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

Most rules with an ID rest on published guidance, and the rest are this
project's own judgment. The guidance comes mainly from
[W3C](https://www.w3.org/WAI/), the
[GOV.UK Design System](https://design-system.service.gov.uk/), the
[U.S. Web Design System](https://designsystem.digital.gov/),
[Carbon](https://carbondesignsystem.com/), [MDN](https://developer.mozilla.org/)
and [Nielsen Norman Group](https://www.nngroup.com/), in this project's own
words. None of them endorses design-pass.

## ⚖️ License

[Apache 2.0](LICENSE).

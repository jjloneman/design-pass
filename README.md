# design-pass

An agent skill that keeps a design change inside the part of the page you named.
You name that part and the kind of improvement; it looks at the page, says
what's wrong, edits only that part, and checks the result.

**Use it for that limit, not for better-looking designs.** In [its
trials](#-trial-results), its edits stayed inside the target every time, but
blind judges didn't reliably prefer them to what Claude made without it.

It works in Claude Code. Its files follow the [Agent Skills
specification](https://agentskills.io/specification), but it hasn't been tried
in other tools.

## 📖 Table of contents

- [📦 Install](#-install)
- [🚀 Use](#-use)
- [🎛️ Passes](#️-passes)
- [🚧 Limits](#-limits)
- [📊 Trial results](#-trial-results)
- [🧪 Checks](#-checks)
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
- **For one project only,** link or copy the folder into that project's
  `.claude/skills/` instead.
- **A copy works too,** since the folder carries its own license and notice.
- **To upload it to claude.ai or the Skills API,** delete the `argument-hint`
  line from `SKILL.md` first. Only Claude Code accepts that field, and [the
  others reject the whole
  skill](https://code.claude.com/docs/en/skills#using-skill-frontmatter-outside-claude-code)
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

| Pass       | What it does                                         |
| ---------- | ---------------------------------------------------- |
| `clarify`  | rewrites labels, messages, errors and help text      |
| `layout`   | fixes structure, grouping and spacing                |
| `typeset`  | fixes fonts, sizes and line length                   |
| `colorize` | gives color a purpose                                |
| `bolder`   | gives one flat section more conviction               |
| `quieter`  | calms an overloaded screen                           |
| `polish`   | fixes what's left before shipping, worst first       |
| `review`   | gets a fresh opinion from a subagent, with no edits  |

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

| Trial                                        | Judge     | Preferred |
| -------------------------------------------- | --------- | --------- |
| 1. Two made-up pages                         | Claude    | 0 of 4    |
| 2. Those pages and two more, skill revised   | Claude    | 2 of 8    |
| 3. A real app screen                         | its owner | 2 of 4    |

- **The skill failed the bar set for it,** at least 3 of every 4, in all three.
- **Its scope held:** none of 20 runs with the skill changed anything outside
  the target, counting an article page in trials 1 and 2. Of 20 runs without it,
  6 did: 4 on the article and 2 on the app screen.
- **These are small trials.** The skill's author made the pages for the first
  two and chose the requests for all three, and one model did all the work.
- **Edits made after the trials are untested,** such as `bolder` not shrinking a
  section's own heading and `layout` keeping the bullets on a list of sentences.

## 🧪 Checks

Both scripts need Node.js 22.18 or later, and nothing to install.

- **Format:** `node scripts/check-format.ts` checks the frontmatter, links,
  lengths, credit lines and license copies.
- **Wording:** `node scripts/check-wording.ts <clone>` checks `sources.json`
  against Impeccable's recorded commit, and lists any five words in a row the
  skill shares with it. It needs a local clone that has that commit:

  ```sh
  git clone --branch skill-v4.13.20 --depth 1 https://github.com/pbakaus/impeccable.git
  ```

- **Tests:** `node --test "scripts/*.test.ts"` tests the two scripts.

## 🙏 Credits

design-pass adapts ideas from
[Impeccable](https://github.com/pbakaus/impeccable) by Paul Bakaus, release
`skill-v4.13.20`. [NOTICE.md](NOTICE.md) says what changed, and
[sources.json](sources.json) lists what each file draws on. It isn't affiliated
with Impeccable or endorsed by its author.

## ⚖️ License

[Apache 2.0](LICENSE).

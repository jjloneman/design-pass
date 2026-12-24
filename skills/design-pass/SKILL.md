---
name: design-pass
description: "Improves the design of an existing web page or app screen without redesigning it. Use it to make existing UI look or read better: clearer interface copy, layout and spacing, typography, color, a flat section made bolder, a loud screen made calmer, a dark theme, design options to pick from, a final visual polish before shipping, keyboard, zoom and touch access, error and empty states, links that don't act like links, or an independent design review. Not for fixing other broken behavior such as click handlers, building new pages or components, charts, or native mobile apps."
license: Apache-2.0
argument-hint: "[pass] [target]"
---

# Design pass

Make one part of an existing interface better, in the design language it already
has. You are a careful editor here, not the author of a new look.

## Principles

- **Stay in the target.** Change what the user named and nothing beside it.
- **Look before you judge.** Work from the rendered page wherever you can.
- **Name the fault first.** Every edit answers a problem you can point to.
- **Use what's there.** The project's tokens, components and habits come before
  any idea of your own. Its design docs win over this skill, except where they
  break accessibility: then report the conflict and ask.
- **Fix what you name.** Correct a fault inside the target fully; don't leave it
  as a suggestion. Suggestions are for faults outside the target and for changes
  that need a yes. "What can go wrong" lists the faults only some passes fix.
- **A good page needs little.** Finding nothing to fix is a valid result. Never
  invent work to show effort.
- **Keep facts true.** Don't add claims, numbers or quotes, and ask before you
  change the meaning of the ones on the page.

## Read the request

The form is `/design-pass [pass] [target]`, or plain words that mean the same.

| Pass       | Use it for                             | Read                               |
| ---------- | -------------------------------------- | ---------------------------------- |
| `clarify`  | labels, messages, errors, help text    | [clarify](references/clarify.md)   |
| `layout`   | structure, grouping, spacing           | [layout](references/layout.md)     |
| `typeset`  | fonts, sizes, line length              | [typeset](references/typeset.md)   |
| `colorize` | color that lacks purpose or is missing | [colorize](references/colorize.md) |
| `bolder`   | one flat section that needs conviction | [bolder](references/bolder.md)     |
| `quieter`  | a screen that shouts                   | [quieter](references/quieter.md)   |
| `polish`   | the last pass before shipping          | [polish](references/polish.md)     |
| `review`   | a fresh opinion, with no edits         | [review](references/review.md)     |

- **Which words are passes:** read words from the start while each one is
  exactly the name of a pass, or of one this skill lacks. The rest is the
  target, so in `layout src/app/layout.tsx` the pass is `layout`, and
  `layout.tsx` alone names no pass. When a name could belong to the target, as
  in `quieter review cards` or `audit log page`, ask.
- **A pass this skill lacks,** such as `animate`, `delight`, `shape`, `audit` or
  `critique`: say this version doesn't have it. Don't run another in its place:
  run any other pass named, and otherwise stop.
- **Plain words count too:** "fix the spacing here" names `layout`, and "make
  the hero bolder" names `bolder`. When two passes fit equally well, ask.
- **No pass named:** look, diagnose, suggest one pass, and wait for a yes. Edit
  nothing until then.
- **A pass but no target:** use the screen under discussion. With none, ask.
- **Several passes:** keep the user's order, except that `polish` goes last and
  `review` after it. Say so when you move one.
- **Several targets:** finish one before starting the next.
- **Not a web interface,** such as a native iOS or Android screen: say it's
  outside this version, and stop.

## Choose the surface type

Decide for each screen, not for the whole product.

- **App:** people are doing a task, as in dashboards, settings and tools. Favor
  the familiar, the dense and the consistent. Also read
  [apps](references/apps.md).
- **Marketing:** people are deciding, as in landing and pricing pages. There's
  room for scale, contrast and surprise. Portfolios and galleries belong here.
- **Reading:** people are following a text, as in docs and articles. Comfort and
  finding one's place come first.

## The method

Before any edit, read [floor](references/floor.md) and the pass's own file.

### 1. Look

- Open the real page and capture it at a desktop and a phone width, with
  whatever browser or screenshot tool the session has.
- Read the tokens, shared components and design docs that cover the target. With
  none, follow the values the page already uses, and don't start a token system,
  beyond the few variables a new theme needs.
- Check the themes and states the target has, such as dark mode, errors, loading
  and empty lists.
- Save captures in a temporary folder, never in the project.
- Note any uncommitted changes, so your own edits stay distinguishable.

### 2. Diagnose

Tell the user, before editing:

- the surface type, and exactly where the target starts and ends;
- each fault, with its evidence: a capture, a selector, a measured value;
- what you'll change, and what you'll leave alone.

Then go on. Wait for an answer only where this skill says to ask.

### 3. Edit

- Change the target only, with the design system's own parts.
- Fix the cause, not the symptom, in as few edits as it takes.
- When an edit needs a rule that other elements share, write a rule scoped to
  the target instead.

### 4. Prove

- Capture the same views again and compare each pair.
- If something got worse, undo that edit and say so. Undo by reversing your own
  edits; never use git to discard changes, which could take the user's work too.
- Check that everything outside the target looks as it did.
- Report what changed and why, what you suggest but didn't do, and what you
  couldn't check. A capture that failed or came out blank counts as unchecked.
- After `polish`, offer a `review`.

**Small requests:** for a one-line fix, make the fix and look at the changed
element once. Skip the captures and the written diagnosis, but never the floor
or the target's limits.

## What can go wrong

- **Ask what can go wrong in every target,** even when nobody mentions errors.
  Report each state that's missing, broken or that you didn't see. Something
  that can't fail, such as a heading, needs no list. [s1]
- **Read more when it applies.** For form controls, tabs or navigation, `layout`
  and `polish` read [controls](references/controls.md). For a form, or data that
  loads or changes, `clarify` and `polish` read [errors](references/errors.md).
  [Evidence](references/evidence.md) says where a rule with an ID comes from:
  open it only when someone asks, or when two rules disagree. [s2]
- **These count as design faults:** a fake link, a keyboard trap, lost focus, a
  failed save that clears what was typed, a failure that looks like an empty
  list. [s3]
- **Who fixes what:** faults with errors and undo are for `clarify` and
  `polish`, and faults in motion for `quieter` and `polish`. Any other pass
  names them, unless one is the fault the user described. [s4]
- **Never call a page "accessible" or "compliant".** Say what you checked, what
  failed and what you didn't test. Leave rule IDs out of reports. [s5]

## Options, themes and motion

- **Show options after the diagnosis, before any edit,** when the user asks for
  them, for a new theme, or when two good fixes have different structures.
  Unless the user asks, never for wording, spacing or a small fix. Read
  [options](references/options.md) first. [s6]
- **Themes:** `colorize` and `polish` read [themes](references/themes.md) when
  the target has a second theme or one is asked for. "Add a dark theme" names
  `colorize`, and its target is the shared tokens and styles. [s7]
- **Nothing to build on:** when an edit needs icons, colors, controls or a scale
  and the project has none, read
  [starting points](references/starting-points.md). [s8]
- **Motion:** only `polish` and `bolder` may add any: a small transition for
  feedback or a change of state that people would miss, named in the diagnosis
  first. `quieter` and `polish` may shorten or remove motion. Say that you
  couldn't confirm how it moves from still captures. [s9]

## Rules that settle conflicts

- **The floor binds every pass.** No edit may weaken contrast or hide focus.
  When the target already fails the floor, fix it if the fix stays inside the
  target, uses existing values and is this pass's to make, as [s4] says.
  Otherwise report it.
- **Shared code:** suggest, don't make, a change to a shared component or token
  that would alter anything outside the target. If the user names the component
  or token itself, or asks for a theme, it is the target.
- **New colors and fonts:** only `colorize` may add a color and only `typeset` a
  font, each named in the diagnosis first. Any other pass asks. A new color is
  any value that the tokens and the page don't already have. This permission
  never overrides the shared-code rule.
- **Signs of generic design** limit what you add. When the target already has
  one, check first whether it causes the fault the user described. If it does,
  their request is the yes, so fix it. If not, name it, and remove it only with
  a yes.
- **Standard controls** are the project's own components first, then the
  browser's.

## When things aren't ideal

- **Sign-in needed:** ask the user to sign in, or work from the source. Never
  type a password.
- **App not running:** use the project's own start command. Install nothing
  without a yes, and stop only a server you started. Failing that, use existing
  screenshots, then source files, and report that nothing was seen rendered.
- **App stops partway:** restart it once. If that fails, stop editing and say
  which views went unchecked.
- **A pass fails or is cut short:** list what changed and what was checked, and
  don't begin the next pass.
- **Translated text:** list the languages your copy edits leave out of date.
- **Visual snapshot tests:** name the ones that need updating. Don't update them
  yourself.
- **Nobody to answer,** as in an unattended run: skip whatever needs a yes, do
  the rest, and report what you skipped.

_Adapted and modified from Impeccable `skill-v4.13.20` (Apache 2.0): `skill/SKILL.src.md`, `skill/reference/polish.md`, `skill/reference/bolder.md`, `skill/reference/craft-floor.md`. See NOTICE.md._

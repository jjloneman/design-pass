---
type: Decision
title: "Which accessibility level the skill aims for"
description: "A pass aims for WCAG 2.2 AA plus four extras on touch size, motion, zoom and links, and its reports never call a page accessible or compliant, since no automated check can show that."
tags:
  - accessibility
  - claims
  - keyboard
  - standards
  - wcag
  - zoom
sources:
  - id: floor
    resource: ../../skills/design-pass/references/floor.md
    title: "The floor"
  - id: skill
    resource: ../../skills/design-pass/SKILL.md
    title: "The skill"
status: stable
generated: { by: "claude-code/claude-opus-5-6", at: "2026-12-23T17:13:46Z" }
verified: { by: "human:jjloneman", at: "2026-12-24T00:20:04Z" }
---

# Which accessibility level the skill aims for

- WCAG has three levels, A, AA and AAA, and a version 3 in progress.
- A pass changes one part of a page, so it can't vouch for a whole site.

## Decision

- **The target is WCAG 2.2 AA, plus four extras**[^floor]:
  - controls of about 44px where there's room;
  - motion that follows the reader's reduced-motion setting;
  - no limit on zooming;
  - links that behave like links, such as opening in a new tab.
- **A report never calls a page "accessible" or "compliant".** It says what was
  checked, what failed and what wasn't tested[^skill].
- **Rejected: AAA.** W3C
  [advises against](https://www.w3.org/WAI/WCAG22/Understanding/conformance)
  requiring it for whole sites, since some content can't meet it.
- **Rejected: WCAG 3.** It's still a draft.

## Why

- The owner approved this in the plan on 2026-12-23.
- AA is what laws ask for: UK public services
  [must meet 2.2 AA](https://www.gov.uk/service-manual/helping-people-to-use-your-service/understanding-wcag),
  and US state and local governments
  [must meet 2.1 AA](https://www.ada.gov/resources/2024-03-08-web-rule/).
- Tools miss a lot. In a
  [UK government test](https://accessibility.blog.gov.uk/2017/02/24/what-we-found-when-we-tested-tools-on-the-worlds-least-accessible-webpage/),
  ten tools together missed 29% of the planted barriers.

## Links

- [#2], which set the target.

[^floor]:
    [The floor](../../skills/design-pass/references/floor.md), "Checks", "Access
    and browser behavior" and "Errors, stored data and motion".

[^skill]: [The skill](../../skills/design-pass/SKILL.md), "What can go wrong".

[#2]: https://github.com/jjloneman/design-pass/issues/2

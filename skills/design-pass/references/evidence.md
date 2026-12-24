# Evidence

Where the rules with an ID come from. A pass doesn't need this file. Open it
when someone asks why, or when two rules disagree.

## When rules disagree

Go by the first of these that settles it:

1. the law, and WCAG 2.2 at level AA;
2. the project's own design system;
3. research that fits the situation;
4. what people expect on that platform;
5. taste.

## How strong each source is

**Tested** means people or tools were measured. **Standard** is a formal
standard, or its official explanation. **Advice** is guidance from an expert or
a design system. **Ours** is this skill's own judgment, so weigh it least.

"Checked" is the day someone last read the page against the rules.

## Sources

| Source                                                                                                                                           | Evidence | Checked    | Rules                                                          |
| ------------------------------------------------------------------------------------------------------------------------------------------------ | -------- | ---------- | -------------------------------------------------------------- |
| [WCAG: keyboard](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html)                                                                      | Standard | 2026-12-23 | f1                                                             |
| [WCAG: no keyboard trap](https://www.w3.org/WAI/WCAG22/Understanding/no-keyboard-trap.html)                                                      | Standard | 2026-12-23 | f1                                                             |
| [WCAG: focus order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html)                                                                | Standard | 2026-12-23 | f2                                                             |
| [WCAG: focus not obscured](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html)                                          | Standard | 2026-12-23 | f3                                                             |
| [WCAG: reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html)                                                                          | Standard | 2026-12-23 | f4                                                             |
| [WCAG: pointer gestures](https://www.w3.org/WAI/WCAG22/Understanding/pointer-gestures.html)                                                      | Standard | 2026-12-23 | f5                                                             |
| [WCAG: target size](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)                                                        | Standard | 2026-12-23 | f8                                                             |
| [WCAG: dragging](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html)                                                            | Standard | 2026-12-23 | f9                                                             |
| [WCAG: signing in](https://www.w3.org/WAI/WCAG22/Understanding/accessible-authentication-minimum.html)                                           | Standard | 2026-12-23 | f10                                                            |
| [WCAG: non-text content](https://www.w3.org/WAI/WCAG22/Understanding/non-text-content.html)                                                      | Standard | 2026-12-23 | f11                                                            |
| [WCAG: name, role, value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html)                                                      | Standard | 2026-12-23 | f11                                                            |
| [WCAG: error identification](https://www.w3.org/WAI/WCAG22/Understanding/error-identification.html)                                              | Standard | 2026-12-23 | f12                                                            |
| [WCAG: error suggestion](https://www.w3.org/WAI/WCAG22/Understanding/error-suggestion.html)                                                      | Standard | 2026-12-23 | f12                                                            |
| [WCAG: status messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html)                                                        | Standard | 2026-12-23 | f12                                                            |
| [WCAG: redundant entry](https://www.w3.org/WAI/WCAG22/Understanding/redundant-entry.html)                                                        | Standard | 2026-12-23 | f13                                                            |
| [WCAG: error prevention](https://www.w3.org/WAI/WCAG22/Understanding/error-prevention-legal-financial-data.html)                                 | Standard | 2026-12-23 | f14, e5                                                        |
| [WCAG: animation from interactions](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html)                                | Standard | 2026-12-23 | f15                                                            |
| [WCAG: pause, stop, hide](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html)                                                      | Standard | 2026-12-23 | f16                                                            |
| [WCAG: three flashes](https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html)                                         | Standard | 2026-12-23 | f16                                                            |
| [WCAG: timing](https://www.w3.org/WAI/WCAG22/Understanding/timing-adjustable.html)                                                               | Standard | 2026-12-23 | e6                                                             |
| [WCAG: label in name](https://www.w3.org/WAI/WCAG22/Understanding/label-in-name.html)                                                            | Advice   | 2026-12-23 | w4, r1                                                         |
| [W3C test rule: zoom](https://www.w3.org/WAI/standards-guidelines/act/rules/b4f0c3/)                                                             | Standard | 2026-12-23 | f5                                                             |
| [ARIA guide: dialogs](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/)                                                                    | Advice   | 2026-12-23 | f2                                                             |
| [ARIA guide: links](https://www.w3.org/WAI/ARIA/apg/patterns/link/)                                                                              | Advice   | 2026-12-23 | f6                                                             |
| [ARIA guide: menus](https://www.w3.org/WAI/ARIA/apg/patterns/menubar/)                                                                           | Advice   | 2026-12-23 | f1, f2                                                         |
| [HTML: the a element](https://html.spec.whatwg.org/multipage/text-level-semantics.html)                                                          | Standard | 2026-12-23 | c11                                                            |
| [MDN: links](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/a)                                                             | Advice   | 2026-12-23 | f6, f7                                                         |
| [MDN: touch-action](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/touch-action)                                          | Advice   | 2026-12-23 | f5                                                             |
| [GOV.UK: buttons](https://design-system.service.gov.uk/components/button/)                                                                       | Advice   | 2026-12-23 | e3                                                             |
| [GOV.UK: error messages](https://design-system.service.gov.uk/components/error-message/)                                                         | Advice   | 2026-12-23 | w3                                                             |
| [GOV.UK: error summary](https://design-system.service.gov.uk/components/error-summary/)                                                          | Advice   | 2026-12-23 | e8                                                             |
| [GOV.UK: service problems](https://design-system.service.gov.uk/patterns/problem-with-the-service-pages/)                                        | Advice   | 2026-12-23 | e9                                                             |
| [GOV.UK: style guide](https://guidance.publishing.service.gov.uk/writing-to-gov-uk-standards/style-guides/a-to-z-style-guide/)                   | Advice   | 2026-12-23 | w2                                                             |
| [GOV.UK: tabs](https://design-system.service.gov.uk/components/tabs/)                                                                            | Advice   | 2026-12-23 | c8, c9                                                         |
| [GOV.UK: testing tools](https://accessibility.blog.gov.uk/2017/02/24/what-we-found-when-we-tested-tools-on-the-worlds-least-accessible-webpage/) | Tested   | 2026-12-23 | r1, s5                                                         |
| [GOV.UK: validation](https://design-system.service.gov.uk/patterns/validation/)                                                                  | Advice   | 2026-12-23 | e7                                                             |
| [USWDS: combo box](https://designsystem.digital.gov/components/combo-box/)                                                                       | Advice   | 2026-12-23 | c3                                                             |
| [USWDS: select](https://designsystem.digital.gov/components/select/)                                                                             | Advice   | 2026-12-23 | c1, c2, c3                                                     |
| [Carbon: content switcher](https://www.carbondesignsystem.com/building-blocks/core/components/content-switcher/guidelines)                       | Advice   | 2026-12-23 | c7                                                             |
| [Carbon: tabs](https://www.carbondesignsystem.com/building-blocks/core/components/tabs/guidelines)                                               | Advice   | 2026-12-23 | c8                                                             |
| [NN/g: checkboxes and radio buttons](https://www.nngroup.com/articles/checkboxes-vs-radio-buttons/)                                              | Advice   | 2026-12-23 | c1, c4                                                         |
| [NN/g: confirmations](https://www.nngroup.com/articles/confirmation-dialog/)                                                                     | Advice   | 2026-12-23 | e4, e5                                                         |
| [NN/g: empty states](https://www.nngroup.com/articles/empty-state-interface-design/)                                                             | Advice   | 2026-12-23 | e10                                                            |
| [NN/g: error messages](https://www.nngroup.com/articles/error-message-guidelines/)                                                               | Advice   | 2026-12-23 | f13, w3, e9                                                    |
| [NN/g: lists and dropdowns](https://www.nngroup.com/articles/listbox-dropdown/)                                                                  | Advice   | 2026-12-23 | c1                                                             |
| [NN/g: plain language](https://www.nngroup.com/articles/plain-language-experts/)                                                                 | Advice   | 2026-12-23 | w1                                                             |
| [NN/g: preventing slips](https://www.nngroup.com/articles/slips/)                                                                                | Advice   | 2026-12-23 | e2                                                             |
| [NN/g: toggles](https://www.nngroup.com/articles/toggle-switch-guidelines/)                                                                      | Advice   | 2026-12-23 | c5, c6                                                         |
| [NN/g: undo](https://www.nngroup.com/articles/user-control-and-freedom/)                                                                         | Advice   | 2026-12-23 | e4                                                             |
| This skill                                                                                                                                       | Ours     |            | c10, e1, e3, e6, e8, e11, e12, f5, f7, f13, s1, s2, s3, s4, s5 |

## Further reading

No rule rests on these.

- [Baymard](https://baymard.com/research/methodology), for forms and checkout.
- [Laws of UX](https://lawsofux.com/), for the name of a principle.
- Platform conventions: [Apple](https://developer.apple.com/design/human-interface-guidelines/),
  [Material](https://m3.material.io/) and [Fluent](https://fluent2.microsoft.design/).

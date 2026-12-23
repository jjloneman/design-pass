# Polish

The last pass before shipping. Fix what's wrong, worst first, and leave the
design as it is. If the idea itself is the problem, say so and stop; that isn't
polish.

## Work down this list

Finish each level before the next. If time runs out, the worst is fixed.

1. **Broken:** something can't be done, misleads people, loses their work or
   shuts out a keyboard or screen reader.
2. **Missing:** a loading, empty, error, success or disabled state people will
   reach.
3. **Inconsistent:** the target departs from how the project does the same thing
   elsewhere, or falls apart at some width.
4. **Untidy:** uneven gaps, near-miss alignment, mismatched icons, bad wraps.
5. **Leftovers:** unused styles and debugging code inside the target.

For a broken behavior that isn't a design fault, report it. Fix it only when
it's small and inside the target.

## Look for

- Use the target as a person would: click it, tab through it, resize it.
- Compare it with the nearest similar part of the project.
- Try real extremes: a long title, no data, a slow or failed load.
- Look at both themes, if there are two.

## Decide

For each inconsistency, find the cause:

- a value typed by hand where a token exists: use the token;
- a copy of a shared component: use the component, if it fits;
- a value that ought to become a token: suggest it, since polish adds none;
- a shared part that's wrong: suggest the fix, since other screens would change;
- a difference that seems deliberate: ask, or leave it.

## Edit

- Prefer many small, exact fixes to one broad rewrite.
- Trust your eye over the numbers for icons and odd shapes, after looking at the
  render.
- Add nothing decorative. Polish shouldn't be visible as polish.
- Stop when the list is empty. On a page that's already sound, two fixes, or
  none, is the right answer.

## Before you finish

- Go through the target once more, by keyboard as well.
- Read your own diff. Take out anything that doesn't fix a fault you named.
- List what you found and left, with the reason.

_Adapted and modified from Impeccable `skill-v4.13.20` (Apache 2.0): `skill/reference/polish.md`. See NOTICE.md._

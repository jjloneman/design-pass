# The floor

What every pass must leave true, and the habits no pass should add.

## Checks

Test these on the target after editing, in each theme and state it has.

- **Contrast:** 4.5:1 for normal text and placeholders. Large text needs 3:1,
  and WCAG starts that at 24px, or 18.66px bold. Control edges, icons and focus
  marks that carry meaning need 3:1 too. Compute the ratio; don't estimate it by
  eye.
- **Focus:** every control shows where the keyboard is, and tabbing follows the
  order the eye reads.
- **Meaning:** color never works alone. A word, an icon or a shape says it too.
- **Fit:** nothing is cut off, overlaps or scrolls sideways at phone width, at
  desktop width or at 200% zoom. Try a long name and an empty value.
- **Touch:** controls are easy to hit with a thumb, about 44px where there's
  room, and never closer together than a slip of the finger.
- **States:** whatever hover, disabled, loading, error and empty states existed
  before still exist and still match.
- **Line length:** 45 to 75 characters for body text. Tables, dense screens and
  narrow phones are exempt.
- **Structure:** headings keep their order, inputs keep their labels, and images
  keep their alternative text.

## Signs of generic design

These show up when nobody made a choice. Don't add them. One that causes the
fault the user described is yours to fix. Name any other, and leave it until the
user agrees to remove it.

- A row of matching cards, each an icon, a title and a sentence, used because no
  better structure came to mind.
- Cards inside cards.
- A giant statistic with a caption, standing in for an argument.
- A tiny label in spaced capitals over each heading.
- Numbered sections whose order means nothing.
- Text filled with a gradient.
- Frosted panels and glows with no job to do.
- A colored stripe along one edge of a rounded box.
- Emoji or typed symbols used as icons.
- Code-style lettering on things that aren't code or data.
- A dialog for something the page could handle in place.
- Charts, rings and progress bars that show no real data.

A project may have chosen one of these on purpose. If its design docs or the
rest of the site treat it as deliberate, it isn't a fault.

_Adapted and modified from Impeccable `skill-v4.13.20` (Apache 2.0): `skill/reference/craft-floor.md`, `skill/reference/new-work.md`. See NOTICE.md._

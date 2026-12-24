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

## Access and browser behavior

No edit may break one of these. Every pass fixes a failure here when it's inside
the target.

- **Keyboard:** whatever a mouse can do, the keys can too. Nothing traps them,
  and Escape closes a menu or dialog. [f1]
- **Focus after a change:** it goes into what opened, then back to what opened
  it. When that's gone or was redrawn, it goes to the control's new copy, the
  next item or the nearest heading. It never drops back to the page's start.
  [f2]
- **Sticky bars** never cover the control that has focus. [f3]
- **At 320px wide,** which is 400% zoom on a 1280px screen, everything still
  fits. Only things like tables and maps may scroll sideways. [f4]
- **Pinch to zoom works.** No `user-scalable=no`, `maximum-scale` or
  `touch-action: none`. A slider, a drag handle or a signature box takes
  `touch-action: pinch-zoom` instead. Only a map or canvas with its own pinch
  keeps `none`, and it also needs plus and minus buttons. When the block is in
  shared code, put it first in the report with its one-line fix, and ask. [f5]
- **Going somewhere takes a real link** with a real address, so people can copy
  it or open it in a new tab. Doing something here takes a button. Replace a
  fake with the real one and keep its looks. [f6]
- **Cmd-click, Ctrl-click and middle-click** stay the browser's, even where the
  app handles its own navigation. [f7]
- **Size:** a control is at least 24px each way, or has that much room to
  itself. [f8]
- **Dragging** is never the only way to do something. [f9]
- **Sign-in fields** accept pasting and password managers. [f10]
- **Icons:** a button with only an icon has a name, and an icon that's there for
  looks is hidden from screen readers. [f11]

## Errors, stored data and motion

No edit may break one of these either. `SKILL.md` says which passes fix them.

- **An error is written in words.** It says which item is wrong and what would
  put it right, and takes focus or is announced to screen readers. [f12]
- **A failed save or submit** keeps everything the person typed, but never sends
  a password or card security code back in the page. [f13]
- **Paying, agreeing to terms, or changing or deleting stored data** can be
  undone, is checked for mistakes first, or asks for a yes. [f14]
- **Motion** that's there already obeys `prefers-reduced-motion`. [f15]
- **Motion that starts by itself** and runs past 5 seconds can be paused, and
  no flashing is faster than three times a second. [f16]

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

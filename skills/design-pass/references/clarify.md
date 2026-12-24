# Clarify

Rewrite interface text so people know what happened and what they can do about
it.

## Look for

Read the whole flow in order, since a label that seems fine alone may clash with
the next screen.

- One thing under two names, or one name for two things.
- Words only the team would know.
- Buttons that don't say what they do, such as "Submit" or "OK".
- A heading, an introduction and a hint that all say the same thing.
- Errors that name a failure but no way forward.
- Text that won't fit once it's translated or a real name fills it.
- A cheerful tone where someone may be losing money, data or access.

## Rewrite

- **Buttons and links:** say the result, as in "Delete invoice". A link should
  make sense when read on its own.
- **Destructive actions:** name the thing that will go and what goes with it.
  Offer undo instead of a warning where the product can.
- **Forms:** keep the label visible, not only inside the field. Give the format
  before people type, not after they get it wrong.
- **Errors:** say what went wrong, why if you truly know, and the next step. Put
  the message beside its field, and leave the error code out of the headline.
- **Waiting:** say what's happening. Never show progress you can't measure.
- **Empty screens:** tell apart "nothing yet", "no matches", "no access" and
  "failed to load". Each needs a different next step.
- **Success:** confirm it briefly, then get out of the way.
- **Icons without text:** give each an accessible name that matches what a
  sighted person would call it.

## Plain words

The project's own voice wins on style, such as contractions.

- **Short and simple:** at most about 20 words a sentence, and for the public,
  words a 12-year-old knows. Experts can take their own terms. [w1]
- **Sentence case** for headings, labels and buttons, unless the project uses
  another. [w2]
- **No "oops" and no "invalid".** One jokes about the trouble, and the other
  doesn't say what to change. [w3]
- **An accessible name starts with the words people see,** so someone using
  voice control can say them. [w4]

## Limits

- Keep the project's voice and its own terms.
- Ask before changing a price, a promise, legal text or a word that may have a
  special meaning in the field.
- Repeat a term exactly. Variety belongs in essays, not in interfaces.
- Write whole sentences that a translator can reorder, not joined-up pieces.
- Text used elsewhere too, such as a shared translation key, is shared code.

## Before you finish

- Could a newcomer act on each message without asking anyone?
- Is every statement still true?
- Does the longest real value still fit at phone width?
- Did any text get longer without saying more?

_Adapted and modified from Impeccable `skill-v4.13.20` (Apache 2.0): `skill/reference/clarify.md`. See NOTICE.md._

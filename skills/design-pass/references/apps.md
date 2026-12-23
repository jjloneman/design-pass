# App and dashboard screens

Extra rules for screens where people get work done. A good one goes unnoticed:
someone who has used similar tools can trust it at once.

## Defaults

- **Type:** one family usually does every job. Keep sizes fixed and the steps
  between them small. Don't add text that scales with the viewport. Where a
  screen has it, leave it alone unless it's the fault you diagnosed.
- **Color:** mostly neutral. Save the accent for the main action, the current
  selection and live status. Something inactive shouldn't be the brightest thing
  in view.
- **Density:** many rows and labels are fine when people need them. Add space to
  separate groups, not to look airy.
- **Numbers:** right-align figures people compare, and give them digits of equal
  width.
- **Emphasis:** in a list, strengthen what people scan for and mute reference
  details such as codes. A status that needs action should stand out from those
  that don't, in the project's own status colors.
- **Components:** the same job gets the same control on every screen. Two
  different save buttons means one of them is wrong.
- **Small screens:** change the structure. Collapse the sidebar, stack the row,
  or let a wide table scroll inside its own box.

## Watch for

- A home-made control where the project or the browser has a standard one.
- A menu cut off by a scrolling parent. Use the project's overlay component, or
  the browser's own popover or dialog.
- A spinner where the content's shape is already known. A placeholder of the
  same shape holds the layout still.
- An empty list that only says it's empty. Say what will appear, and how to
  start.
- Several buttons of equal weight. Give the one people come for the project's
  main button style, and keep the rest plain. Put a destructive one apart.

_Adapted and modified from Impeccable `skill-v4.13.20` (Apache 2.0): `skill/reference/operate.md`. See NOTICE.md._

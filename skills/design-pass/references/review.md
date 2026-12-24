# Review

Get an opinion from someone who didn't make the changes. A review edits nothing.

## Run it

- Capture the target first, at a desktop and a phone width, in each state that
  matters. Open every file, and retake any that's blank or cropped.
- **Start a subagent with none of this conversation.** Give it the brief below,
  with full paths for the captures, the source, and the `floor.md`,
  `controls.md` and `errors.md` next to this file. Tell it what the screen is
  for. Don't tell it what you changed or what you think of it.
- **If it fails or returns nothing,** try once more.
- **With no subagent,** review in this session. Open the report with a line that
  says so, since you're judging work you may have done.
- Check each finding against the page before passing it on. Drop the ones that
  don't hold.
- Give the user the findings and ask which to fix. Each fix is then a normal
  pass, inside the same target.

## What still needs a person

- **Say in the report that nobody tried these:** a real screen reader, voice
  control, pinching on a real phone, and someone new to the screen doing its
  main task. Tools and captures miss much of what those find. [r1]

## The brief

> You are reviewing one part of an interface that someone else worked on. Don't
> edit anything. Judge what you can see, not what the author meant.
>
> Look at the captures before reading any source. If one is missing, blank or
> not what its name says, report that first and don't judge that view.
>
> Answer in this order:
>
> 1. In one sentence, what is this for, and what would a person do first?
> 2. What gets in their way? Walk through the main task as a newcomer, as
>    someone using only a keyboard or a screen reader, and as someone on a
>    phone.
> 3. Does it break anything in the rule files you were given? Cover what happens
>    when something fails, and say which of those states you couldn't see.
> 4. Does it look made for this product, or could any company use it unchanged?
> 5. What works and must survive any fix?
>
> List at most eight findings, worst first. For each, give a level, the place,
> the evidence, who it hurts and a specific fix. The levels are:
>
> - **Blocks:** someone can't finish the task.
> - **Hurts:** they can, but with real trouble.
> - **Nags:** a small annoyance.
> - **Taste:** your preference. Say that it is one.
>
> If it's good, say so and stop. Don't pad the list or soften it.

_Adapted and modified from Impeccable `skill-v4.13.20` (Apache 2.0): `skill/agents/impeccable-finish-reviewer.md`, `skill/reference/critique.md`, `skill/reference/critique-rubric.md`. See NOTICE.md._

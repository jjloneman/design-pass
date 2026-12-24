# Errors, mistakes and undo

A screen is only finished when it still helps people on a bad day. Check what
happens when things go wrong, even if nobody asked about errors.

## What can go wrong

- **Go through these four for the target.** Report each one that applies: how
  it's handled, and whether you saw it. [e1]
  - **Typing:** someone leaves a field empty or fills it in wrongly.
  - **The connection:** loading or saving is slow, fails, or drops halfway.
  - **Access:** the session ran out, or this person isn't allowed in.
  - **Slips:** a wrong click, a double press, or leaving with work unsaved.

## Prevent it

- **Make the right thing easy.** Start from sensible defaults, offer only
  choices that work, and accept harmless variety, such as spaces in a phone
  number. [e2]
- **Count a double press once.** While a request is running, ignore a second
  press and show that it's working. [e3]

## Let people take it back

- **Prefer undo to a warning** for everyday actions. People click through
  warnings they see often. [e4]
- **Ask first only when it's serious or final.** Name exactly what will be lost,
  and label both buttons with what they do, such as "Delete invoice" and "Keep
  it". [e5]
- **An undo message that fades** can't be the only way back, since some people
  won't reach it in time. [e6]

## Say what happened

- **Check a form when it's sent,** not each time someone leaves a field, unless
  the project does otherwise. [e7]
- **On a long form,** also list the mistakes at the top, link each one to its
  field, and move focus to the list. [e8]
- **When loading or saving fails,** say what failed, whether people's work is
  safe, and what they can do now, such as try again. [e9]
- **Loading, failed and empty look different.** A list that couldn't load never
  claims to have nothing in it. [e10]

## Stay honest

- **Don't fake recovery.** Undo, drafts or retries that need server work are a
  suggestion, with the reason. [e11]
- **Look at the states themselves,** through the project's stories, fixtures or
  tests, or on a local copy where you send bad input and block requests. Never
  cause an error on a live site or with real data. Name every state you didn't
  see: unseen isn't the same as fine. [e12]

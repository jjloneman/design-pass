# Changesets

Every pull request adds one file here, and CI fails one that doesn't.

- **When someone using the skill would notice the change,** run
  `pnpm changeset`. It asks for the size of the bump and the line to add to
  `CHANGELOG.md`.
- **When nobody would,** such as for CI or tests, run `pnpm changeset --empty`.

[What a release means here](../docs/decisions/releases.md) says which bump to
pick.

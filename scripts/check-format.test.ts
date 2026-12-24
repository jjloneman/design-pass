import { execFileSync, spawnSync } from "node:child_process";
import {
  cpSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

import { checkFormat, main, parseFrontmatter } from "./check-format.ts";

/** One reference file, from the repo's folder. */
const FLOOR = "skills/design-pass/references/floor.md";

/** The repo's folder. */
const REPO = path.dirname(import.meta.dirname);

/** The script under test. */
const SCRIPT = path.join(import.meta.dirname, "check-format.ts");

/** The skill's main file, from the repo's folder. */
const SKILL = "skills/design-pass/SKILL.md";

let root = "";

beforeEach(() => {
  root = mkdtempSync(path.join(tmpdir(), "design-pass-format-"));

  for (const name of ["LICENSE", "NOTICE.md", "skills", "sources.json"]) {
    cpSync(path.join(REPO, name), path.join(root, name), { recursive: true });
  }
});

afterEach(() => {
  vi.restoreAllMocks();
  rmSync(root, { force: true, recursive: true });
});

/**
 * Replaces text in one file of the temporary copy, which must hold it.
 *
 * @param file - The file's path inside the copy.
 * @param from - The text to replace.
 * @param to - The text to put in its place.
 */
function edit(file: string, from: RegExp | string, to: string): void {
  const target = path.join(root, file);
  const before = readFileSync(target, "utf8");
  const after = before.replace(from, to);

  expect(after, `nothing to replace in ${file}`).not.toBe(before);
  writeFileSync(target, after);
}

test("the repo passes", () => {
  expect(checkFormat(REPO)).toEqual([]);
  expect(execFileSync("node", [SCRIPT], { encoding: "utf8" })).toMatch(/ok/u);
});

test("a failure exits 1", () => {
  edit("NOTICE.md", "# Notice", "# Changed");
  expect(spawnSync("node", [SCRIPT, root]).status).toBe(1);

  const link = path.join(root, "link");

  symlinkSync(import.meta.dirname, link);

  expect(
    spawnSync("node", [path.join(link, "check-format.ts"), root]).status
  ).toBe(1);
});

test("the result is printed, and is also the exit code", () => {
  const error = vi.spyOn(console, "error").mockReturnValue();
  const log = vi.spyOn(console, "log").mockReturnValue();

  expect(main([])).toBe(0);
  expect(log).toHaveBeenLastCalledWith("Format: ok");
  expect(error).not.toHaveBeenCalled();
  edit("NOTICE.md", "# Notice", "# Changed");
  expect(main([root])).toBe(1);
  expect(log).toHaveBeenLastCalledWith("Format: failed");

  expect(error).toHaveBeenCalledExactlyOnceWith(
    "NOTICE.md: the skill's copy differs from the repo's"
  );
});

test("a .DS_Store file is ignored", () => {
  writeFileSync(path.join(root, "skills/design-pass/.DS_Store"), "");
  expect(checkFormat(root)).toEqual([]);
});

test("frontmatter must be plain one-line fields", () => {
  expect(parseFrontmatter("# No fields\n").problems).toEqual([
    "SKILL.md: no frontmatter on line 1",
  ]);

  expect(
    parseFrontmatter('---\nname: "a \\"b\\""\n---\n').fields.get("name")
  ).toBe('a "b"');

  expect(parseFrontmatter("---\nname: a: b\n---\n").problems.length).toBe(1);
  expect(parseFrontmatter("---\n  - x\n---\n").problems.length).toBe(1);

  expect(parseFrontmatter("---\nname: a\nname: b\n---\n").problems.length).toBe(
    1
  );
});

test("frontmatter limits", () => {
  edit(SKILL, /^description: .*$/mu, `description: ${"a".repeat(1025)}`);

  expect(checkFormat(root)).toContainEqual(
    expect.stringMatching(/description over 1024/u)
  );

  edit(SKILL, /^description: .*$/mu, 'description: ""');

  expect(checkFormat(root)).toContainEqual(
    expect.stringMatching(/no usable description/u)
  );

  edit(SKILL, "license: Apache-2.0", "model: opus");

  expect(checkFormat(root)).toContainEqual(
    expect.stringMatching(/no usable license/u)
  );

  expect(checkFormat(root)).toContainEqual(
    expect.stringMatching(/unknown field model/u)
  );

  edit(SKILL, "name: design-pass", "name: Design--pass");

  expect(checkFormat(root)).toContainEqual(
    expect.stringMatching(/isn't the folder's name/u)
  );

  expect(checkFormat(root)).toContainEqual(
    expect.stringMatching(/breaks the naming rules/u)
  );
});

test("a missing name or description fails", () => {
  edit(SKILL, /^description: .*\n/mu, "");
  edit(SKILL, /^name: .*\n/mu, "");

  expect(checkFormat(root)).toEqual(
    expect.arrayContaining([
      "SKILL.md: no usable description",
      "SKILL.md: no usable name",
    ])
  );
});

test("links", () => {
  edit(SKILL, "(references/floor.md)", "(references/gone.md)");

  expect(checkFormat(root)).toContainEqual(
    expect.stringMatching(/broken link references\/gone\.md/u)
  );

  expect(checkFormat(root)).toContainEqual(
    expect.stringMatching(/floor\.md: SKILL\.md doesn't link it/u)
  );

  edit(FLOOR, "# The floor", "# The floor\n\n[apps](apps.md)");

  expect(checkFormat(root)).toContainEqual(
    expect.stringMatching(/only SKILL\.md may link/u)
  );
});

test("a link may name a heading", () => {
  edit(SKILL, "(references/floor.md)", "(references/floor.md#checks)");
  expect(checkFormat(root)).toEqual([]);
});

test("a link can't leave the skill folder", () => {
  edit(SKILL, "# Design pass", "# Design pass\n\n[s](../../sources.json)");

  expect(checkFormat(root)).toContainEqual(
    expect.stringMatching(/leaves the skill folder: \.\.\/\.\.\/sources\.json/u)
  );
});

test("a link definition counts as a link", () => {
  edit(FLOOR, "# The floor", "# The floor\n\n[a]: apps.md");

  expect(checkFormat(root)).toContainEqual(
    expect.stringMatching(/links apps\.md, but only SKILL\.md may link/u)
  );
});

test("a footnote isn't a link", () => {
  edit(FLOOR, "# The floor", "# The floor\n\nA claim.[^1]\n\n[^1]: Measured.");
  expect(checkFormat(root)).toEqual([]);
});

test("an outside link isn't followed", () => {
  edit(FLOOR, "# The floor", "# The floor\n\n[w](https://example.com)");
  expect(checkFormat(root)).toEqual([]);
});

test("length", () => {
  edit(FLOOR, "# The floor", `# The floor${"\n".repeat(100)}`);

  expect(checkFormat(root)).toContainEqual(
    expect.stringMatching(/floor\.md: \d+ lines, over 100/u)
  );
});

test("credit lines match sources.json", () => {
  edit(FLOOR, "`skill-v4.13.20`", "`skill-v1.0.0`");

  expect(checkFormat(root)).toContainEqual(
    expect.stringMatching(/credits skill-v1\.0\.0/u)
  );

  edit(FLOOR, "`skill/reference/new-work.md`", "`skill/reference/other.md`");

  expect(checkFormat(root)).toContainEqual(
    expect.stringMatching(/recorded as/u)
  );

  edit(FLOOR, /_Adapted.*\n/u, "");

  expect(checkFormat(root)).toContainEqual(
    expect.stringMatching(/doesn't end with a credit line/u)
  );
});

test("a file sources.json doesn't know", () => {
  writeFileSync(path.join(root, "skills/design-pass/references/x.md"), "x\n");

  expect(checkFormat(root)).toContainEqual(
    expect.stringMatching(/its files aren't the skill's files/u)
  );

  writeFileSync(
    path.join(root, "skills/design-pass/references/x.md"),
    "_Adapted and modified from Impeccable `skill-v4.13.20` (Apache 2.0): " +
      "`skill/x.md`. See NOTICE.md._\n"
  );

  expect(checkFormat(root)).toContainEqual(
    "references/x.md: credits skill/x.md, recorded as "
  );
});

test("an original file needs no credit, and can't have one", () => {
  const file = path.join(root, "skills/design-pass/references/apps.md");

  edit(
    "sources.json",
    /"references\/apps\.md": \{[^}]*\}\s*\}/u,
    '"references/apps.md": { "original": "Rules for app screens." }'
  );

  expect(checkFormat(root)).toEqual([
    "references/apps.md: marked original, but credits upstream",
  ]);

  writeFileSync(file, "# Apps\n");
  expect(checkFormat(root)).toEqual([]);
});

test("license copies must be real and equal", () => {
  edit("NOTICE.md", "# Notice", "# Changed");

  expect(checkFormat(root)).toContainEqual(
    expect.stringMatching(/NOTICE\.md: the skill's copy differs/u)
  );

  const copy = path.join(root, "skills/design-pass/LICENSE");

  rmSync(copy);

  expect(checkFormat(root)).toContainEqual(
    expect.stringMatching(/LICENSE: the skill folder needs its own copy/u)
  );

  symlinkSync("../../LICENSE", copy);

  expect(checkFormat(root)).toContainEqual(
    expect.stringMatching(/LICENSE: the skill folder needs its own copy/u)
  );
});

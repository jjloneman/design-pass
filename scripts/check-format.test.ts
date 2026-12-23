import assert from "node:assert/strict";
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
import { afterEach, beforeEach, test } from "node:test";

import { checkFormat, parseFrontmatter } from "./check-format.ts";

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
  rmSync(root, { force: true, recursive: true });
});

/**
 * Replaces text in one file of the temporary copy, which must hold it.
 *
 * @param file - The file's path inside the copy.
 * @param from - The text to replace.
 * @param to - The text to put in its place.
 */
function edit(file: string, from: string | RegExp, to: string): void {
  const target = path.join(root, file);
  const before = readFileSync(target, "utf8");
  const after = before.replace(from, to);

  assert.notEqual(after, before, `nothing to replace in ${file}`);
  writeFileSync(target, after);
}

/**
 * Asserts that some problem matches the pattern.
 *
 * @param pattern - The pattern to look for.
 */
function assertProblem(pattern: RegExp): void {
  const problems = checkFormat(root);

  assert.ok(
    problems.some((problem) => pattern.test(problem)),
    `no problem matches ${pattern}: ${problems.join("; ")}`,
  );
}

test("the repo passes", () => {
  assert.deepEqual(checkFormat(REPO), []);
  assert.match(execFileSync("node", [SCRIPT], { encoding: "utf8" }), /ok/u);
});

test("a failure exits 1", () => {
  edit("NOTICE.md", "# Notice", "# Changed");
  assert.equal(spawnSync("node", [SCRIPT, root]).status, 1);

  const link = path.join(root, "link");

  symlinkSync(import.meta.dirname, link);
  assert.equal(
    spawnSync("node", [path.join(link, "check-format.ts"), root]).status,
    1,
  );
});

test("a .DS_Store file is ignored", () => {
  writeFileSync(path.join(root, "skills/design-pass/.DS_Store"), "");
  assert.deepEqual(checkFormat(root), []);
});

test("frontmatter must be plain one-line fields", () => {
  assert.deepEqual(parseFrontmatter("# No fields\n").problems, [
    "SKILL.md: no frontmatter on line 1",
  ]);
  assert.equal(
    parseFrontmatter('---\nname: "a \\"b\\""\n---\n').fields.get("name"),
    'a "b"',
  );
  assert.equal(parseFrontmatter("---\nname: a: b\n---\n").problems.length, 1);
  assert.equal(parseFrontmatter("---\n  - x\n---\n").problems.length, 1);
  assert.equal(
    parseFrontmatter("---\nname: a\nname: b\n---\n").problems.length,
    1,
  );
});

test("frontmatter limits", () => {
  edit(SKILL, /^description: .*$/mu, `description: ${"a".repeat(1025)}`);
  assertProblem(/description over 1024/u);
  edit(SKILL, /^description: .*$/mu, 'description: ""');
  assertProblem(/no usable description/u);
  edit(SKILL, "license: Apache-2.0", "model: opus");
  assertProblem(/no usable license/u);
  assertProblem(/unknown field model/u);
  edit(SKILL, "name: design-pass", "name: Design--pass");
  assertProblem(/isn't the folder's name/u);
  assertProblem(/breaks the naming rules/u);
});

test("links", () => {
  edit(SKILL, "(references/floor.md)", "(references/gone.md)");
  assertProblem(/broken link references\/gone\.md/u);
  assertProblem(/floor\.md: SKILL\.md doesn't link it/u);
  edit(FLOOR, "# The floor", "# The floor\n\n[apps](apps.md)");
  assertProblem(/only SKILL\.md may link/u);
});

test("a link may name a heading", () => {
  edit(SKILL, "(references/floor.md)", "(references/floor.md#checks)");
  assert.deepEqual(checkFormat(root), []);
});

test("a link can't leave the skill folder", () => {
  edit(SKILL, "# Design pass", "# Design pass\n\n[s](../../sources.json)");
  assertProblem(/leaves the skill folder: \.\.\/\.\.\/sources\.json/u);
});

test("a link definition counts as a link", () => {
  edit(FLOOR, "# The floor", "# The floor\n\n[a]: apps.md");
  assertProblem(/links apps\.md, but only SKILL\.md may link/u);
});

test("a footnote isn't a link", () => {
  edit(FLOOR, "# The floor", "# The floor\n\nA claim.[^1]\n\n[^1]: Measured.");
  assert.deepEqual(checkFormat(root), []);
});

test("an outside link isn't followed", () => {
  edit(FLOOR, "# The floor", "# The floor\n\n[w](https://example.com)");
  assert.deepEqual(checkFormat(root), []);
});

test("length", () => {
  edit(FLOOR, "# The floor", `# The floor${"\n".repeat(100)}`);
  assertProblem(/floor\.md: \d+ lines, over 100/u);
});

test("credit lines match sources.json", () => {
  edit(FLOOR, "`skill-v4.13.20`", "`skill-v1.0.0`");
  assertProblem(/credits skill-v1\.0\.0/u);
  edit(FLOOR, "`skill/reference/new-work.md`", "`skill/reference/other.md`");
  assertProblem(/recorded as/u);
  edit(FLOOR, /_Adapted.*\n/u, "");
  assertProblem(/doesn't end with a credit line/u);
});

test("a file sources.json doesn't know", () => {
  writeFileSync(path.join(root, "skills/design-pass/references/x.md"), "x\n");
  assertProblem(/its files aren't the skill's files/u);
});

test("license copies must be real and equal", () => {
  edit("NOTICE.md", "# Notice", "# Changed");
  assertProblem(/NOTICE\.md: the skill's copy differs/u);

  const copy = path.join(root, "skills/design-pass/LICENSE");

  rmSync(copy);
  assertProblem(/LICENSE: the skill folder needs its own copy/u);
  symlinkSync("../../LICENSE", copy);
  assertProblem(/LICENSE: the skill folder needs its own copy/u);
});

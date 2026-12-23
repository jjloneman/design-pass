import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import {
  mkdirSync,
  mkdtempSync,
  readdirSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, test } from "node:test";

import {
  checkWording,
  cleanGitEnvironment,
  collectRuns,
  findShared,
  toWords,
} from "./check-wording.ts";

/** The script under test. */
const SCRIPT = path.join(import.meta.dirname, "check-wording.ts");

let clone = "";
let commit = "";
let hash = "";
let root = "";

/**
 * Runs one git command in the made-up upstream clone.
 *
 * @param args - The command and its arguments.
 */
function git(...args: string[]): string {
  return execFileSync("git", ["-C", clone, ...args], {
    encoding: "utf8",
    env: cleanGitEnvironment(),
  }).trim();
}

/**
 * Writes a JSON file in the made-up repo.
 *
 * @param file - The file's path inside the repo.
 * @param value - What to write.
 */
function writeJson(file: string, value: unknown): void {
  writeFileSync(path.join(root, file), JSON.stringify(value));
}

/** Writes a `sources.json` that matches upstream, but for the overrides. */
function writeSources({
  hash: recorded = hash,
  paths = ["skill/b.md"],
  sha = commit,
  tree = "skill/",
}: {
  /** The hash to record for the one used file. */
  hash?: string;
  /** The upstream paths to list as ignored. */
  paths?: string[];
  /** The commit to record. */
  sha?: string;
  /** The upstream folder to record. */
  tree?: string;
} = {}): void {
  writeJson("sources.json", {
    files: { "SKILL.md": { took: "x", upstream: { "skill/a.md": recorded } } },
    ignored: [{ paths, reason: "unused" }],
    upstream: { commit: sha, release: "v1", repo: "x", tree },
  });
}

/**
 * Writes the made-up skill's one file.
 *
 * @param text - The whole file.
 */
function writeSkill(text: string): void {
  writeFileSync(path.join(root, "skills/design-pass/SKILL.md"), text);
}

/*
 * Builds upstream's tree with git plumbing, so no commit hook of the
 * machine's own runs.
 */
beforeEach(() => {
  clone = mkdtempSync(path.join(tmpdir(), "design-pass-upstream-"));
  root = mkdtempSync(path.join(tmpdir(), "design-pass-wording-"));
  git("init", "--quiet");
  mkdirSync(path.join(clone, "skill"));
  writeFileSync(
    path.join(clone, "skill/a.md"),
    "The quick <!-- note --> brown fox doesn't jump, today.\n",
  );
  writeFileSync(path.join(clone, "skill/b.md"), "Short.\n");
  git("add", ".");
  hash = git("rev-parse", ":skill/a.md");
  commit = git(
    "-c",
    "user.name=t",
    "-c",
    "user.email=t@example.com",
    "commit-tree",
    git("write-tree"),
    "-m",
    "x",
  );
  mkdirSync(path.join(root, "skills/design-pass"), { recursive: true });
  mkdirSync(path.join(root, "scripts"));
  writeFileSync(path.join(root, "skills/design-pass/LICENSE"), "x\n");
  writeJson("scripts/allowed-phrases.json", {});
  writeSkill("Nothing in common here at all.\n");
  writeSources();
});

afterEach(() => {
  rmSync(clone, { force: true, recursive: true });
  rmSync(root, { force: true, recursive: true });
});

test("words ignore case, punctuation, apostrophes and comments", () => {
  assert.deepEqual(toWords("Don’t <!-- a b -->STOP, it's 4.5:1."), [
    "dont",
    "stop",
    "its",
    "4",
    "5",
    "1",
  ]);
});

test("shared runs are joined into the longest stretch", () => {
  const runs = collectRuns(["one two three four five six seven"]);

  assert.deepEqual(
    findShared("zero One, two three FOUR five six. eight", runs),
    ["one two three four five six"],
  );
  assert.deepEqual(findShared("one two three four", runs), []);
  assert.deepEqual(findShared("three four five six seven", runs), [
    "three four five six seven",
  ]);
});

test("a clean skill passes", () => {
  assert.deepEqual(checkWording(clone, root), []);
  assert.equal(spawnSync("node", [SCRIPT, clone, root]).status, 0);
});

test("shared wording fails unless it's allowed", () => {
  writeSkill("A QUICK word: the quick brown fox doesn't rest.\n");

  const phrase = "the quick brown fox doesnt";

  assert.deepEqual(checkWording(clone, root), [
    `SKILL.md: shared with upstream: ${phrase}`,
  ]);
  assert.equal(spawnSync("node", [SCRIPT, clone, root]).status, 1);
  writeJson("scripts/allowed-phrases.json", { [phrase]: "a reason" });
  assert.deepEqual(checkWording(clone, root), []);
});

test("the credit line isn't compared", () => {
  writeSkill(
    "_Adapted and modified from Impeccable `v1` (Apache 2.0): " +
      "`the/quick/brown/fox/doesnt`. See NOTICE.md._\n",
  );
  assert.deepEqual(checkWording(clone, root), []);
});

test("an allowed phrase nothing uses fails", () => {
  writeJson("scripts/allowed-phrases.json", { "not used": "a reason" });
  assert.match(checkWording(clone, root).join(), /no longer needed/u);
});

test("sources.json must match upstream", () => {
  writeSources({ hash: "0".repeat(40) });
  assert.match(checkWording(clone, root).join(), /wrong path or hash/u);
  writeSources({ paths: [] });
  assert.match(checkWording(clone, root).join(), /neither used nor ignored/u);
  writeSources({ paths: ["skill/b.md", "skill/gone.md"] });
  assert.match(checkWording(clone, root).join(), /ignores a missing file/u);
  writeSources({ paths: ["skill/a.md", "skill/b.md"] });
  assert.match(checkWording(clone, root).join(), /listed more than once/u);
});

test("a git hook's variables don't redirect the check", () => {
  const other = path.join(root, "other");

  mkdirSync(other);
  process.env["GIT_DIR"] = other;
  process.env["GIT_INDEX_FILE"] = path.join(other, "index");

  try {
    git("add", ".");
    assert.deepEqual(checkWording(clone, root), []);
    assert.deepEqual(readdirSync(other), []);
  } finally {
    delete process.env["GIT_DIR"];
    delete process.env["GIT_INDEX_FILE"];
  }
});

test("a symlinked path still runs the check", () => {
  const link = path.join(root, "link");

  symlinkSync(import.meta.dirname, link);
  assert.equal(
    spawnSync("node", [path.join(link, "check-wording.ts")]).status,
    2,
  );
});

test("not being able to check exits 2, never 0", () => {
  assert.equal(spawnSync("node", [SCRIPT]).status, 2);
  assert.equal(spawnSync("node", [SCRIPT, "/nowhere", root]).status, 2);
  writeSources({ sha: "0".repeat(40) });
  assert.equal(spawnSync("node", [SCRIPT, clone, root]).status, 2);
  writeSources({ tree: "gone/" });
  assert.equal(spawnSync("node", [SCRIPT, clone, root]).status, 2);
});

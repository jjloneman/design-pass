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
import { afterEach, beforeEach, expect, test, vi } from "vitest";

import { checkFormat } from "./check-format.ts";
import {
  checkWording,
  cleanGitEnvironment,
  collectRuns,
  findShared,
  main,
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

/**
 * Writes the made-up skill's one file.
 *
 * @param text - The whole file.
 */
function writeSkill(text: string): void {
  writeFileSync(path.join(root, "skills/design-pass/SKILL.md"), text);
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
    "The quick <!-- note --> brown fox doesn't jump, today.\n"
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
    "x"
  );

  mkdirSync(path.join(root, "skills/design-pass"), { recursive: true });
  mkdirSync(path.join(root, "scripts"));
  writeFileSync(path.join(root, "skills/design-pass/LICENSE"), "x\n");
  writeJson("scripts/allowed-phrases.json", {});
  writeSkill("Nothing in common here at all.\n");
  writeSources();
});

afterEach(() => {
  vi.restoreAllMocks();
  rmSync(clone, { force: true, recursive: true });
  rmSync(root, { force: true, recursive: true });
});

test("words ignore case, punctuation, apostrophes and comments", () => {
  expect(toWords("Don’t <!-- a b -->STOP, it's 4.5:1.")).toEqual([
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

  expect(findShared("zero One, two three FOUR five six. eight", runs)).toEqual([
    "one two three four five six",
  ]);

  expect(findShared("one two three four", runs)).toEqual([]);

  expect(findShared("three four five six seven", runs)).toEqual([
    "three four five six seven",
  ]);
});

test("a clean skill passes", () => {
  expect(checkWording(clone, root)).toEqual([]);
  expect(spawnSync("node", [SCRIPT, clone, root]).status).toBe(0);
});

test("shared wording fails unless it's allowed", () => {
  writeSkill("A QUICK word: the quick brown fox doesn't rest.\n");

  const phrase = "the quick brown fox doesnt";

  expect(checkWording(clone, root)).toEqual([
    `SKILL.md: shared with upstream: ${phrase}`,
  ]);

  expect(spawnSync("node", [SCRIPT, clone, root]).status).toBe(1);
  writeJson("scripts/allowed-phrases.json", { [phrase]: "a reason" });
  expect(checkWording(clone, root)).toEqual([]);
});

test("the credit line isn't compared", () => {
  writeSkill(
    "_Adapted and modified from Impeccable `v1` (Apache 2.0): " +
      "`the/quick/brown/fox/doesnt`. See NOTICE.md._\n"
  );

  expect(checkWording(clone, root)).toEqual([]);
});

test("an allowed phrase nothing uses fails", () => {
  writeJson("scripts/allowed-phrases.json", { "not used": "a reason" });
  expect(checkWording(clone, root).join()).toMatch(/no longer needed/u);
});

test("sources.json must match upstream", () => {
  writeSources({ hash: "0".repeat(40) });
  expect(checkWording(clone, root).join()).toMatch(/wrong path or hash/u);
  writeSources({ paths: [] });
  expect(checkWording(clone, root).join()).toMatch(/neither used nor ignored/u);
  writeSources({ paths: ["skill/b.md", "skill/gone.md"] });
  expect(checkWording(clone, root).join()).toMatch(/ignores a missing file/u);
  writeSources({ paths: ["skill/a.md", "skill/b.md"] });
  expect(checkWording(clone, root).join()).toMatch(/listed more than once/u);
});

/*
 * The one set of marks both scripts are run on, so they can't drift apart.
 *
 * - Each entry stands in for `SKILL.md`'s in `sources.json`.
 */
test.for([
  { entry: { original: "Rules." }, isValid: true },
  { entry: { took: "x", upstream: { "skill/a.md": "" } }, isValid: true },
  { entry: {}, isValid: false },
  { entry: { original: " " }, isValid: false },
  { entry: { original: "Rules.", took: "x" }, isValid: false },
  { entry: { original: "Rules.", upstream: {} }, isValid: false },
  { entry: { took: "", upstream: { "skill/a.md": "" } }, isValid: false },
  { entry: { took: " ", upstream: { "skill/a.md": "" } }, isValid: false },
  { entry: { took: "x" }, isValid: false },
  { entry: { took: "x", upstream: {} }, isValid: false },
])("both checks read $entry the same way", ({ entry, isValid }) => {
  writeFileSync(path.join(root, "LICENSE"), "x\n");

  writeJson("sources.json", {
    files: { "SKILL.md": entry },
    ignored: [],
    upstream: { commit, release: "v1", repo: "x", tree: "skill/" },
  });

  const problem =
    'sources.json: SKILL.md: needs "original", or "took" and "upstream"';

  expect(checkFormat(root).includes(problem)).toBe(!isValid);
  expect(checkWording(clone, root).includes(problem)).toBe(!isValid);
});

test("an original file's wording is still compared", () => {
  writeJson("sources.json", {
    files: { "SKILL.md": { original: "Rules." } },
    ignored: [{ paths: ["skill/a.md", "skill/b.md"], reason: "unused" }],
    upstream: { commit, release: "v1", repo: "x", tree: "skill/" },
  });

  expect(checkWording(clone, root)).toEqual([]);
  writeSkill("The quick brown fox doesn't rest.\n");
  expect(checkWording(clone, root).join()).toMatch(/shared with upstream/u);
});

test("a git hook's variables don't redirect the check", () => {
  const other = path.join(root, "other");

  mkdirSync(other);
  process.env.GIT_DIR = other;
  process.env.GIT_INDEX_FILE = path.join(other, "index");

  try {
    git("add", ".");
    expect(checkWording(clone, root)).toEqual([]);
    expect(readdirSync(other)).toEqual([]);
  } finally {
    delete process.env.GIT_DIR;
    delete process.env.GIT_INDEX_FILE;
  }
});

test("a symlinked path still runs the check", () => {
  const link = path.join(root, "link");

  symlinkSync(import.meta.dirname, link);

  expect(spawnSync("node", [path.join(link, "check-wording.ts")]).status).toBe(
    2
  );
});

test("not being able to check exits 2, never 0", () => {
  expect(spawnSync("node", [SCRIPT]).status).toBe(2);
  expect(spawnSync("node", [SCRIPT, "/nowhere", root]).status).toBe(2);
  writeSources({ sha: "0".repeat(40) });
  expect(spawnSync("node", [SCRIPT, clone, root]).status).toBe(2);
  writeSources({ tree: "gone/" });
  expect(spawnSync("node", [SCRIPT, clone, root]).status).toBe(2);
});

test("the result is printed, and is also the exit code", () => {
  const error = vi.spyOn(console, "error").mockReturnValue();
  const log = vi.spyOn(console, "log").mockReturnValue();

  expect(main([clone, root])).toBe(0);
  expect(log).toHaveBeenLastCalledWith("Wording: ok");
  expect(error).not.toHaveBeenCalled();
  writeSkill("The quick brown fox doesn't rest.\n");
  expect(main([clone, root])).toBe(1);
  expect(log).toHaveBeenLastCalledWith("Wording: failed");

  expect(error).toHaveBeenCalledExactlyOnceWith(
    "SKILL.md: shared with upstream: the quick brown fox doesnt"
  );

  expect(main([])).toBe(2);
  expect(main(["/nowhere"])).toBe(2);
  writeSources({ tree: "gone/" });
  expect(main([clone, root])).toBe(2);
  expect(log).toHaveBeenLastCalledWith("Wording: not checked");
});

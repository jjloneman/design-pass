import { execFileSync, spawnSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

import { cleanGitEnvironment } from "./check-wording.ts";
import { fetchUpstream, main, UPSTREAM_FOLDER } from "./fetch-upstream.ts";

/** The script under test. */
const SCRIPT = path.join(import.meta.dirname, "fetch-upstream.ts");

let commit = "";
let folder = "";
let root = "";
let upstream = "";

/**
 * Runs one git command in a folder.
 *
 * @param where - The folder.
 * @param args - The command and its arguments.
 */
function git(where: string, ...args: string[]): string {
  return execFileSync("git", ["-C", where, ...args], {
    encoding: "utf8",
    env: cleanGitEnvironment(),
    stdio: ["ignore", "pipe", "ignore"],
  }).trim();
}

/** Lists what the download left in the repo's folder. */
function listDownloads(): string[] {
  return readdirSync(root).filter((name) => name.startsWith(UPSTREAM_FOLDER));
}

/**
 * Commits one file to the made-up upstream with git plumbing, so no commit hook
 * of the machine's own runs, and returns the commit's SHA.
 *
 * @param text - The file's text.
 */
function makeCommit(text: string): string {
  writeFileSync(path.join(upstream, "a.md"), text);
  git(upstream, "add", ".");

  const sha = git(
    upstream,
    "-c",
    "user.name=t",
    "-c",
    "user.email=t@example.com",
    "commit-tree",
    git(upstream, "write-tree"),
    "-m",
    "x"
  );

  git(upstream, "update-ref", "HEAD", sha);

  return sha;
}

/**
 * Writes a `sources.json` that records one upstream commit.
 *
 * @param sha - The commit to record.
 */
function writeSources(sha: string): void {
  const repo = pathToFileURL(upstream).href;

  writeFileSync(
    path.join(root, "sources.json"),
    JSON.stringify({ upstream: { commit: sha, repo } })
  );
}

beforeEach(() => {
  root = mkdtempSync(path.join(tmpdir(), "design-pass-fetch-"));
  upstream = mkdtempSync(path.join(tmpdir(), "design-pass-upstream-"));
  folder = path.join(root, UPSTREAM_FOLDER);
  git(upstream, "init", "--quiet");
  commit = makeCommit("one\n");
  writeSources(commit);
  vi.spyOn(console, "error").mockReturnValue();
  vi.spyOn(console, "log").mockReturnValue();
});

afterEach(() => {
  vi.restoreAllMocks();
  rmSync(root, { force: true, recursive: true });
  rmSync(upstream, { force: true, recursive: true });
});

test("the recorded commit is downloaded once, with no files checked out", () => {
  expect(fetchUpstream(root)).toBe(true);
  expect(git(folder, "cat-file", "blob", `${commit}:a.md`)).toBe("one");
  expect(readdirSync(folder)).toEqual([".git"]);
  expect(listDownloads()).toEqual([UPSTREAM_FOLDER]);
  rmSync(upstream, { force: true, recursive: true });
  expect(fetchUpstream(root)).toBe(false);
});

test("a newly recorded commit replaces the old copy", () => {
  fetchUpstream(root);

  const next = makeCommit("two\n");

  writeSources(next);
  expect(fetchUpstream(root)).toBe(true);
  expect(git(folder, "cat-file", "blob", `${next}:a.md`)).toBe("two");
  expect(listDownloads()).toEqual([UPSTREAM_FOLDER]);
});

test("a folder that isn't a clone is replaced", () => {
  mkdirSync(folder);
  writeFileSync(path.join(folder, "junk"), "x");
  expect(fetchUpstream(root)).toBe(true);
  expect(existsSync(path.join(folder, "junk"))).toBe(false);
});

test("a failed download keeps the old copy and leaves nothing behind", () => {
  fetchUpstream(root);
  writeSources("0".repeat(40));
  expect(() => fetchUpstream(root)).toThrow(/git/u);
  expect(listDownloads()).toEqual([UPSTREAM_FOLDER]);
  expect(git(folder, "cat-file", "-t", commit)).toBe("commit");
});

test("a git hook's variables don't redirect the download", () => {
  const other = path.join(root, "other");

  mkdirSync(other);
  vi.stubEnv("GIT_DIR", other);

  try {
    expect(fetchUpstream(root)).toBe(true);
    expect(readdirSync(other)).toEqual([]);
  } finally {
    vi.unstubAllEnvs();
  }
});

test("the exit code says whether the commit is there", () => {
  expect(main([root])).toBe(0);
  expect(console.log).toHaveBeenLastCalledWith("Upstream: downloaded");
  expect(main([root])).toBe(0);
  expect(console.log).toHaveBeenLastCalledWith("Upstream: already here");
  writeSources("0".repeat(40));
  expect(main([root])).toBe(1);
  expect(console.log).toHaveBeenLastCalledWith("Upstream: not downloaded");
  expect(spawnSync("node", [SCRIPT, root]).status).toBe(1);
  writeSources(commit);
  expect(spawnSync("node", [SCRIPT, root]).status).toBe(0);
});

/*
 * Downloads the upstream commit `sources.json` records, for `check-wording.ts`.
 *
 * - Usage: `node scripts/fetch-upstream.ts [repo folder]`
 *
 * - It puts that one commit in the repo's `.impeccable/`, which git ignores,
 *   and does nothing when it's already there.
 *
 * - It checks out no files and never runs anything it downloaded.
 *
 * - Exits 0 when the commit is there and 1 when it couldn't get it.
 */

import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, renameSync, rmSync } from "node:fs";
import path from "node:path";

import type { Sources } from "./check-format.ts";

import { cleanGitEnvironment } from "./check-wording.ts";
import { runScript } from "./run-script.ts";

/** The folder the commit goes in, inside the repo's. */
export const UPSTREAM_FOLDER = ".impeccable";

/**
 * Makes sure the recorded upstream commit is in `.impeccable/`, and says
 * whether it had to download it.
 *
 * @param root - The repo's folder.
 */
export function fetchUpstream(root: string): boolean {
  const { upstream } = JSON.parse(
    readFileSync(path.join(root, "sources.json"), "utf8")
  ) as Sources;
  const folder = path.join(root, UPSTREAM_FOLDER);

  if (hasCommit(folder, upstream.commit)) {
    return false;
  }

  // Download beside the real folder and rename at the end, so a download killed
  // partway never leaves a broken copy or one of git's lock files in it.
  const temporary = mkdtempSync(`${folder}-`);

  try {
    runGit(temporary, "init", "--quiet");

    // Turn off git's cleanup, which can go on in the background after the fetch
    // and would still be writing to the folder during the rename.
    runGit(
      temporary,
      "-c",
      "gc.auto=0",
      "-c",
      "maintenance.auto=false",
      "fetch",
      "--quiet",
      "--no-tags",
      "--depth=1",
      "--",
      upstream.repo,
      upstream.commit
    );

    rmSync(folder, { force: true, recursive: true });
    renameSync(temporary, folder);
  } finally {
    rmSync(temporary, { force: true, recursive: true });
  }

  return true;
}

/**
 * Says whether a folder is a git repo that has a commit.
 *
 * @param folder - The folder, which may not exist.
 * @param commit - The commit's full SHA.
 */
function hasCommit(folder: string, commit: string): boolean {
  try {
    runGit(folder, "cat-file", "-e", `${commit}^{commit}`);

    return true;
  } catch {
    return false;
  }
}

/**
 * Runs one git command in a folder, never asking for a login, which GitHub
 * wants for a repo that's gone.
 *
 * @param folder - The folder to run it in.
 * @param args - The command and its arguments.
 */
function runGit(folder: string, ...args: readonly string[]): void {
  execFileSync("git", ["-C", folder, ...args], {
    env: { ...cleanGitEnvironment(), GIT_TERMINAL_PROMPT: "0" },
    stdio: ["ignore", "ignore", "pipe"],
  });
}

/**
 * Downloads the commit, prints the result and returns the exit code.
 *
 * @param args - The command's arguments: the repo's folder, if any.
 */
export function main(args: readonly string[]): number {
  const [root = path.dirname(import.meta.dirname)] = args;

  try {
    console.log(
      fetchUpstream(root) ? "Upstream: downloaded" : "Upstream: already here"
    );

    return 0;
  } catch (error) {
    console.error(String(error));
    console.log("Upstream: not downloaded");

    return 1;
  }
}

runScript(import.meta.url, main);

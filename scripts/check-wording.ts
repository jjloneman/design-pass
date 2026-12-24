/*
 * Compares the skill with the upstream release it was adapted from.
 *
 * - Usage: `node scripts/check-wording.ts <clone of upstream> [repo folder]`
 *
 * - It reads the commit `sources.json` records, whatever the clone has checked
 *   out, and never runs anything from it.
 *
 * - Exits 0 when everything passes, 1 when anything fails, and 2 when it
 *   couldn't check, such as with no clone.
 */

import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";

import {
  CREDIT_LINE,
  findSourceProblems,
  listFiles,
  readSources,
  type Sources,
} from "./check-format.ts";
import { runScript } from "./run-script.ts";

/** How the files upstream has differ from what `sources.json` records. */
export type SourceChanges = {
  /** Upstream paths that are neither used nor ignored. */
  readonly added: readonly string[];

  /** Uses whose upstream file has another hash. */
  readonly changed: readonly SourceUse[];

  /** Ignored paths listed again, as used or as ignored. */
  readonly doubled: readonly string[];

  /** Ignored paths upstream doesn't have. */
  readonly gone: readonly string[];

  /** Uses whose upstream file isn't there. */
  readonly removed: readonly SourceUse[];
};

/** One skill file's use of one upstream file. */
export type SourceUse = {
  /** The skill file, by its path inside the skill folder. */
  readonly file: string;

  /** The recorded git blob hash. */
  readonly hash: string;

  /** The upstream file's path. */
  readonly source: string;
};

/** The exit code for "couldn't check", so it never reads as a pass. */
const EXIT_UNCHECKED = 2;

/** The most output to take from one git command: 64 MiB, in bytes. */
const MAX_GIT_OUTPUT = 64 * 1024 * 1024;

/** How many words in a row count as shared wording. */
const RUN_LENGTH = 5;

/**
 * Checks `sources.json` and the skill's wording against upstream.
 *
 * @param clone - A local clone of upstream that has the recorded commit.
 * @param root - The repo's folder.
 */
export function checkWording(clone: string, root: string): string[] {
  const sources = readSources(root);
  const allowed = JSON.parse(
    readFileSync(path.join(root, "scripts/allowed-phrases.json"), "utf8")
  ) as Readonly<Record<string, string>>;
  const upstream = readUpstream(clone, sources.upstream);
  const problems = findSourceProblems(sources);

  if (upstream.size === 0) {
    throw new Error(`no files under ${sources.upstream.tree} at the commit`);
  }

  const hashes = new Map(
    [...upstream].map(([file, { hash }]) => [file, hash] as const)
  );
  const { added, changed, doubled, gone, removed } = compareSources(
    sources,
    hashes
  );

  problems.push(
    ...[...changed, ...removed].map(
      ({ file, source }) =>
        `sources.json: ${file}: wrong path or hash: ${source}`
    ),
    ...added.map((file) => `sources.json: neither used nor ignored: ${file}`),
    ...gone.map((file) => `sources.json: ignores a missing file: ${file}`),
    ...doubled.map((file) => `sources.json: listed more than once: ${file}`)
  );

  const runs = collectRuns([...upstream.values()].map(({ text }) => text));
  const phrases = Object.keys(allowed);
  const needed = new Set<string>();
  const skillFolder = path.join(root, "skills/design-pass");

  for (const file of listFiles(skillFolder)) {
    if (file === "LICENSE" || file === "NOTICE.md") {
      continue;
    }

    const text = readFileSync(path.join(skillFolder, file), "utf8")
      .split("\n")
      .filter((line) => !CREDIT_LINE.test(line))
      .join("\n");

    for (const shared of findShared(text, runs)) {
      if (phrases.includes(shared)) {
        needed.add(shared);
      } else {
        problems.push(`${file}: shared with upstream: ${shared}`);
      }
    }
  }

  for (const phrase of phrases) {
    if (!needed.has(phrase)) {
      problems.push(`allowed-phrases.json: no longer needed: ${phrase}`);
    }
  }

  return problems;
}

/**
 * Copies the environment without git's own variables. Git sets them for hooks,
 * and they would point a command at the hook's repo instead of its `-C` folder.
 */
export function cleanGitEnvironment(): NodeJS.ProcessEnv {
  return Object.fromEntries(
    Object.entries(process.env).filter(([name]) => !name.startsWith("GIT_"))
  );
}

/**
 * Collects every run of `RUN_LENGTH` words in the given texts.
 *
 * @param texts - The texts to read, each on its own.
 */
export function collectRuns(texts: readonly string[]): Set<string> {
  const runs = new Set<string>();

  for (const text of texts) {
    const words = toWords(text);

    for (let start = 0; start + RUN_LENGTH <= words.length; start += 1) {
      runs.add(words.slice(start, start + RUN_LENGTH).join(" "));
    }
  }

  return runs;
}

/**
 * Compares what `sources.json` records with the files upstream has, which is
 * the one rule for what differs, for every script that asks.
 *
 * @param sources - The parsed `sources.json`.
 * @param hashes - Each upstream file's git blob hash, by its path.
 */
export function compareSources(
  sources: Sources,
  hashes: ReadonlyMap<string, string>
): SourceChanges {
  // An original file records no upstream paths, so it has none to compare.
  const uses = Object.entries(sources.files).flatMap(([file, { upstream }]) =>
    Object.entries(upstream ?? {}).map(([source, hash]) => ({
      file,
      hash,
      source,
    }))
  );
  const ignored = sources.ignored.flatMap(({ paths }) => paths);
  const accounted = [...new Set(uses.map(({ source }) => source)), ...ignored];

  return {
    added: [...hashes.keys()].filter((file) => !accounted.includes(file)),
    changed: uses.filter(
      ({ hash, source }) => hashes.has(source) && hashes.get(source) !== hash
    ),
    doubled: [...new Set(ignored)].filter(
      (file) => accounted.indexOf(file) !== accounted.lastIndexOf(file)
    ),
    gone: [...new Set(ignored)].filter((file) => !hashes.has(file)),
    removed: uses.filter(({ source }) => !hashes.has(source)),
  };
}

/**
 * Finds the longest stretches of a text made of known runs.
 *
 * @param text - The text to search.
 * @param runs - The runs `collectRuns` found upstream.
 */
export function findShared(text: string, runs: ReadonlySet<string>): string[] {
  const words = toWords(text);
  const found: string[] = [];
  let first = -1;

  for (let start = 0; start <= words.length; start += 1) {
    const isShared = runs.has(words.slice(start, start + RUN_LENGTH).join(" "));

    if (isShared && first === -1) {
      first = start;
    } else if (!isShared && first !== -1) {
      found.push(words.slice(first, start + RUN_LENGTH - 1).join(" "));
      first = -1;
    }
  }

  return found;
}

/**
 * Splits text into lowercase words, dropping punctuation and comments.
 *
 * @param text - The text to split.
 */
export function toWords(text: string): string[] {
  return text
    .replace(/<!--[\s\S]*?-->/gu, " ")
    .replace(/['’]/gu, "")
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter((word) => word !== "");
}

/**
 * Reads each upstream file's blob hash and text at the recorded commit.
 *
 * @param clone - A local clone of upstream that has the commit.
 * @param upstream - The recorded upstream version.
 */
function readUpstream(
  clone: string,
  upstream: Sources["upstream"]
): Map<
  string,
  {
    /** The file's git blob hash. */
    hash: string;

    /** The file's text. */
    text: string;
  }
> {
  const { commit, tree } = upstream;

  /**
   * Runs one read-only git command in the clone.
   *
   * @param args - The command and its arguments.
   */
  const git = (...args: string[]): string =>
    execFileSync("git", ["-C", clone, ...args], {
      encoding: "utf8",
      env: cleanGitEnvironment(),
      maxBuffer: MAX_GIT_OUTPUT,
      stdio: ["ignore", "pipe", "pipe"],
    });
  const listing = git("ls-tree", "-r", "-z", commit, "--", tree);

  return new Map(
    listing
      .split("\0")
      .filter((line) => line !== "")
      .map((line) => {
        // Each entry is `<mode> <type> <hash>`, a tab, then the path.
        const tab = line.indexOf("\t");
        const hash = line.slice(line.lastIndexOf(" ", tab) + 1, tab);

        return [
          line.slice(tab + 1),
          { hash, text: git("cat-file", "blob", hash) },
        ];
      })
  );
}

/**
 * Runs the check, prints each problem and returns the exit code.
 *
 * @param args - The command's arguments: the clone, then the repo's folder.
 */
export function main(args: readonly string[]): number {
  const [clone, root = path.dirname(import.meta.dirname)] = args;

  try {
    if (clone === undefined) {
      throw new Error("pass the path of a local clone of upstream");
    }

    const problems = checkWording(clone, root);

    for (const problem of problems) {
      console.error(problem);
    }

    console.log(problems.length === 0 ? "Wording: ok" : "Wording: failed");

    return problems.length === 0 ? 0 : 1;
  } catch (error) {
    console.error(String(error));
    console.log("Wording: not checked");

    return EXIT_UNCHECKED;
  }
}

runScript(import.meta.url, main);

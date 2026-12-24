/*
 * Compares the upstream files the skill draws on with upstream's newest
 * release, and reports what changed.
 *
 * - Usage: `node scripts/compare-upstream.ts [--issue | --release <tag>]
 *   [repo folder]`
 *
 * - It reads file names and hashes from GitHub's API, so it downloads no file
 *   and runs nothing of upstream's.
 *
 * - It prints the report. `--release` compares with a release other than the
 *   newest. `--issue` also keeps the issue up to date, in the repo
 *   `GITHUB_REPOSITORY` names and with `GITHUB_TOKEN`. Only the workflow can
 *   use it, since a run finds only issues the workflow's own account opened.
 *
 * - Exits 0 when it compared, whether or not anything differs, and 2 when it
 *   couldn't.
 */

import path from "node:path";
import { parseArgs } from "node:util";

import {
  findSourceProblems,
  readSources,
  type Sources,
} from "./check-format.ts";
import { compareSources, type SourceUse } from "./check-wording.ts";
import { createClient, type GitHubClient } from "./github-client.ts";
import { runScript } from "./run-script.ts";
import {
  type Change,
  renderIssue,
  type Report,
  updateIssue,
} from "./upstream-issue.ts";

/** `sources.json`, with the part only this script reads. */
type FullSources = {
  /** The points where the skill differs from upstream on purpose. */
  readonly diverged: readonly string[];
} & Sources;

/** The parts of a GitHub release the script reads. */
type Release = {
  /** Whether it isn't published yet. */
  readonly draft: boolean;

  /** Whether it's a beta. */
  readonly prerelease: boolean;

  /** Its tag. */
  readonly tag_name: string;
};

/** The parts of a git tree, as GitHub answers it, the script reads. */
type Tree = {
  /** The files and folders in it. */
  readonly tree: readonly {
    /** The path inside the tree. */
    readonly path: string;

    /** The git hash. */
    readonly sha: string;

    /** `blob` for a file and `tree` for a folder. */
    readonly type: string;
  }[];

  /** Whether GitHub left entries out. */
  readonly truncated: boolean;
};

/** The exit code for "couldn't compare", so it never reads as no change. */
const EXIT_UNCHECKED = 2;

/** Matches a full commit SHA. */
const FULL_SHA = /^[0-9a-f]{40}$/u;

/** Matches a repo's URL on GitHub, capturing its `name` with its owner. */
const REPO_URL = /^https:\/\/github\.com\/(?<name>[\w-]+\/[\w.-]+)$/u;

/** Matches a repo's name with its owner. */
const REPOSITORY = /^[\w-]+\/[\w.-]+$/u;

/**
 * Matches the tag of a skill release. Upstream also releases a command line
 * tool and others from the same repo, under other prefixes.
 */
const SKILL_TAG = /^skill-v\d+\.\d+\.\d+$/u;

/** Compares what `sources.json` records with an upstream release. */
export async function compareUpstream({
  client,
  release: asked,
  root,
}: {
  /** The client to read GitHub with. */
  client: GitHubClient;

  /** The release to compare with, in place of the newest. */
  release?: string | undefined;

  /** The repo's folder. */
  root: string;
}): Promise<Report> {
  const sources = readSources(root) as FullSources;
  const { upstream } = sources;
  const [problem] = findSourceProblems(sources);
  const { name } = REPO_URL.exec(upstream.repo)?.groups ?? {};

  if (problem !== undefined) {
    throw new Error(problem);
  }

  if (name === undefined) {
    throw new Error(`sources.json: not a GitHub repo: ${upstream.repo}`);
  }

  for (const tag of [upstream.release, asked ?? upstream.release]) {
    if (!SKILL_TAG.test(tag)) {
      throw new Error(`not a skill release: ${tag}`);
    }
  }

  const release = asked ?? (await findNewest(client, name));
  const report = {
    diverged: sources.diverged,
    recordedCommit: upstream.commit,
    recordedRelease: upstream.release,
    repo: upstream.repo,
  };

  // The newest is older than the recorded one after a release is withdrawn,
  // which leaves nothing to take.
  if (asked === undefined && compareTags(release, upstream.release) < 0) {
    return {
      ...report,
      changes: [],
      commit: upstream.commit,
      release: upstream.release,
    };
  }

  const { sha: commit } = (await client.read(
    `/repos/${name}/commits/refs/tags/${release}`
  )) as {
    /** The commit the tag points at. */
    sha: string;
  };

  if (!FULL_SHA.test(commit)) {
    throw new Error(`no commit for ${release}`);
  }

  const hashes = await readHashes({
    client,
    commit,
    folder: upstream.tree,
    name,
  });
  const { added, changed, removed } = compareSources(sources, hashes);

  return {
    ...report,
    changes: [
      ...groupUses("changed", changed, hashes),
      ...groupUses("removed", removed, hashes),
      ...[...hashes]
        .filter(([file]) => added.includes(file))
        .map(([file, hash]): Change => ({
          files: [],
          hash,
          kind: "added",
          path: file,
        })),
    ],
    commit,
    release,
  };
}

/**
 * Orders two skill releases' tags by version, as a sort does, so that `.10`
 * comes after `.9`.
 *
 * @param left - One tag.
 * @param right - The other.
 */
function compareTags(left: string, right: string): number {
  return left.localeCompare(right, "en", { numeric: true });
}

/**
 * Finds the newest finished skill release's tag. Upstream publishes each one
 * as a prerelease first, and finishes only some.
 *
 * @param client - The client to read GitHub with.
 * @param name - The upstream repo, as `owner/name`.
 */
async function findNewest(client: GitHubClient, name: string): Promise<string> {
  const releases = (await client.list(`/repos/${name}/releases`)) as Release[];
  const newest = releases
    .filter(({ draft, prerelease }) => !draft && !prerelease)
    .map(({ tag_name: tag }) => tag)
    .filter((tag) => SKILL_TAG.test(tag))
    .sort(compareTags)
    .at(-1);

  if (newest === undefined) {
    throw new Error(`no finished skill release in ${name}`);
  }

  return newest;
}

/**
 * Turns uses into one change per upstream file, naming every skill file that
 * draws on it.
 *
 * @param kind - What happened to the files.
 * @param uses - The uses.
 * @param hashes - Each upstream file's hash now.
 */
function groupUses(
  kind: Change["kind"],
  uses: readonly SourceUse[],
  hashes: ReadonlyMap<string, string>
): Change[] {
  return [...Map.groupBy(uses, ({ source }) => source)].map(
    ([source, group]) => ({
      files: group.map(({ file }) => file),
      hash: hashes.get(source) ?? "",
      kind,
      path: source,
    })
  );
}

/** Reads the git blob hash of every file under one upstream folder. */
async function readHashes({
  client,
  commit,
  folder,
  name,
}: {
  /** The client to read GitHub with. */
  client: GitHubClient;

  /** The commit to read. */
  commit: string;

  /** The folder, ending in a slash. */
  folder: string;

  /** The upstream repo, as `owner/name`. */
  name: string;
}): Promise<Map<string, string>> {
  const trees = `/repos/${name}/git/trees`;
  const top = (await client.read(`${trees}/${commit}`)) as Tree;
  const found = top.tree.find(
    (entry) => entry.type === "tree" && `${entry.path}/` === folder
  );

  if (found === undefined) {
    throw new Error(`no ${folder} folder upstream at ${commit}`);
  }

  const { tree, truncated } = (await client.read(
    `${trees}/${found.sha}?recursive=1`
  )) as Tree;

  if (truncated) {
    throw new Error(`GitHub cut the list of files in ${folder} short`);
  }

  return new Map(
    tree
      .filter(({ type }) => type === "blob")
      .map((entry) => [`${folder}${entry.path}`, entry.sha])
  );
}

/**
 * Compares, prints the report, updates the issue when asked to, and returns
 * the exit code.
 *
 * @param args - The command's arguments.
 */
export async function main(args: readonly string[]): Promise<number> {
  try {
    const {
      positionals: [root = path.dirname(import.meta.dirname)],
      values: { issue = false, release },
    } = parseArgs({
      allowPositionals: true,
      args: [...args],
      options: { issue: { type: "boolean" }, release: { type: "string" } },
    });
    const {
      GITHUB_ACTIONS: isAction,
      GITHUB_REPOSITORY: repository = "",
      GITHUB_TOKEN: token = "",
    } = process.env;

    if (issue && release !== undefined) {
      throw new Error("--issue only reports the newest release");
    }

    if (issue && isAction !== "true") {
      throw new Error("--issue only runs in GitHub Actions");
    }

    if (issue && (token === "" || !REPOSITORY.test(repository))) {
      throw new Error("--issue needs GITHUB_REPOSITORY and GITHUB_TOKEN");
    }

    const client = createClient(token);
    const report = await compareUpstream({ client, release, root });
    const { changes } = report;

    if (changes.length > 0) {
      console.log(renderIssue(report));
    }

    console.log(`Differences from ${report.release}: ${changes.length}`);

    if (issue) {
      console.log(
        `Issue: ${await updateIssue({ client, report, repository })}`
      );
    }

    return 0;
  } catch (error) {
    console.error(String(error));
    console.log("Upstream: not compared");

    return EXIT_UNCHECKED;
  }
}

runScript(import.meta.url, main);

/*
 * The one issue that reports what changed upstream: its text, and whether a
 * run opens, updates, closes or leaves it.
 *
 * - Its first line is hidden and lists a short hash per change, so a later run
 *   knows what a closed issue already showed.
 *
 * - Only issues the workflow's own account opened count, since anyone can write
 *   that hidden line in a public repo.
 */

import { createHash } from "node:crypto";

import type { GitHubClient } from "./github-client.ts";

/** One upstream file that differs from what `sources.json` records. */
export type Change = {
  /** The skill files that draw on it, or none for a new file. */
  readonly files: readonly string[];

  /** Its git blob hash now, or an empty text when it's gone. */
  readonly hash: string;

  /** What happened to it. */
  readonly kind: "added" | "changed" | "removed";

  /** Its path upstream. */
  readonly path: string;
};

/** What a run found, with what the issue needs to describe it. */
export type Report = {
  /** What differs, in the order to list it. */
  readonly changes: readonly Change[];

  /** The commit of the release compared with. */
  readonly commit: string;

  /** The points where the skill differs from upstream on purpose. */
  readonly diverged: readonly string[];

  /** The commit `sources.json` records. */
  readonly recordedCommit: string;

  /** The release `sources.json` records. */
  readonly recordedRelease: string;

  /** The release compared with. */
  readonly release: string;

  /** The upstream repo's URL. */
  readonly repo: string;
};

/** The parts of a GitHub issue a run reads. */
type Issue = {
  /** Its text, or `null` when it has none. */
  readonly body: null | string;

  /** Its number. */
  readonly number: number;

  /** Set when it's a pull request, which GitHub lists with the issues. */
  readonly pull_request?: unknown;

  /** `open` or `closed`. */
  readonly state: string;

  /** Its title. */
  readonly title: string;

  /** Who opened it. */
  readonly user: {
    /** The account's name. */
    readonly login: string;
  };
};

/** A closed issue, for what it already showed. */
type Seen = {
  /** The short hash of each change it listed. */
  readonly digests: ReadonlySet<string>;

  /** Its number. */
  readonly number: number;
};

/** The issue's title, which also finds one whose hidden line was deleted. */
export const ISSUE_TITLE = "chore(skill): 🧹 review what changed in impeccable";

/** The account a workflow's token acts as. */
const BOT = "github-actions[bot]";

/**
 * How much of a change's SHA-256 hash the hidden line keeps, in hex digits.
 *
 * - 12 is this repo's own choice: short enough for hundreds of changes to fit,
 *   and long enough that two never match by chance.
 */
const DIGEST_LENGTH = 12;

/** Matches the hidden first line, capturing its `digests`. */
const HIDDEN_LINE =
  /^<!-- compare-upstream:(?<digests>(?: [0-9a-f]+)*) -->(?:\r?\n|$)/u;

/** The heading for each kind of change, in the order to list them. */
const HEADINGS = {
  added: "➕ New files",
  changed: "✏️ Changed files this skill uses",
  removed: "➖ Removed files this skill uses",
} as const satisfies Record<Change["kind"], string>;

/** The label the issue gets. */
const LABEL = "🔧 tooling";

/**
 * The most files to name under one heading: this repo's own choice, since
 * GitHub limits how long an issue may be.
 */
const MAX_LISTED = 100;

/** Matches a path that's safe to show, as every one was in December 2026. */
const PLAIN_PATH = /^[\w./-]+$/u;

/** How many digits of a commit's SHA to show. */
const SHORT_SHA = 7;

/**
 * Writes the issue's text.
 *
 * @param report - What the run found.
 * @param seen - The newest closed issue, if there is one.
 */
export function renderIssue(report: Report, seen?: Seen): string {
  const { changes, commit, diverged, recordedCommit, recordedRelease } = report;
  const { release, repo } = report;
  const old = changes.filter((change) => isSeen(change, seen));
  const recent = changes.filter((change) => !isSeen(change, seen));
  const parts = [
    `<!-- compare-upstream:${changes.map((change) => ` ${digest(change)}`).join("")} -->`,
    "> **🔭 Upstream comparison**: written by the `🔭 Upstream` workflow, which replaces this text whenever the list changes. Put notes in a comment.",
    "## 🏷️ Releases",
    [
      `- **Recorded:** \`${recordedRelease}\` at \`${recordedCommit.slice(0, SHORT_SHA)}\``,
      `- **Compared with:** [\`${release}\`](${repo}/releases/tag/${release}) at \`${commit.slice(0, SHORT_SHA)}\``,
      ...(release === recordedRelease && commit !== recordedCommit
        ? ["- **The tag moved** to another commit since it was recorded."]
        : []),
      `- [Everything that changed between them](${repo}/compare/${recordedCommit}...${commit})`,
    ].join("\n"),
    ...renderChanges(recent, report),
  ];

  if (seen !== undefined && old.length > 0) {
    parts.push(
      `<details><summary>Already listed in #${seen.number}, which was closed: ${old.length}</summary>`,
      ...renderChanges(old, report),
      "</details>"
    );
  }

  parts.push(
    "## 🛠️ Next steps",
    [
      "- Read each change, and check it against the deliberate differences below.",
      "- Take what helps by hand, in this project's own words.",
      '- Record the newer release, as `AGENTS.md` says under "Taking a newer Impeccable release", even when nothing was taken. Only that dismisses a change for good.',
      "- Closing this without recording it keeps it closed until something else changes.",
    ].join("\n"),
    `<details><summary>Deliberate differences: ${diverged.length}</summary>`,
    diverged.map((point) => `- ${point}`).join("\n"),
    "</details>"
  );

  return `${parts.join("\n\n")}\n`;
}

/** Brings the issue in line with what a run found, and says what it did. */
export async function updateIssue({
  client,
  report,
  repository,
}: {
  /** The client to call GitHub with. */
  client: GitHubClient;

  /** What the run found. */
  report: Report;

  /** The repo to keep the issue in, as `owner/name`. */
  repository: string;
}): Promise<string> {
  const path = `/repos/${repository}/issues`;
  const { open, seen } = findIssues(
    (await client.list(
      `${path}?creator=${encodeURIComponent(BOT)}&state=all`
    )) as Issue[]
  );

  if (report.changes.length === 0) {
    if (open === undefined) {
      return "no issue needed";
    }

    // The hidden line is emptied, so a change this never got an answer to is
    // reported again if it comes back.
    await client.write("PATCH", `${path}/${open.number}`, {
      body: "<!-- compare-upstream: -->\n\nNothing differs any more.\n",
      state: "closed",
      state_reason: "completed",
    });

    return `closed #${open.number}`;
  }

  const body = renderIssue(report, seen);

  // An open issue stays open even when a closed one lists all of this, since
  // the owner may have reopened it.
  if (open !== undefined) {
    if (open.body?.trimEnd() === body.trimEnd()) {
      return `#${open.number} is up to date`;
    }

    await client.write("PATCH", `${path}/${open.number}`, { body });

    return `updated #${open.number}`;
  }

  if (
    seen !== undefined &&
    report.changes.every((change) => isSeen(change, seen))
  ) {
    return `nothing new since #${seen.number} was closed`;
  }

  await client.write("POST", path, {
    assignees: [repository.slice(0, repository.indexOf("/"))],
    body,
    labels: [LABEL],
    title: ISSUE_TITLE,
  });

  return "opened an issue";
}

/**
 * Shortens a change to a hash, which another change to the same file changes.
 *
 * @param change - The change.
 */
function digest({ hash, kind, path }: Change): string {
  return createHash("sha256")
    .update(`${kind} ${path} ${hash}`)
    .digest("hex")
    .slice(0, DIGEST_LENGTH);
}

/**
 * Finds the open issue to keep up to date and the newest closed one.
 *
 * @param issues - Every issue the workflow's account opened.
 */
function findIssues(issues: readonly Issue[]): {
  /** The open issue, if there is one. */
  open: Issue | undefined;

  /** The newest closed issue, if there is one. */
  seen: Seen | undefined;
} {
  const own = issues
    .filter(
      ({ pull_request: pullRequest, user }) =>
        pullRequest === undefined && user.login === BOT
    )
    .map((issue) => ({
      digests: HIDDEN_LINE.exec(issue.body ?? "")?.groups?.digests,
      issue,
    }))
    .sort((left, right) => right.issue.number - left.issue.number);

  /** Whether an issue is still open. */
  const isOpen = ({ issue }: (typeof own)[number]): boolean =>
    issue.state === "open";

  const open =
    own.find((entry) => isOpen(entry) && entry.digests !== undefined) ??
    own.find((entry) => isOpen(entry) && entry.issue.title === ISSUE_TITLE);
  const [seen] = own.flatMap((entry) =>
    isOpen(entry) || entry.digests === undefined
      ? []
      : [
          {
            digests: new Set(entry.digests.trim().split(" ")),
            number: entry.issue.number,
          },
        ]
  );

  return { open: open?.issue, seen };
}

/**
 * Says whether a closed issue already listed a change.
 *
 * @param change - The change.
 * @param seen - The newest closed issue, if there is one.
 */
function isSeen(change: Change, seen: Seen | undefined): boolean {
  return seen?.digests.has(digest(change)) === true;
}

/**
 * Writes a heading and a list for each kind of change there is.
 *
 * @param changes - The changes to list.
 * @param report - What the run found, for its links.
 */
function renderChanges(
  changes: readonly Change[],
  { commit, recordedCommit, repo }: Report
): string[] {
  return (["changed", "removed", "added"] as const).flatMap((kind) => {
    const group = changes.filter((change) => change.kind === kind);
    const plain = group.filter(({ path }) => PLAIN_PATH.test(path));
    const listed = plain.slice(0, MAX_LISTED);
    const unusual = group.length - plain.length;
    const lines = listed.map(({ files, path }) => {
      // A removed file has a history only up to where it was last recorded.
      const at = kind === "removed" ? recordedCommit : commit;
      const users = files.map((file) => `\`${file}\``).join(", ");

      return `- [\`${path}\`](${repo}/commits/${at}/${path})${users === "" ? "" : `, used by ${users}`}`;
    });

    if (plain.length > listed.length) {
      lines.push(`- And ${plain.length - listed.length} more.`);
    }

    if (unusual > 0) {
      lines.push(`- Not shown, for unusual characters in the path: ${unusual}`);
    }

    return group.length === 0
      ? []
      : [`### ${HEADINGS[kind]}: ${group.length}`, lines.join("\n")];
  });
}

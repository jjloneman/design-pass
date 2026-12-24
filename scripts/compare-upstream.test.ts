import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

import { main } from "./compare-upstream.ts";
import { ISSUE_TITLE } from "./upstream-issue.ts";

/** What the script sends in one request that changes something. */
type Write = {
  /** The parsed JSON body. */
  body: Record<string, unknown>;

  /** The method and path, such as `POST /repos/me/skill/issues`. */
  call: string;
};

/** The script under test. */
const SCRIPT = path.join(import.meta.dirname, "compare-upstream.ts");

/** The account the workflow's token acts as. */
const BOT = "github-actions[bot]";

/** The commit the made-up `sources.json` records. */
const OLD = "a".repeat(40);

/** The commit of the made-up newest release. */
const NEW = "b".repeat(40);

/** Upstream's API address. */
const UPSTREAM = "/repos/up/stream";

/** Upstream's files at the recorded commit, by path under `skill/`. */
const FILES: Readonly<Record<string, string>> = {
  "a.md": "1",
  "b.md": "2",
  "ignored.md": "3",
  "sub/d.md": "7",
};

let answers: Record<string, unknown> = {};
let requests: {
  /** The headers sent. */
  headers: Record<string, string>;

  /** The address asked. */
  url: string;
}[] = [];
let root = "";
let writes: Write[] = [];

/**
 * Builds one issue as GitHub lists it, opened by the workflow.
 *
 * @param fields - What differs from an open issue with no text.
 */
function issue(fields: Record<string, unknown>): Record<string, unknown> {
  return {
    body: null,
    number: 1,
    state: "open",
    title: ISSUE_TITLE,
    user: { login: BOT },
    ...fields,
  };
}

/**
 * Leaves out what GitHub leaves out of an answer unless the address asks for
 * it: closed issues, and files in folders below the one asked for.
 *
 * @param answer - The full answer.
 * @param query - The address's query.
 */
function narrow(answer: unknown, query: URLSearchParams): unknown {
  if (Array.isArray(answer)) {
    return query.get("state") === "all"
      ? answer
      : answer.filter(
          (item: Record<string, unknown>) => item.state !== "closed"
        );
  }

  const { tree } = answer as {
    /** The files and folders, when it's a tree. */
    tree?: {
      /** The path inside the tree. */
      path: string;
    }[];
  };

  return tree === undefined || query.get("recursive") === "1"
    ? answer
    : {
        ...(answer as object),
        tree: tree.filter((entry) => !entry.path.includes("/")),
      };
}

/** Joins everything the script printed. */
function output(): string {
  return vi
    .mocked(console.log)
    .mock.calls.map(([line]) => String(line))
    .join("\n");
}

/**
 * Builds a release as GitHub lists it.
 *
 * @param tag - Its tag.
 * @param flags - `draft` or `prerelease`, when it's one.
 */
function release(
  tag: string,
  flags: Record<string, boolean> = {}
): Record<string, unknown> {
  return { draft: false, prerelease: false, tag_name: tag, ...flags };
}

/**
 * Runs the script as the workflow does, and returns the text it wrote.
 *
 * @param issues - The issues the repo has already.
 */
async function report(issues: unknown[] = []): Promise<string> {
  answers["/repos/me/skill/issues"] = issues;
  writes = [];
  expect(await main(["--issue", root])).toBe(0);

  return String(writes[0]?.body.body);
}

/**
 * Sets upstream's files at the newest release.
 *
 * @param files - Each file's hash, by its path under `skill/`.
 */
function setFiles(files: Readonly<Record<string, string>>): void {
  answers[`${UPSTREAM}/git/trees/folder`] = {
    tree: [
      { path: "sub", sha: "9", type: "tree" },
      ...Object.entries(files).map(([file, sha]) => ({
        path: file,
        sha,
        type: "blob",
      })),
    ],
    truncated: false,
  };
}

/**
 * Writes a `sources.json` that matches `FILES`, but for the overrides.
 *
 * @param overrides - The top-level fields to replace.
 */
function writeSources(overrides: Record<string, unknown> = {}): void {
  writeFileSync(
    path.join(root, "sources.json"),
    JSON.stringify({
      diverged: ["No pass adds motion."],
      files: {
        "one.md": {
          took: "x",
          upstream: { "skill/a.md": "1", "skill/b.md": "2" },
        },
        "original.md": { original: "Rules." },
        "two.md": {
          took: "x",
          upstream: { "skill/a.md": "1", "skill/sub/d.md": "7" },
        },
      },
      ignored: [{ paths: ["skill/ignored.md"], reason: "unused" }],
      upstream: {
        commit: OLD,
        release: "skill-v1.9.0",
        repo: "https://github.com/up/stream",
        tree: "skill/",
      },
      ...overrides,
    })
  );
}

beforeEach(() => {
  root = mkdtempSync(path.join(tmpdir(), "design-pass-compare-"));
  requests = [];
  writes = [];

  answers = {
    [`${UPSTREAM}/commits/refs/tags/skill-v1.10.0`]: { sha: NEW },
    [`${UPSTREAM}/commits/refs/tags/skill-v1.9.0`]: { sha: OLD },
    [`${UPSTREAM}/git/trees/${NEW}`]: {
      tree: [
        { path: "skill", sha: "wrong", type: "blob" },
        { path: "skill", sha: "folder", type: "tree" },
      ],
    },
    [`${UPSTREAM}/git/trees/${OLD}`]: {
      tree: [{ path: "skill", sha: "folder", type: "tree" }],
    },
    [`${UPSTREAM}/releases`]: [
      release("skill-v1.9.0"),
      release("skill-v1.10.0"),
      release("skill-v1.8.9"),
      release("skill-v1.11.0", { prerelease: true }),
      release("skill-v1.12.0", { draft: true }),
      release("cli-v3.0.0"),
    ],
  };

  setFiles(FILES);
  writeSources();
  vi.spyOn(console, "error").mockReturnValue();
  vi.spyOn(console, "log").mockReturnValue();
  vi.stubEnv("GITHUB_ACTIONS", "true");
  vi.stubEnv("GITHUB_REPOSITORY", "me/skill");
  vi.stubEnv("GITHUB_TOKEN", "token");

  vi.stubGlobal(
    "fetch",
    async (
      url: string,
      options: {
        /** What's sent, if anything. */
        body?: string;

        /** The headers. */
        headers: Record<string, string>;

        /** The HTTP method. */
        method: string;
      }
    ) => {
      const { pathname, searchParams } = new URL(url);
      const found =
        answers[pathname] === undefined
          ? undefined
          : narrow(answers[pathname], searchParams);
      const page = Number(searchParams.get("page") ?? "1");

      requests.push({ headers: options.headers, url });

      if (options.method !== "GET") {
        writes.push({
          body: JSON.parse(options.body ?? "") as Write["body"],
          call: `${options.method} ${pathname}`,
        });

        return Promise.resolve(Response.json({}));
      }

      return Promise.resolve(
        found === undefined
          ? new Response("", { status: 404 })
          : Response.json(
              Array.isArray(found)
                ? found.slice((page - 1) * 100, page * 100)
                : found
            )
      );
    }
  );
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  rmSync(root, { force: true, recursive: true });
});

test("the same files as recorded report nothing", async () => {
  expect(await main([root])).toBe(0);
  expect(output()).toBe("Differences from skill-v1.10.0: 0");
  expect(writes).toEqual([]);
});

test("each kind of change is listed with the skill files it touches", async () => {
  setFiles({
    "a.md": "changed",
    "c.md": "4",
    "ignored.md": "changed",
    "sub/d.md": "7",
  });

  expect(await main([root])).toBe(0);

  const text = output();

  expect(text).toContain("Changed files this skill uses: 1");

  expect(text).toContain(
    `- [\`skill/a.md\`](https://github.com/up/stream/commits/${NEW}/skill/a.md), used by \`one.md\`, \`two.md\``
  );

  expect(text).toContain("Removed files this skill uses: 1");

  expect(text).toContain(
    `- [\`skill/b.md\`](https://github.com/up/stream/commits/${OLD}/skill/b.md), used by \`one.md\``
  );

  expect(text).toContain("New files: 1");
  expect(text).toMatch(/`skill\/c\.md`\]\(\S+\)$/mu);
  expect(text).toContain("- No pass adds motion.");
  expect(text).not.toContain("ignored.md");
  expect(text).not.toContain("original.md");
  expect(text).not.toContain("The tag moved");
  expect(text).toContain("Differences from skill-v1.10.0: 3");
  expect(writes).toEqual([]);
});

test("an ignored file that's gone isn't reported", async () => {
  setFiles({ "a.md": "1", "b.md": "2", "sub/d.md": "7" });
  expect(await main([root])).toBe(0);
  expect(output()).toBe("Differences from skill-v1.10.0: 0");
});

test("a named release can be older than the recorded one", async () => {
  answers[`${UPSTREAM}/commits/refs/tags/skill-v1.8.0`] = { sha: NEW };
  setFiles({ ...FILES, "a.md": "older" });
  expect(await main(["--release", "skill-v1.8.0", root])).toBe(0);
  expect(output()).toContain("Differences from skill-v1.8.0: 1");
});

test("a newest release older than the recorded one reports nothing", async () => {
  answers[`${UPSTREAM}/releases`] = [release("skill-v1.8.9")];
  setFiles({});
  expect(await main([root])).toBe(0);
  expect(output()).toBe("Differences from skill-v1.9.0: 0");
});

test("a tag that moved is pointed out", async () => {
  answers[`${UPSTREAM}/commits/refs/tags/skill-v1.9.0`] = { sha: NEW };
  setFiles({ ...FILES, "a.md": "changed" });
  expect(await main(["--release", "skill-v1.9.0", root])).toBe(0);
  expect(output()).toContain("**The tag moved**");
});

test("every page of releases is read", async () => {
  answers[`${UPSTREAM}/releases`] = [
    ...Array.from({ length: 100 }, (_item, index) =>
      release(`cli-v1.0.${index}`)
    ),
    release("skill-v1.10.0"),
  ];

  expect(await main([root])).toBe(0);
  expect(output()).toBe("Differences from skill-v1.10.0: 0");
});

test("unusual paths are counted and long lists are cut", async () => {
  setFiles({
    ...FILES,
    "`@someone`.md": "5",
    ...Object.fromEntries(
      Array.from({ length: 103 }, (_item, index) => [`n${index}.md`, "6"])
    ),
  });

  const text = await report();

  expect(text).toContain("New files: 104");
  expect(text).toContain("- And 3 more.");
  expect(text).toContain("unusual characters in the path: 1");
  expect(text).not.toContain("@someone");
});

test("the token goes to GitHub's API only, and only when there is one", async () => {
  await report();
  expect(requests.length).toBeGreaterThan(4);

  for (const { headers, url } of requests) {
    expect(new URL(url).origin).toBe("https://api.github.com");
    expect(headers.authorization).toBe("Bearer token");
  }

  requests = [];
  vi.stubEnv("GITHUB_TOKEN", "");
  await main([root]);
  expect(requests[0]?.headers).not.toHaveProperty("authorization");
});

test("the first change opens an issue, and the next runs keep it", async () => {
  setFiles({ ...FILES, "a.md": "changed" });

  const body = await report();

  expect(writes).toEqual([
    {
      body: {
        assignees: ["me"],
        body,
        labels: ["🔧 tooling"],
        title: ISSUE_TITLE,
      },
      call: "POST /repos/me/skill/issues",
    },
  ]);

  // GitHub may hand the text back without its last line break.
  await report([issue({ body: body.trimEnd(), number: 5 })]);
  expect(writes).toEqual([]);
  expect(output()).toContain("Issue: #5 is up to date");

  setFiles({ ...FILES, "a.md": "changed again" });

  const next = await report([issue({ body, number: 5 })]);

  expect(writes).toEqual([
    { body: { body: next }, call: "PATCH /repos/me/skill/issues/5" },
  ]);

  expect(next).not.toBe(body);
});

test("an open issue closes once nothing differs", async () => {
  const body = await report([issue({ number: 5 })]);

  expect(writes).toEqual([
    {
      body: { body, state: "closed", state_reason: "completed" },
      call: "PATCH /repos/me/skill/issues/5",
    },
  ]);

  await report([issue({ body, number: 5, state: "closed" })]);
  expect(writes).toEqual([]);
  expect(output()).toContain("Issue: no issue needed");

  // Nobody answered the change, so it's reported again if it comes back.
  setFiles({ ...FILES, "a.md": "changed" });
  await report([issue({ body, number: 5, state: "closed" })]);
  expect(writes[0]?.call).toBe("POST /repos/me/skill/issues");
});

test("an issue closed by hand stays closed until something else changes", async () => {
  setFiles({ ...FILES, "a.md": "changed" });

  const closed = issue({ body: await report(), number: 5, state: "closed" });
  const older = issue({
    body: "<!-- compare-upstream: 000000000000 -->",
    number: 4,
    state: "closed",
  });

  await report([older, closed]);
  expect(writes).toEqual([]);
  expect(output()).toContain("Issue: nothing new since #5 was closed");

  setFiles({ ...FILES, "a.md": "changed", "c.md": "4" });

  const [recent = "", seen = ""] = (await report([older, closed])).split(
    "Already listed in #5, which was closed: 1"
  );

  expect(writes[0]?.call).toBe("POST /repos/me/skill/issues");
  expect(recent).toContain("skill/c.md");
  expect(recent).not.toContain("skill/a.md");
  expect(seen).toContain("skill/a.md");
});

test("an issue reopened by hand stays open", async () => {
  setFiles({ ...FILES, "a.md": "changed" });

  const body = await report();
  const next = await report([
    issue({ body, number: 5 }),
    issue({ body, number: 6, state: "closed" }),
  ]);

  expect(writes).toEqual([
    { body: { body: next }, call: "PATCH /repos/me/skill/issues/5" },
  ]);

  expect(next).toContain("Already listed in #6, which was closed: 1");
});

test.for([
  {
    edit: (body: string) => body.replaceAll("\n", "\r\n"),
    name: "Windows line breaks",
  },
  {
    edit: (body: string) => body.slice(0, body.indexOf("\n")),
    name: "nothing after it",
  },
])("the hidden line is read with $name", async ({ edit }) => {
  setFiles({ ...FILES, "a.md": "changed" });

  const body = edit(await report());

  await report([issue({ body, number: 5, state: "closed" })]);
  expect(writes).toEqual([]);
  expect(output()).toContain("Issue: nothing new since #5 was closed");
});

test("only the workflow's own issues count", async () => {
  setFiles({ ...FILES, "a.md": "changed" });

  const body = await report();

  await report([
    issue({ body, number: 6, user: { login: "someone" } }),
    issue({ body, number: 7, pull_request: {} }),
    issue({ body: "A dashboard.", number: 8, title: "Another issue" }),
    issue({ body: "A dashboard.", number: 9, state: "closed" }),
  ]);

  expect(writes[0]?.call).toBe("POST /repos/me/skill/issues");

  // Asking GitHub for only those keeps the list short in a busy repo.
  const { searchParams } = new URL(
    requests.findLast(({ url }) => url.includes("/issues?"))?.url ?? ""
  );

  expect(searchParams.get("creator")).toBe(BOT);
});

test("an open issue that lost its hidden line is found by its title", async () => {
  setFiles({ ...FILES, "a.md": "changed" });
  await report([issue({ body: "Edited.", number: 5 })]);
  expect(writes[0]?.call).toBe("PATCH /repos/me/skill/issues/5");
});

test.for([
  {
    name: "a refused request",
    prepare: () => {
      answers[`${UPSTREAM}/releases`] = undefined;
    },
  },
  {
    name: "a list that isn't one",
    prepare: () => {
      answers[`${UPSTREAM}/releases`] = {};
    },
  },
  {
    name: "a list that never ends",
    prepare: () => {
      answers[`${UPSTREAM}/releases`] = Array.from({ length: 5000 }, () =>
        release("cli-v1.0.0")
      );
    },
  },
  {
    name: "no finished skill release",
    prepare: () => {
      answers[`${UPSTREAM}/releases`] = [release("cli-v1.0.0")];
    },
  },
  {
    name: "a tag with no commit",
    prepare: () => {
      answers[`${UPSTREAM}/commits/refs/tags/skill-v1.10.0`] = { sha: "x" };
    },
  },
  {
    name: "no skill folder",
    prepare: () => {
      answers[`${UPSTREAM}/git/trees/${NEW}`] = { tree: [] };
    },
  },
  {
    name: "a list of files cut short",
    prepare: () => {
      answers[`${UPSTREAM}/git/trees/folder`] = { tree: [], truncated: true };
    },
  },
  {
    name: "a malformed sources.json",
    prepare: () => {
      writeSources({ files: { "one.md": {} } });
    },
  },
  {
    name: "a repo that isn't on GitHub",
    prepare: () => {
      writeSources({
        upstream: {
          commit: OLD,
          release: "skill-v1.9.0",
          repo: "https://example.com/up/stream",
          tree: "skill/",
        },
      });
    },
  },
])("$name exits 2 and writes nothing", async ({ prepare }) => {
  prepare();
  answers["/repos/me/skill/issues"] = [issue({ number: 5 })];
  expect(await main(["--issue", root])).toBe(2);
  expect(output()).toBe("Upstream: not compared");
  expect(writes).toEqual([]);
});

test("wrong arguments exit 2 before any request", async () => {
  expect(await main(["--issue", "--release", "skill-v1.9.0", root])).toBe(2);
  expect(await main(["--unknown", root])).toBe(2);
  expect(await main(["--release", "cli-v1.0.0", root])).toBe(2);
  vi.stubEnv("GITHUB_ACTIONS", "");
  expect(await main(["--issue", root])).toBe(2);
  vi.stubEnv("GITHUB_ACTIONS", "true");
  vi.stubEnv("GITHUB_TOKEN", "");
  expect(await main(["--issue", root])).toBe(2);
  vi.stubEnv("GITHUB_TOKEN", "token");
  vi.stubEnv("GITHUB_REPOSITORY", "");
  expect(await main(["--issue", root])).toBe(2);
  vi.stubEnv("GITHUB_REPOSITORY", "me");
  expect(await main(["--issue", root])).toBe(2);
  expect(requests).toEqual([]);
});

test("the exit code reaches the shell", () => {
  expect(spawnSync("node", [SCRIPT, "--unknown"]).status).toBe(2);
});

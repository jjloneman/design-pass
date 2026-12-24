import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

import {
  checkEvidence,
  checkLink,
  findSections,
  main,
} from "./check-evidence.ts";

/** An adapted file with one plain rule and one section of sourced ones. */
const FLOOR = [
  "# The floor",
  "",
  "- An old rule, with no ID.",
  "",
  "## New",
  "",
  "- A sourced rule. [f1]",
  "",
].join("\n");

/** An original file with one bullet and one table row. */
const CONTROLS = [
  "# Controls",
  "",
  "- Pick the plainest one, unless [f1] says",
  "  otherwise. [c1]",
  "  - A nested bullet needs no ID.",
  "",
  "| Need | Control    |",
  "| ---- | ---------- |",
  "| one  | radio [c2] |",
  "",
].join("\n");

/** The rows that match the two files above. */
const ROWS = [
  "| [A page](https://example.com/a) | Standard | 2026-06-01 | f1, c1 |",
  "| [B page](https://example.com/b) | Advice | 2026-06-01 | c1 |",
  "| This project | Ours | | c2 |",
];

/** The repo's folder. */
const REPO = path.dirname(import.meta.dirname);

/** The script under test. */
const SCRIPT = path.join(import.meta.dirname, "check-evidence.ts");

/** The date the tests run on. */
const TODAY = "2026-06-10";

let root = "";

/** Writes one file of the made-up skill, and the table of sources. */
function writeSkill({
  controls = CONTROLS,
  floor = FLOOR,
  rows = ROWS,
}: {
  /** The original file's text. */
  controls?: string;

  /** The adapted file's text. */
  floor?: string;

  /** The table's rows. */
  rows?: readonly string[];
} = {}): void {
  const folder = path.join(root, "skills/design-pass/references");

  writeFileSync(path.join(folder, "controls.md"), controls);
  writeFileSync(path.join(folder, "floor.md"), floor);

  writeFileSync(
    path.join(folder, "evidence.md"),
    [
      "# Evidence",
      "",
      "- Advice: what an expert says.",
      "",
      "| Source | Evidence | Checked | Rules |",
      "| --- | --- | --- | --- |",
      ...rows,
      "",
      "## Further reading",
      "",
      "- [Another page](https://example.com/more)",
      "",
    ].join("\n")
  );
}

beforeEach(() => {
  root = mkdtempSync(path.join(tmpdir(), "design-pass-evidence-"));

  mkdirSync(path.join(root, "skills/design-pass/references"), {
    recursive: true,
  });

  writeFileSync(path.join(root, "skills/design-pass/LICENSE"), "x\n");
  writeFileSync(path.join(root, "skills/design-pass/NOTICE.md"), "- x\n");

  writeFileSync(
    path.join(root, "sources.json"),
    JSON.stringify({
      files: {
        "references/controls.md": { original: "Rules." },
        "references/evidence.md": { original: "Sources." },
        "references/floor.md": { took: "x", upstream: { "skill/a.md": "" } },
      },
    })
  );

  writeSkill();
  vi.useFakeTimers({ now: new Date(`${TODAY}T12:00:00Z`), toFake: ["Date"] });
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.useRealTimers();
  rmSync(root, { force: true, recursive: true });
});

test("the repo passes", () => {
  const today = "9999-12-31";

  expect(checkEvidence(REPO, today).problems).toEqual([]);
  expect(spawnSync("node", [SCRIPT]).status).toBe(0);
});

test("a matching skill and table pass", () => {
  expect(checkEvidence(root, TODAY)).toEqual({
    links: ["https://example.com/a", "https://example.com/b"],
    problems: [],
    stale: [],
  });
});

test.for([
  { file: "references/options.md", letter: "o" },
  { file: "references/starting-points.md", letter: "p" },
  { file: "references/themes.md", letter: "t" },
])("$file takes IDs that start with $letter", ({ file, letter }) => {
  const id = `${letter}1`;

  writeFileSync(
    path.join(root, "sources.json"),
    JSON.stringify({
      files: {
        [file]: { original: "More rules." },
        "references/controls.md": { original: "Rules." },
        "references/evidence.md": { original: "Sources." },
        "references/floor.md": { took: "x", upstream: { "skill/a.md": "" } },
      },
    })
  );

  writeFileSync(
    path.join(root, "skills/design-pass", file),
    `# More\n\n- A rule. [${id}]\n`
  );

  writeSkill({ rows: [...ROWS, `| Us | Ours | | ${id} |`] });
  expect(checkEvidence(root, TODAY).problems).toEqual([]);

  writeFileSync(
    path.join(root, "skills/design-pass", file),
    "# More\n\n- A rule. [z1]\n"
  );

  writeSkill({ rows: [...ROWS, "| Us | Ours | | z1 |"] });

  expect(checkEvidence(root, TODAY).problems).toEqual([
    `${file}: z1 doesn't start with its letter`,
  ]);
});

test("a rule is a top-level bullet, a numbered line or a table row", () => {
  const text = [
    "- one [a1]",
    "* two",
    "  wraps [a2]",
    "",
    "  not part of it",
    "1. three [a3]",
    "   - nested [a4]",
    "> - quoted",
    "```md",
    "- code",
    "```",
    "plain text",
    "## Next",
    "| Head |",
    "| :--- |",
    "| cell [b1]   |",
    "+ last",
  ].join("\n");

  expect(findSections(text)).toEqual([
    [
      { id: "a1", text: "- one [a1]" },
      { id: "a2", text: "* two wraps [a2]" },
      { id: "a3", text: "1. three [a3]" },
    ],
    [
      { id: "b1", text: "| cell [b1]" },
      { id: undefined, text: "+ last" },
    ],
  ]);
});

test.for([
  {
    name: "a rule with no ID in an original file",
    problem: "references/controls.md: no ID at the end of: - Loose.",
    skill: { controls: `${CONTROLS}\n- Loose.\n` },
  },
  {
    name: "a rule with no ID beside one that has one",
    problem: "references/floor.md: no ID at the end of: - Loose.",
    skill: { floor: `${FLOOR}- Loose.\n` },
  },
  {
    name: "an ID two rules share",
    problem: "references/floor.md: f1 is already in references/floor.md",
    skill: { floor: `${FLOOR}- Again. [f1]\n` },
  },
  {
    name: "an ID with another file's letter",
    problem: "references/floor.md: c2 doesn't start with its letter",
    skill: {
      controls: CONTROLS.replace("[c2]", "[c3]"),
      floor: `${FLOOR}- Again. [c2]\n`,
      rows: [...ROWS, "| Us | Ours | | c3 |"],
    },
  },
  {
    name: "a mention of an ID no rule has",
    problem: "references/floor.md: mentions f9, which no rule ends with",
    skill: { floor: FLOOR.replace("An old", "An [f9] old") },
  },
  {
    name: "a rule with no source",
    problem:
      "references/controls.md: c2 has no source in " + "references/evidence.md",
    skill: { rows: ROWS.slice(0, 2) },
  },
  {
    name: "a source with an ID no rule has",
    problem: 'references/evidence.md: Us: no rule ends with "c9"',
    skill: { rows: [...ROWS, "| Us | Ours | | c9 |"] },
  },
  {
    name: "a range of IDs",
    problem: 'references/evidence.md: Us: no rule ends with "c1-c2"',
    skill: { rows: [...ROWS, "| Us | Ours | | c1-c2 |"] },
  },
  {
    name: "a source nothing rests on",
    problem: "references/evidence.md: Us: no rule rests on it",
    skill: { rows: [...ROWS, "| Us | Ours | | |"] },
  },
  {
    name: "a row that stops short",
    problem: `references/evidence.md: Us: "" isn't an evidence label`,
    skill: { rows: [...ROWS, "| Us |"] },
  },
  {
    name: "an unknown label",
    problem: `references/evidence.md: C: "Proven" isn't an evidence label`,
    skill: {
      rows: [...ROWS, "| [C](https://c.example) | Proven | 2026-06-01 | c1 |"],
    },
  },
  {
    name: "a source with no link",
    problem: "references/evidence.md: C: no link",
    skill: { rows: [...ROWS, "| C | Advice | 2026-06-01 | c1 |"] },
  },
  {
    name: "a date that doesn't exist",
    problem: `references/evidence.md: C: "2026-02-30" isn't a date like 2026-01-31`,
    skill: {
      rows: [...ROWS, "| [C](https://c.example) | Advice | 2026-02-30 | c1 |"],
    },
  },
  {
    name: "a source with no date",
    problem: `references/evidence.md: C: "" isn't a date like 2026-01-31`,
    skill: { rows: [...ROWS, "| [C](https://c.example) | Advice | | c1 |"] },
  },
  {
    name: "a date still to come",
    problem: "references/evidence.md: C: 2026-06-11 is in the future, in UTC",
    skill: {
      rows: [...ROWS, "| [C](https://c.example) | Advice | 2026-06-11 | c1 |"],
    },
  },
  {
    name: "a link listed twice",
    problem: "references/evidence.md: C: its link is listed twice",
    skill: {
      rows: [
        ...ROWS,
        "| [C](https://example.com/a) | Advice | 2026-06-01 | c1 |",
      ],
    },
  },
])("fails on $name", ({ problem, skill }) => {
  writeSkill(skill);
  expect(checkEvidence(root, TODAY).problems).toContain(problem);
});

test("a source checked over 90 days ago only warns", async () => {
  const warn = vi.spyOn(console, "warn").mockReturnValue();

  vi.spyOn(console, "log").mockReturnValue();
  expect(checkEvidence(root, "2026-08-30").stale).toEqual([]);

  expect(checkEvidence(root, "2026-08-31").stale).toEqual([
    "A page: last checked 2026-06-01",
    "B page: last checked 2026-06-01",
  ]);

  vi.setSystemTime(new Date("2026-08-31T12:00:00Z"));
  await expect(main([root])).resolves.toBe(0);
  expect(warn).toHaveBeenCalledTimes(2);
});

/**
 * Makes `fetch` answer with one status, as if from the page's own address.
 *
 * @param status - The HTTP status.
 * @param url - The address a redirect ended at, if there was one.
 */
function stubFetch(status: number, url?: string): void {
  vi.stubGlobal(
    "fetch",
    vi.fn<typeof fetch>(async () => {
      const response = new Response(status === 200 ? "x" : null, { status });

      if (url !== undefined) {
        Object.defineProperty(response, "redirected", { value: true });
        Object.defineProperty(response, "url", { value: url });
      }

      return Promise.resolve(response);
    })
  );
}

test("a link is there, gone or unchecked", async () => {
  const url = "https://example.com/a";

  stubFetch(200);

  await expect(checkLink(url)).resolves.toEqual({
    detail: "200",
    state: "ok",
    url,
  });

  stubFetch(200, "https://example.com/new");

  await expect(checkLink(url)).resolves.toEqual({
    detail: "200, now https://example.com/new",
    state: "ok",
    url,
  });

  stubFetch(404);
  await expect(checkLink(url)).resolves.toMatchObject({ state: "gone" });
  stubFetch(410);
  await expect(checkLink(url)).resolves.toMatchObject({ state: "gone" });
  stubFetch(403);
  await expect(checkLink(url)).resolves.toMatchObject({ state: "unchecked" });

  vi.stubGlobal(
    "fetch",
    vi
      .fn<typeof fetch>()
      .mockRejectedValueOnce(
        new TypeError("fetch failed", { cause: new Error("no host") })
      )
      .mockRejectedValueOnce("timed out")
  );

  await expect(checkLink(url)).resolves.toEqual({
    detail: "TypeError: fetch failed: no host",
    state: "unchecked",
    url,
  });

  await expect(checkLink(url)).resolves.toEqual({
    detail: "timed out",
    state: "unchecked",
    url,
  });
});

test("the result is printed, and is also the exit code", async () => {
  const error = vi.spyOn(console, "error").mockReturnValue();
  const log = vi.spyOn(console, "log").mockReturnValue();

  stubFetch(200);
  await expect(main([root])).resolves.toBe(0);
  expect(fetch).not.toHaveBeenCalled();
  expect(log).toHaveBeenLastCalledWith("Evidence: ok");
  await expect(main(["--online", root])).resolves.toBe(0);
  expect(fetch).toHaveBeenCalledTimes(2);
  expect(log).toHaveBeenCalledWith("ok: https://example.com/a (200)");
  expect(error).not.toHaveBeenCalled();
  stubFetch(403);
  await expect(main(["--online", root])).resolves.toBe(2);
  expect(log).toHaveBeenLastCalledWith("Evidence: not checked");
  stubFetch(404);
  await expect(main(["--online", root])).resolves.toBe(1);
  expect(log).toHaveBeenLastCalledWith("Evidence: failed");

  expect(error).toHaveBeenCalledWith(
    "references/evidence.md: gone: https://example.com/a"
  );
});

test("not being able to check exits 2, never 0", async () => {
  const error = vi.spyOn(console, "error").mockReturnValue();

  vi.spyOn(console, "log").mockReturnValue();
  await expect(main(["/nowhere"])).resolves.toBe(2);
  await expect(main(["--onlin", root])).resolves.toBe(2);

  expect(error).toHaveBeenLastCalledWith("Error: unknown option in: --onlin");
});

test("the repo's folder is the default", async () => {
  vi.setSystemTime(new Date("9999-12-31T00:00:00Z"));
  vi.spyOn(console, "log").mockReturnValue();
  vi.spyOn(console, "warn").mockReturnValue();
  await expect(main([])).resolves.toBe(0);
});

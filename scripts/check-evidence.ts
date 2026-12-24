/*
 * Checks that every sourced rule in the skill has a source, and that every
 * source is used.
 *
 * - Usage: `node scripts/check-evidence.ts [--online] [repo folder]`
 *
 * - A rule ends with an ID, such as `[c3]`, and `references/evidence.md` lists
 *   each ID beside what it rests on.
 *
 * - `--online` also requests each source's link once. A page that answers
 *   doesn't prove that it still says what the rule says.
 *
 * - Exits 0 when everything passes, a source checked long ago included, 1 when
 *   anything fails, and 2 when it couldn't check, such as when a site refuses.
 */

import { readFileSync } from "node:fs";
import path from "node:path";

import { isOriginal, listFiles, readSources } from "./check-format.ts";
import { runScript } from "./run-script.ts";

/** What the check found. */
export type Evidence = {
  /** Each source's link, once. */
  links: string[];

  /** One message per problem. */
  problems: string[];

  /** One message per source checked too long ago. */
  stale: string[];
};

/** What requesting one link showed. */
export type LinkResult = {
  /** What came back, such as `200` or the error. */
  detail: string;

  /** Whether the page is there, is gone, or couldn't be checked. */
  state: "gone" | "ok" | "unchecked";

  /** The link. */
  url: string;
};

/** One rule: a top-level bullet or a table row. */
type Rule = {
  /** The ID it ends with, without brackets, if any. */
  id: string | undefined;

  /** The rule's text, on one line. */
  text: string;
};

/** One row of the evidence table. */
type Source = {
  /** When the source was last read, as `YYYY-MM-DD`. */
  checked: string;

  /** The IDs that rest on it. */
  ids: string[];

  /** The evidence label. */
  label: string;

  /** Its address, if it has one. */
  link: string | undefined;

  /** Its name, for messages. */
  name: string;
};

/** The length of a `YYYY-MM-DD` date, which starts an ISO 8601 time. */
const DATE_LENGTH = 10;

/** The skill's table of sources, by its path inside the skill folder. */
const EVIDENCE_FILE = "references/evidence.md";

/** The exit code for "couldn't check", so it never reads as a pass. */
const EXIT_UNCHECKED = 2;

/** The statuses that mean a page is gone: Not Found and Gone. */
const GONE_STATUSES: readonly number[] = [404, 410];

/** Matches an ID anywhere in a text, capturing it without its brackets. */
const ID = /\[(?<id>[a-z]\d+)\]/gu;

/** Matches the ID a rule ends with. */
const ID_AT_END = /\[(?<id>[a-z]\d+)\]$/u;

/** The labels that say how strong the evidence is. */
const LABELS: readonly string[] = ["Advice", "Ours", "Standard", "Tested"];

/** The letter each file's IDs start with, so an ID says where its rule is. */
const LETTERS: Readonly<Record<string, string>> = {
  "references/clarify.md": "w",
  "references/controls.md": "c",
  "references/errors.md": "e",
  "references/floor.md": "f",
  "references/options.md": "o",
  "references/review.md": "r",
  "references/starting-points.md": "p",
  "references/themes.md": "t",
  "SKILL.md": "s",
};

/** How long one page may take, in milliseconds: this repo's own choice. */
const LINK_TIMEOUT = 20_000;

/**
 * How old a check may get before a warning, in days: this repo's own choice.
 */
const MAX_AGE = 90;

/** The milliseconds in a day. */
const MS_PER_DAY = 24 * 60 * 60 * 1000;

/** The label for this project's own judgment, which needs no link or date. */
const OURS = "Ours";

/**
 * Checks the rules, their IDs and the table of sources, without the network.
 *
 * @param root - The repo's folder.
 * @param today - The current date, as `YYYY-MM-DD`.
 */
export function checkEvidence(root: string, today: string): Evidence {
  const skillFolder = path.join(root, "skills/design-pass");
  const { files } = readSources(root);
  const defined = new Map<string, string>();
  const problems: string[] = [];
  const texts = listFiles(skillFolder)
    .filter((file) => file.endsWith(".md"))
    .filter((file) => file !== EVIDENCE_FILE && file !== "NOTICE.md")
    .map((file) => ({
      file,
      text: readFileSync(path.join(skillFolder, file), "utf8"),
    }));

  for (const { file, text } of texts) {
    for (const rules of findSections(text)) {
      const isSourced =
        isOriginal(files[file]) || rules.some(({ id }) => id !== undefined);

      for (const { id, text: rule } of isSourced ? rules : []) {
        if (id === undefined) {
          problems.push(`${file}: no ID at the end of: ${rule}`);
        } else if (defined.has(id)) {
          problems.push(`${file}: ${id} is already in ${defined.get(id)}`);
        } else {
          defined.set(id, file);

          if (LETTERS[file] !== id.charAt(0)) {
            problems.push(`${file}: ${id} doesn't start with its letter`);
          }
        }
      }
    }
  }

  for (const { file, text } of texts) {
    for (const [, id = ""] of text.matchAll(ID)) {
      if (!defined.has(id)) {
        problems.push(`${file}: mentions ${id}, which no rule ends with`);
      }
    }
  }

  const sources = parseSources(
    readFileSync(path.join(skillFolder, EVIDENCE_FILE), "utf8")
  );
  const listed = new Set(sources.flatMap(({ ids }) => ids));

  for (const [id, file] of defined) {
    if (!listed.has(id)) {
      problems.push(`${file}: ${id} has no source in ${EVIDENCE_FILE}`);
    }
  }

  const stale: string[] = [];
  const links = new Set<string>();

  for (const source of sources) {
    const { checked, ids, label, link, name } = source;

    problems.push(
      ...checkSource(source, today).map(
        (problem) => `${EVIDENCE_FILE}: ${name}: ${problem}`
      ),
      ...ids
        .filter((id) => !defined.has(id))
        .map((id) => `${EVIDENCE_FILE}: ${name}: no rule ends with "${id}"`)
    );

    if (link !== undefined) {
      if (links.has(link)) {
        problems.push(`${EVIDENCE_FILE}: ${name}: its link is listed twice`);
      }

      links.add(link);
    }

    if (label !== OURS && countDays(checked, today) > MAX_AGE) {
      stale.push(`${name}: last checked ${checked}`);
    }
  }

  return { links: [...links], problems, stale };
}

/**
 * Requests one link and says whether its page is still there.
 *
 * @param url - The link.
 */
export async function checkLink(url: string): Promise<LinkResult> {
  try {
    const response = await fetch(url, {
      headers: { "user-agent": "Mozilla/5.0 (compatible; link-check)" },
      signal: AbortSignal.timeout(LINK_TIMEOUT),
    });

    await response.body?.cancel();

    const { ok, redirected, status } = response;
    const detail = redirected ? `${status}, now ${response.url}` : `${status}`;

    if (ok) {
      return { detail, state: "ok", url };
    }

    return {
      detail,
      state: GONE_STATUSES.includes(status) ? "gone" : "unchecked",
      url,
    };
  } catch (error) {
    // `fetch` says only that it failed, and keeps the reason in the cause.
    const cause = error instanceof Error ? error.cause : undefined;
    const detail =
      cause instanceof Error
        ? `${String(error)}: ${cause.message}`
        : String(error);

    return { detail, state: "unchecked", url };
  }
}

/**
 * Splits a Markdown text at its headings and lists each section's rules: its
 * top-level bullets and its table rows.
 *
 * - A bullet's own text ends where a nested bullet starts, so its ID comes
 *   before them.
 *
 * - Bullets in a quote or a code block aren't rules.
 *
 * @param text - The Markdown text.
 */
export function findSections(text: string): Rule[][] {
  let rules: string[] = [];
  const sections = [rules];
  let isCode = false;
  let isTable = false;
  let isOpen = false;

  for (const line of text.split("\n")) {
    const isRow = line.startsWith("|");

    if (/^\s*(?:`{3}|~{3})/u.test(line)) {
      isCode = !isCode;
      isOpen = false;
    } else if (isCode) {
      continue;
    } else if (/^#{1,6} /u.test(line)) {
      rules = [];
      sections.push(rules);
      isOpen = false;
    } else if (/^(?:[*+-]|\d+[.)]) /u.test(line)) {
      rules.push(line);
      isOpen = true;
    } else if (isRow) {
      // The first row holds the headings, and the next is the line under them.
      if (isTable && !/^[\s:|-]+$/u.test(line)) {
        rules.push(line.replace(/\s*\|\s*$/u, ""));
      }

      isOpen = false;
    } else if (/^\s*$|^\s+(?:[*+-]|\d+[.)]) /u.test(line)) {
      isOpen = false;
    } else if (isOpen) {
      rules.push(`${rules.pop()} ${line.trim()}`);
    }

    isTable = isRow;
  }

  return sections.map((section) =>
    section.map((rule) => ({
      id: ID_AT_END.exec(rule.trimEnd())?.groups?.id,
      text: rule.trim(),
    }))
  );
}

/**
 * Checks one row's label, link, date and IDs.
 *
 * @param source - The row.
 * @param today - The current date, as `YYYY-MM-DD`.
 */
function checkSource(source: Source, today: string): string[] {
  const { checked, ids, label, link } = source;
  const problems: string[] = [];

  if (!LABELS.includes(label)) {
    problems.push(`"${label}" isn't an evidence label`);
  }

  if (ids.length === 0) {
    problems.push("no rule rests on it");
  }

  if (label === OURS) {
    return problems;
  }

  if (link === undefined) {
    problems.push("no link");
  }

  if (!isDate(checked)) {
    problems.push(`"${checked}" isn't a date like 2026-01-31`);
  } else if (checked > today) {
    problems.push(`${checked} is in the future, in UTC`);
  }

  return problems;
}

/**
 * Counts the days between two dates, or `NaN` when either isn't one.
 *
 * @param from - The earlier date, as `YYYY-MM-DD`.
 * @param to - The later date, the same way.
 */
function countDays(from: string, to: string): number {
  return (Date.parse(to) - Date.parse(from)) / MS_PER_DAY;
}

/**
 * Says whether a text is a real date written as `YYYY-MM-DD`.
 *
 * @param text - The text.
 */
function isDate(text: string): boolean {
  const time = Date.parse(`${text}T00:00:00Z`);

  return (
    !Number.isNaN(time) &&
    new Date(time).toISOString().slice(0, DATE_LENGTH) === text
  );
}

/**
 * Reads the rows of the evidence table: source, evidence, date, rules.
 *
 * @param text - The whole of `references/evidence.md`.
 */
function parseSources(text: string): Source[] {
  return findSections(text)
    .flat()
    .filter(({ text: row }) => row.startsWith("|"))
    .map(({ text: row }) => {
      const [name = "", label = "", checked = "", ids = ""] = row
        .split("|")
        .slice(1)
        .map((cell) => cell.trim());
      const { link, title } =
        /^\[(?<title>[^\]]+)\]\((?<link>https:\/\/[^)\s]+)\)$/u.exec(name)
          ?.groups ?? {};

      return {
        checked,
        ids: ids.split(/\s*,\s*/u).filter((id) => id !== ""),
        label,
        link,
        name: title ?? name,
      };
    });
}

/**
 * Runs the check, prints each result and returns the exit code.
 *
 * @param args - The command's arguments: `--online` and the repo's folder, if
 * any.
 */
export async function main(args: readonly string[]): Promise<number> {
  try {
    const options = args.filter((arg) => arg.startsWith("--"));
    const [root = path.dirname(import.meta.dirname)] = args.filter(
      (arg) => !arg.startsWith("--")
    );

    if (options.some((option) => option !== "--online")) {
      throw new Error(`unknown option in: ${options.join(" ")}`);
    }

    const today = new Date().toISOString().slice(0, DATE_LENGTH);
    const { links, problems, stale } = checkEvidence(root, today);
    let isUnchecked = false;

    // One at a time, since many of the links share a site.
    for (const link of options.length === 0 ? [] : links) {
      const { detail, state } = await checkLink(link);

      console.log(`${state}: ${link} (${detail})`);

      if (state === "gone") {
        problems.push(`${EVIDENCE_FILE}: gone: ${link}`);
      }

      isUnchecked ||= state === "unchecked";
    }

    for (const warning of stale) {
      console.warn(`Check again: ${warning}`);
    }

    for (const problem of problems) {
      console.error(problem);
    }

    if (problems.length > 0) {
      console.log("Evidence: failed");

      return 1;
    }

    console.log(isUnchecked ? "Evidence: not checked" : "Evidence: ok");

    return isUnchecked ? EXIT_UNCHECKED : 0;
  } catch (error) {
    console.error(String(error));
    console.log("Evidence: not checked");

    return EXIT_UNCHECKED;
  }
}

runScript(import.meta.url, main);

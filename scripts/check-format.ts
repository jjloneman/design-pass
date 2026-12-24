/*
 * Checks the skill's format without needing the network or upstream's files.
 *
 * - Usage: `node scripts/check-format.ts [repo folder]`
 *
 * - Exits 0 when everything passes and 1 when anything fails.
 */

import { existsSync, lstatSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";

import { runScript } from "./run-script.ts";

/** The parts of `sources.json` the checks read. */
export type Sources = {
  /** Each file of the skill, by its path inside the skill folder. */
  readonly files: Readonly<Record<string, LocalSource>>;

  /** Upstream files left unused on purpose, grouped by reason. */
  readonly ignored: readonly {
    /** The upstream paths in this group. */
    readonly paths: readonly string[];

    /** Why the skill doesn't use them. */
    readonly reason: string;
  }[];

  /** The upstream version the skill was adapted from. */
  readonly upstream: {
    /** The full commit SHA of the release. */
    readonly commit: string;

    /** The release's tag. */
    readonly release: string;

    /** The upstream repo's URL. */
    readonly repo: string;

    /** The upstream folder the paths and hashes cover. */
    readonly tree: string;
  };
};

/** What `sources.json` records about a file adapted from upstream. */
type AdaptedSource = {
  /** Never set, so an entry can't be both adapted and original. */
  readonly original?: never;

  /** What the file takes from its upstream sources. */
  readonly took: string;

  /** Each upstream path it draws on, with that file's git blob hash. */
  readonly upstream: Readonly<Record<string, string>>;
};

/** What `sources.json` records about one file of the skill. */
type LocalSource = AdaptedSource | OriginalSource;

/** What `sources.json` records about a file that draws on nothing upstream. */
type OriginalSource = {
  /** What the file holds. */
  readonly original: string;

  /** Never set, since it takes nothing from upstream. */
  readonly took?: never;

  /** Never set, for the same reason. */
  readonly upstream?: never;
};

/** An entry of `sources.json` before anything has checked it. */
type UncheckedSource = {
  /** What an original file holds, if it's marked as one. */
  readonly original?: string;

  /** What an adapted file takes from upstream, if it says. */
  readonly took?: string;

  /** Each upstream path and hash, if it lists any. */
  readonly upstream?: Readonly<Record<string, string>>;
};

/** Matches an adapted file's last line, capturing its `release` and `list`. */
export const CREDIT_LINE = new RegExp(
  [
    String.raw`^_Adapted and modified from Impeccable `,
    String.raw`\x60(?<release>[^\x60]+)\x60 \(Apache 2\.0\): `,
    String.raw`(?<list>\x60[^\x60]+\x60(?:, \x60[^\x60]+\x60)*)`,
    String.raw`\. See NOTICE\.md\._$`,
  ].join(""),
  "u"
);

/** How any credit to upstream starts, even one with a mistake in it. */
const CREDIT_START = "_Adapted and modified from Impeccable";

/** The one Claude Code field the skill adds to the specification's. */
const EXTRA_FIELD = "argument-hint";

/** Matches the target of an inline Markdown link. */
const INLINE_LINK = /(?<=\]\()[^)\s]+(?=\))/gu;

/** Matches the target of a link definition, but not a footnote's text. */
const LINK_DEFINITION = /(?<=^ {0,3}\[(?!\^)[^\]]+\]:[ \t]*)\S+/gmu;

/** The specification's limit on a description's length, in characters. */
const MAX_DESCRIPTION = 1024;

/** The specification's limit on a name's length, in characters. */
const MAX_NAME = 64;

/** This repo's own limit on a reference file, in lines. */
const MAX_REFERENCE_LINES = 100;

/** This repo's own limit on `SKILL.md`, in lines. */
const MAX_SKILL_LINES = 200;

/** The fields the Agent Skills specification allows in frontmatter. */
const SPEC_FIELDS: readonly string[] = [
  "allowed-tools",
  "compatibility",
  "description",
  "license",
  "metadata",
  "name",
];

/**
 * Runs every format check and returns one message per problem.
 *
 * @param root - The repo's folder.
 */
export function checkFormat(root: string): string[] {
  const skillFolder = path.join(root, "skills/design-pass");
  const sources = readSources(root);
  const problems = findSourceProblems(sources);
  const files = listFiles(skillFolder);
  const legal = ["LICENSE", "NOTICE.md"];
  const written = files.filter((file) => !legal.includes(file));

  for (const file of legal) {
    const copy = path.join(skillFolder, file);

    if (!files.includes(file) || lstatSync(copy).isSymbolicLink()) {
      problems.push(`${file}: the skill folder needs its own copy`);
    } else if (
      readFileSync(copy, "utf8") !== readFileSync(path.join(root, file), "utf8")
    ) {
      problems.push(`${file}: the skill's copy differs from the repo's`);
    }
  }

  if (written.join() !== Object.keys(sources.files).sort().join()) {
    problems.push("sources.json: its files aren't the skill's files");
  }

  for (const file of written) {
    problems.push(...checkMarkdown({ file, skillFolder, sources }));
  }

  const skill = readFileSync(path.join(skillFolder, "SKILL.md"), "utf8");
  const linked = findLocalLinks(skill).map((target) => path.normalize(target));

  for (const file of written) {
    if (file !== "SKILL.md" && !linked.includes(file)) {
      problems.push(`${file}: SKILL.md doesn't link it`);
    }
  }

  return [...checkFrontmatter(skill, path.basename(skillFolder)), ...problems];
}

/**
 * Lists each file `sources.json` marks as neither original nor adapted, or as
 * both, so every script that reads the marks rejects the same ones.
 *
 * @param sources - The parsed `sources.json`.
 */
export function findSourceProblems(sources: Sources): string[] {
  // The file is read from disk, so an entry may lack what its type promises.
  const entries: Readonly<Record<string, UncheckedSource>> = sources.files;

  return Object.entries(entries)
    .filter(([, { original, took, upstream }]) =>
      original === undefined
        ? !took?.trim() || Object.keys(upstream ?? {}).length === 0
        : original.trim() === "" || took !== undefined || upstream !== undefined
    )
    .map(
      ([file]) =>
        `sources.json: ${file}: needs "original", or "took" and "upstream"`
    );
}

/**
 * Says whether `sources.json` marks a file as drawing on nothing upstream.
 *
 * @param source - The file's entry, if it has one.
 */
export function isOriginal(
  source: LocalSource | undefined
): source is OriginalSource {
  return source?.original !== undefined;
}

/**
 * Lists every file under a folder, as sorted paths relative to it, leaving out
 * the `.DS_Store` files macOS adds.
 *
 * @param folder - The folder to list.
 */
export function listFiles(folder: string): string[] {
  return readdirSync(folder, { recursive: true, withFileTypes: true })
    .filter((entry) => !entry.isDirectory() && entry.name !== ".DS_Store")
    .map((entry) =>
      path.relative(folder, path.join(entry.parentPath, entry.name))
    )
    .sort();
}

/**
 * Reads frontmatter made only of one-line `key: value` pairs, which every
 * YAML reader takes the same way, and reports any other line.
 *
 * @param text - The whole Markdown file.
 */
export function parseFrontmatter(text: string): {
  /** Each field's value, unquoted. */
  fields: Map<string, string>;

  /** One message per line that isn't a plain pair. */
  problems: string[];
} {
  const fields = new Map<string, string>();
  const problems: string[] = [];
  const { block } = /^---\n(?<block>[\s\S]*?)\n---\n/u.exec(text)?.groups ?? {};

  if (block === undefined) {
    return { fields, problems: ["SKILL.md: no frontmatter on line 1"] };
  }

  for (const line of block.split("\n")) {
    const { key, raw } =
      /^(?<key>[a-z-]+): (?<raw>\S.*)$/u.exec(line)?.groups ?? {};

    if (key === undefined || raw === undefined) {
      problems.push(`SKILL.md: not a one-line field: ${line}`);
      continue;
    }

    if (fields.has(key)) {
      problems.push(`SKILL.md: ${key} appears twice`);
    }

    if (/^"(?:[^"\\]|\\["\\])*"$/u.test(raw)) {
      fields.set(
        key,
        raw.slice(1, -1).replace(/\\(?<escaped>["\\])/gu, "$<escaped>")
      );
    } else if (/^[A-Za-z0-9]/u.test(raw) && !/: | #|:$/u.test(raw)) {
      fields.set(key, raw);
    } else {
      problems.push(`SKILL.md: quote the value of ${key}`);
    }
  }

  return { fields, problems };
}

/**
 * Reads `sources.json`.
 *
 * @param root - The repo's folder.
 */
export function readSources(root: string): Sources {
  return JSON.parse(
    readFileSync(path.join(root, "sources.json"), "utf8")
  ) as Sources;
}

/**
 * Checks the frontmatter's fields against the specification's limits.
 *
 * @param text - The whole of `SKILL.md`.
 * @param folderName - The skill folder's name, which `name` must match.
 */
function checkFrontmatter(text: string, folderName: string): string[] {
  const { fields, problems } = parseFrontmatter(text);
  const description = fields.get("description") ?? "";
  const name = fields.get("name") ?? "";

  for (const field of ["argument-hint", "description", "license", "name"]) {
    if ((fields.get(field) ?? "").trim() === "") {
      problems.push(`SKILL.md: no usable ${field}`);
    }
  }

  for (const field of fields.keys()) {
    if (field !== EXTRA_FIELD && !SPEC_FIELDS.includes(field)) {
      problems.push(`SKILL.md: unknown field ${field}`);
    }
  }

  if (name !== folderName) {
    problems.push(`SKILL.md: name "${name}" isn't the folder's name`);
  }

  if (name.length > MAX_NAME || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/u.test(name)) {
    problems.push(`SKILL.md: name "${name}" breaks the naming rules`);
  }

  if (description.length > MAX_DESCRIPTION) {
    problems.push(`SKILL.md: description over ${MAX_DESCRIPTION} characters`);
  }

  return problems;
}

/** Checks one Markdown file's length, links and credit line. */
function checkMarkdown({
  file,
  skillFolder,
  sources,
}: {
  /** The file's path inside the skill folder. */
  file: string;

  /** The skill folder's path. */
  skillFolder: string;

  /** The parsed `sources.json`. */
  sources: Sources;
}): string[] {
  const problems: string[] = [];
  const text = readFileSync(path.join(skillFolder, file), "utf8");
  const body = text.trimEnd();
  const lines = body.split("\n");
  const limit = file === "SKILL.md" ? MAX_SKILL_LINES : MAX_REFERENCE_LINES;

  if (lines.length > limit) {
    problems.push(`${file}: ${lines.length} lines, over ${limit}`);
  }

  for (const target of findLocalLinks(text)) {
    if (file !== "SKILL.md") {
      problems.push(`${file}: links ${target}, but only SKILL.md may link`);
    } else if (/^(?:\/|\.\.(?:\/|$))/u.test(path.normalize(target))) {
      problems.push(`${file}: link leaves the skill folder: ${target}`);
    } else if (!existsSync(path.join(skillFolder, target))) {
      problems.push(`${file}: broken link ${target}`);
    }
  }

  const source = sources.files[file];

  if (isOriginal(source)) {
    if (lines.some((line) => line.startsWith(CREDIT_START))) {
      problems.push(`${file}: marked original, but credits upstream`);
    }

    return problems;
  }

  const lastLine = body.slice(body.lastIndexOf("\n") + 1);
  const { list, release } = CREDIT_LINE.exec(lastLine)?.groups ?? {};

  if (release === undefined || list === undefined) {
    return [...problems, `${file}: doesn't end with a credit line`];
  }

  if (release !== sources.upstream.release) {
    problems.push(`${file}: credits ${release}, not the recorded release`);
  }

  const credited = list.replaceAll("`", "").split(", ").sort().join(", ");
  const recorded = Object.keys(source?.upstream ?? {})
    .sort()
    .join(", ");

  if (credited !== recorded) {
    problems.push(`${file}: credits ${credited}, recorded as ${recorded}`);
  }

  return problems;
}

/**
 * Lists the local files a Markdown text links, without their anchors.
 *
 * @param text - The Markdown text.
 */
function findLocalLinks(text: string): string[] {
  return [...text.matchAll(INLINE_LINK), ...text.matchAll(LINK_DEFINITION)]
    .map(([target]) => target)
    .filter((target) => !/^(?:https?:|#)/u.test(target))
    .map((target) => target.replace(/#.*$/u, ""));
}

/**
 * Runs the checks, prints each problem and returns the exit code.
 *
 * @param args - The command's arguments: the repo's folder, if any.
 */
export function main(args: readonly string[]): number {
  const [root = path.dirname(import.meta.dirname)] = args;
  const problems = checkFormat(root);

  for (const problem of problems) {
    console.error(problem);
  }

  console.log(problems.length === 0 ? "Format: ok" : "Format: failed");

  return problems.length === 0 ? 0 : 1;
}

runScript(import.meta.url, main);

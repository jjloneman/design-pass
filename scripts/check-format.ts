/*
 * Checks the skill's format without needing the network or upstream's files.
 *
 * - Usage: `node scripts/check-format.ts [repo folder]`
 *
 * - Exits 0 when everything passes and 1 when anything fails.
 */

import {
  existsSync,
  lstatSync,
  readdirSync,
  readFileSync,
  realpathSync,
} from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

/** What `sources.json` records about one file of the skill. */
interface LocalSource {
  /** What the file takes from its upstream sources. */
  readonly took: string;
  /** Each upstream path it draws on, with that file's git blob hash. */
  readonly upstream: Readonly<Record<string, string>>;
}

/** The parts of `sources.json` the checks read. */
export interface Sources {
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
}

/** Matches an adapted file's last line, capturing its `release` and `list`. */
export const CREDIT_LINE = new RegExp(
  [
    String.raw`^_Adapted and modified from Impeccable `,
    String.raw`\x60(?<release>[^\x60]+)\x60 \(Apache 2\.0\): `,
    String.raw`(?<list>\x60[^\x60]+\x60(?:, \x60[^\x60]+\x60)*)`,
    String.raw`\. See NOTICE\.md\._$`,
  ].join(""),
  "u",
);

/** The one Claude Code field the skill adds to the specification's. */
const EXTRA_FIELD = "argument-hint";

/** Matches an inline Markdown link and captures its `target`. */
const INLINE_LINK = /\]\((?<target>[^)\s]+)\)/gu;

/** Matches a link definition, not a footnote's, and captures its `target`. */
const LINK_DEFINITION = /^ {0,3}\[(?!\^)[^\]]+\]:[ \t]*(?<target>\S+)/gmu;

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
 * Says whether a module is the script Node was started with, even when it was
 * started through a symlink.
 *
 * @param moduleUrl - The module's `import.meta.url`.
 */
export function isEntryPoint(moduleUrl: string): boolean {
  const script = process.argv[1];

  return (
    script !== undefined &&
    existsSync(script) &&
    realpathSync(script) === realpathSync(fileURLToPath(moduleUrl))
  );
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
      path.relative(folder, path.join(entry.parentPath, entry.name)),
    )
    .sort();
}

/**
 * Lists the local files a Markdown text links, without their anchors.
 *
 * @param text - The Markdown text.
 */
function findLocalLinks(text: string): string[] {
  return [...text.matchAll(INLINE_LINK), ...text.matchAll(LINK_DEFINITION)]
    .map(({ groups }) => groups?.["target"] ?? "")
    .filter((target) => !/^(?:https?:|#)/u.test(target))
    .map((target) => target.replace(/#.*$/u, ""));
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
        raw.slice(1, -1).replace(/\\(?<escaped>["\\])/gu, "$<escaped>"),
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
  const lines = text.trimEnd().split("\n");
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

  const { list, release } = CREDIT_LINE.exec(lines.at(-1) ?? "")?.groups ?? {};

  if (release === undefined || list === undefined) {
    return [...problems, `${file}: doesn't end with a credit line`];
  }

  if (release !== sources.upstream.release) {
    problems.push(`${file}: credits ${release}, not the recorded release`);
  }

  const credited = list.replaceAll("`", "").split(", ").sort().join(", ");
  const recorded = Object.keys(sources.files[file]?.upstream ?? {})
    .sort()
    .join(", ");

  if (credited !== recorded) {
    problems.push(`${file}: credits ${credited}, recorded as ${recorded}`);
  }

  return problems;
}

/**
 * Runs every format check and returns one message per problem.
 *
 * @param root - The repo's folder.
 */
export function checkFormat(root: string): string[] {
  const skillFolder = path.join(root, "skills/design-pass");
  const sources = JSON.parse(
    readFileSync(path.join(root, "sources.json"), "utf8"),
  ) as Sources;
  const problems: string[] = [];
  const files = listFiles(skillFolder);
  const legal = ["LICENSE", "NOTICE.md"];
  const adapted = files.filter((file) => !legal.includes(file));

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

  if (adapted.join() !== Object.keys(sources.files).sort().join()) {
    problems.push("sources.json: its files aren't the skill's files");
  }

  for (const file of adapted) {
    problems.push(...checkMarkdown({ file, skillFolder, sources }));
  }

  const skill = readFileSync(path.join(skillFolder, "SKILL.md"), "utf8");
  const linked = findLocalLinks(skill).map((target) => path.normalize(target));

  for (const file of adapted) {
    if (file !== "SKILL.md" && !linked.includes(file)) {
      problems.push(`${file}: SKILL.md doesn't link it`);
    }
  }

  return [
    ...checkFrontmatter(skill, path.basename(skillFolder)),
    ...problems,
  ];
}

if (isEntryPoint(import.meta.url)) {
  const problems = checkFormat(
    process.argv[2] ?? path.dirname(import.meta.dirname),
  );

  for (const problem of problems) {
    console.error(problem);
  }

  console.log(problems.length === 0 ? "Format: ok" : "Format: failed");
  process.exitCode = problems.length === 0 ? 0 : 1;
}

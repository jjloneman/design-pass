import type { Config } from "prettier";

import BASE, { OVERRIDES } from "@jjloneman/jj-kit-prettier-config";

/** jj-kit's shared config, with this repo's Markdown settings after it. */
const CONFIG: Config = {
  ...BASE,
  overrides: [
    ...OVERRIDES,

    /*
     * Leave the code blocks and frontmatter in Markdown as written.
     *
     * - The kit's shell plugin would otherwise format `sh` blocks too, and read
     *   a placeholder such as `<clone>` as a redirect, turning it into
     *   `< clone >`.
     */
    {
      files: "**/*.md",
      options: { embeddedLanguageFormatting: "off" },
    },

    /*
     * Wrap Markdown at `printWidth`, except where a wrap changes what's read.
     *
     * - ⚠️ load-bearing: `skills/` keeps its lines, since wrapping splits each
     *   file's credit line, which `scripts/check-format.ts` reads as one line.
     *
     * - A changeset keeps its lines too, since a wrapped summary would reach
     *   `CHANGELOG.md` as several lines.
     */
    {
      excludeFiles: [".changeset/!(README).md", "skills/**"],
      files: "**/*.md",
      options: { proseWrap: "always" },
    },
  ],
};

export default CONFIG;

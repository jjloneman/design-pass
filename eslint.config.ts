import type { Linter } from "eslint";

import { createConfig } from "@jjloneman/jj-kit-eslint-config";

/** jj-kit's shared config, with its Vitest rules on. */
const CONFIG: Linter.Config[] = createConfig({
  // A script reads top to bottom, ending with `main` and the line that runs it.
  sortModulesMainLast: ["scripts/!(*.test).ts"],
  tsconfigRootDir: import.meta.dirname,
  vitest: true,
});

export default CONFIG;

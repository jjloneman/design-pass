/* What every script here shares: running only when started by hand. */

import { existsSync, realpathSync } from "node:fs";
import { fileURLToPath } from "node:url";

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
 * Runs a script's `main` and sets the exit code it returns, but only when Node
 * was started with that script, so a test can import it without running it.
 *
 * @param moduleUrl - The script's `import.meta.url`.
 * @param main - Takes the command's arguments and returns its exit code, or a
 * promise of it. One that rejects fails the script, as an error it throws does.
 */
export function runScript(
  moduleUrl: string,
  main: (args: readonly string[]) => number | Promise<number>
): void {
  if (!isEntryPoint(moduleUrl)) {
    return;
  }

  const result = main(process.argv.slice(2));

  if (typeof result === "number") {
    process.exitCode = result;
  } else {
    void result.then((code) => {
      process.exitCode = code;
    });
  }
}

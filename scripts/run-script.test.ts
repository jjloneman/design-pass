import { mkdtempSync, rmSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

import { isEntryPoint, runScript } from "./run-script.ts";

/** This file's path, standing in for a script. */
const SCRIPT = import.meta.filename;

let args: string[] = [];
let exitCode: typeof process.exitCode;

beforeEach(() => {
  args = process.argv;
  exitCode = process.exitCode;
});

afterEach(() => {
  process.argv = args;
  process.exitCode = exitCode;
});

test("a script is the entry point, by its own path or a symlink", () => {
  const folder = mkdtempSync(path.join(tmpdir(), "design-pass-run-"));
  const link = path.join(folder, "link.ts");

  try {
    symlinkSync(SCRIPT, link);
    process.argv = ["node", SCRIPT];
    expect(isEntryPoint(import.meta.url)).toBe(true);
    process.argv = ["node", link];
    expect(isEntryPoint(import.meta.url)).toBe(true);
  } finally {
    rmSync(folder, { force: true, recursive: true });
  }
});

test("another script, a missing one or none isn't the entry point", () => {
  process.argv = ["node", path.join(import.meta.dirname, "run-script.ts")];
  expect(isEntryPoint(import.meta.url)).toBe(false);
  process.argv = ["node", "/nowhere"];
  expect(isEntryPoint(import.meta.url)).toBe(false);
  process.argv = ["node"];
  expect(isEntryPoint(import.meta.url)).toBe(false);
});

test("only the entry point runs, with its arguments and exit code", () => {
  const main = vi.fn<(given: readonly string[]) => number>(() => 3);

  process.argv = ["node", "/nowhere", "a"];
  runScript(import.meta.url, main);
  expect(main).not.toHaveBeenCalled();
  process.argv = ["node", SCRIPT, "a", "b"];
  runScript(import.meta.url, main);
  expect(main).toHaveBeenCalledExactlyOnceWith(["a", "b"]);
  expect(process.exitCode).toBe(3);
});

test("a script that waits sets its exit code once it's done", async () => {
  process.argv = ["node", SCRIPT];
  runScript(import.meta.url, async () => Promise.resolve(4));

  await vi.waitFor(() => {
    expect(process.exitCode).toBe(4);
  });
});

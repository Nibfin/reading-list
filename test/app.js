import { spawnSync } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const cli = fileURLToPath(new URL("../src/cli.js", import.meta.url));

/** A reading list of its own for one test. */
export function app() {
  const file = join(mkdtempSync(join(tmpdir(), "reading-list-")), "list.json");
  const run = (...args) => {
    const env = { ...process.env, READING_LIST_FILE: file };
    const { status, stdout, stderr } = spawnSync(process.execPath, [cli, ...args], { env });
    return { status, out: String(stdout).trimEnd(), err: String(stderr).trimEnd() };
  };
  return { file, run };
}

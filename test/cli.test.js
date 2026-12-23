import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const cli = fileURLToPath(new URL("../src/cli.js", import.meta.url));

/** A reading list of its own for one test. */
function app() {
  const file = join(mkdtempSync(join(tmpdir(), "reading-list-")), "list.json");
  const run = (...args) => {
    const env = { ...process.env, READING_LIST_FILE: file };
    const { status, stdout, stderr } = spawnSync(process.execPath, [cli, ...args], { env });
    return { status, out: String(stdout).trimEnd(), err: String(stderr).trimEnd() };
  };
  return { file, run };
}

test("an empty list says so", () => {
  assert.equal(app().run("list").out, "Nothing to read yet.");
});

test("added items are listed oldest first with their numbers", () => {
  const { run } = app();
  assert.equal(run("add", "Designing", "Data-Intensive Applications").out,
    "Added 1. Designing Data-Intensive Applications");
  run("add", "The Mythical Man-Month");
  assert.equal(run("list").out,
    "1. Designing Data-Intensive Applications\n2. The Mythical Man-Month");
});

test("help lists every command", () => {
  const { out } = app().run("help");
  for (const name of ["add <title>", "list", "help"]) assert.ok(out.includes(name));
});

test("a mistake is explained in one line with status 1", () => {
  const { run } = app();
  assert.deepEqual(run("add"), { status: 1, out: "", err: "add needs a title." });
  assert.deepEqual(run("read"), {
    status: 1, out: "", err: "Unknown command: read. Run reading-list help.",
  });
});

test("a file that is not a reading list is kept as it is", () => {
  const { file, run } = app();
  writeFileSync(file, "my notes");
  assert.equal(run("add", "Anything").status, 1);
  assert.equal(readFileSync(file, "utf8"), "my notes");
});

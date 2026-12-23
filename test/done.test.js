import assert from "node:assert/strict";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { test } from "node:test";
import { app } from "./app.js";

/** A reading list that already holds three items. */
function filled() {
  const list = app();
  for (const title of ["First", "Second", "Third"]) list.run("add", title);
  return list;
}

test("done marks an item as read, and doing it again changes nothing", () => {
  const { file, run } = filled();
  const marked = { status: 0, out: "Marked as read: 2. Second", err: "" };
  assert.deepEqual(run("done", "2"), marked);
  const saved = readFileSync(file, "utf8");
  assert.deepEqual(run("done", "2"), marked);
  assert.equal(readFileSync(file, "utf8"), saved);
  assert.equal(run("list").out, "1. First\n✓ 2. Second\n3. Third");
});

test("list --unread leaves out read items and keeps the numbers", () => {
  const { run } = filled();
  run("done", "2");
  assert.equal(run("list", "--unread").out, "1. First\n3. Third");
});

test("list --unread says so when nothing is left to read", () => {
  const { run } = app();
  const nothing = { status: 0, out: "Nothing to read yet.", err: "" };
  assert.deepEqual(run("list", "--unread"), nothing);
  run("add", "Only");
  run("done", "1");
  assert.deepEqual(run("list", "--unread"), nothing);
  assert.equal(run("list").out, "✓ 1. Only");
});

test("done without a number is explained with status 1", () => {
  const { file, run } = app();
  assert.deepEqual(run("done"), { status: 1, out: "", err: "done needs a number." });
  assert.equal(existsSync(file), false);
});

test("an unknown number is explained with status 1 and changes nothing", () => {
  const { file, run } = filled();
  const saved = readFileSync(file, "utf8");
  for (const number of ["9", "abc", "0", "1.0", "1 2"]) {
    assert.deepEqual(run("done", number), {
      status: 1, out: "", err: `There is no item ${number}.`,
    });
  }
  assert.equal(readFileSync(file, "utf8"), saved);
});

test("items saved without a read mark count as unread and can be marked", () => {
  const { file, run } = app();
  const items = [{ number: 1, title: "Old" }, { number: 2, title: "Older" }];
  writeFileSync(file, JSON.stringify({ next: 3, items }));
  assert.equal(run("list", "--unread").out, "1. Old\n2. Older");
  assert.equal(run("done", "1").status, 0);
  assert.equal(run("list").out, "✓ 1. Old\n2. Older");
});

test("done keeps a file that is not a reading list as it is", () => {
  const { file, run } = app();
  writeFileSync(file, "my notes");
  assert.deepEqual(run("done", "1"), {
    status: 1, out: "", err: `${file} is not a reading list; it was not changed.`,
  });
  assert.equal(readFileSync(file, "utf8"), "my notes");
});

test("help shows done and the unread option, each on one line", () => {
  const lines = app().run("help").out.split("\n");
  for (const usage of ["done <number>", "list [--unread]"]) {
    assert.equal(lines.filter((line) => line.startsWith(`  ${usage} `)).length, 1);
  }
});

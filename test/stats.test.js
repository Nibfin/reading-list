import assert from "node:assert/strict";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { test } from "node:test";
import { app } from "./app.js";

const counts = (items, read, unread) => ({
  status: 0, out: `Items: ${items}\nRead: ${read}\nUnread: ${unread}`, err: "",
});

test("stats counts all, read and unread items and changes nothing", () => {
  const { file, run } = app();
  for (const title of ["First", "Second", "Third"]) run("add", title);
  assert.deepEqual(run("stats"), counts(3, 0, 3));
  run("done", "2");
  const before = readFileSync(file, "utf8");
  assert.deepEqual(run("stats"), counts(3, 1, 2));
  assert.deepEqual(run("stats", "--unread"), counts(3, 1, 2));
  assert.equal(readFileSync(file, "utf8"), before);
  run("done", "1");
  run("done", "3");
  assert.deepEqual(run("stats"), counts(3, 3, 0));
});

test("stats of an empty list prints zeros and creates no file", () => {
  const { file, run } = app();
  assert.deepEqual(run("stats"), counts(0, 0, 0));
  assert.equal(existsSync(file), false);
  writeFileSync(file, JSON.stringify({ next: 1, items: [] }));
  assert.deepEqual(run("stats"), counts(0, 0, 0));
});

test("stats counts each tagged item once", () => {
  const { run } = app();
  run("add", "Dune", "--tag", "fiction", "--tag", "classic");
  run("add", "Refactoring");
  run("done", "1");
  assert.deepEqual(run("stats"), counts(2, 1, 1));
});

test("stats counts the items in the list, not the numbers given out", () => {
  const { file, run } = app();
  const items = [{ number: 2, title: "Second" }, { number: 7, title: "Seventh", read: true }];
  writeFileSync(file, JSON.stringify({ next: 9, items }));
  assert.deepEqual(run("stats"), counts(2, 1, 1));
});

test("stats keeps a file that is not a reading list as it is", () => {
  const { file, run } = app();
  writeFileSync(file, "my notes");
  assert.deepEqual(run("stats"), {
    status: 1, out: "", err: `${file} is not a reading list; it was not changed.`,
  });
  assert.equal(readFileSync(file, "utf8"), "my notes");
});

test("help shows stats on one line", () => {
  const lines = app().run("help").out.split("\n");
  assert.equal(lines.filter((line) => line.startsWith("  stats ")).length, 1);
});

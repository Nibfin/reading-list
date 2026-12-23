import assert from "node:assert/strict";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { test } from "node:test";
import { app } from "./app.js";

const nothing = { status: 0, out: "Nothing to read yet.", err: "" };
const noValue = { status: 1, out: "", err: "--tag needs a value." };
const saved = (file) => JSON.parse(readFileSync(file, "utf8")).items;

/** A reading list with tagged, untagged and read items. */
function tagged() {
  const list = app();
  list.run("add", "Dune", "--tag", "Fiction", "--tag", "classic");
  list.run("add", "Refactoring");
  list.run("add", "Emma", "--tag", "fiction");
  list.run("add", "Ulysses", "--tag", "FICTION", "--tag", "Classic");
  list.run("done", "3");
  return list;
}

test("add stores one or more tags and prints the same line", () => {
  const { file, run } = app();
  assert.deepEqual(run("add", "Dune", "--tag", "Fiction"), {
    status: 0, out: "Added 1. Dune", err: "",
  });
  run("add", "Emma", "--tag", "Fiction", "--tag", " classic ");
  assert.deepEqual(saved(file), [
    { number: 1, title: "Dune", tags: ["Fiction"] },
    { number: 2, title: "Emma", tags: ["Fiction", "classic"] },
  ]);
});

test("--tag can stand anywhere in add", () => {
  const { run } = app();
  assert.equal(run("add", "--tag", "Fiction", "Dune", "Messiah").out, "Added 1. Dune Messiah");
  assert.equal(run("add", "Dune", "--tag", "Fiction", "Messiah").out, "Added 2. Dune Messiah");
});

test("an item keeps a tag once, as first spelled", () => {
  const { file, run } = app();
  run("add", "Dune", "--tag", "Fiction", "--tag", "fiction");
  assert.deepEqual(saved(file)[0].tags, ["Fiction"]);
});

test("without --tag, add saves the same fields and title as before", () => {
  const { file, run } = app();
  run("add", "Dune");
  run("add", "Learn", "-x", "--foo", "now");
  run("add", "How --tag works");
  assert.deepEqual(saved(file), [
    { number: 1, title: "Dune" },
    { number: 2, title: "Learn -x --foo now" },
    { number: 3, title: "How --tag works" },
  ]);
});

test("list --tag shows only items with that tag, whatever the case", () => {
  const { run } = tagged();
  assert.equal(run("list", "--tag", "FICTION").out, "1. Dune\n✓ 3. Emma\n4. Ulysses");
  assert.equal(run("list").out, "1. Dune\n2. Refactoring\n✓ 3. Emma\n4. Ulysses");
});

test("list --tag combines with --unread and with other tags", () => {
  const { run } = tagged();
  assert.equal(run("list", "--tag", "fiction", "--unread").out, "1. Dune\n4. Ulysses");
  assert.equal(run("list", "--unread", "--tag", "fiction").out, "1. Dune\n4. Ulysses");
  assert.equal(run("list", "--tag", "fiction", "--tag", "classic").out, "1. Dune\n4. Ulysses");
});

test("list --tag says so when nothing matches", () => {
  assert.deepEqual(app().run("list", "--tag", "none"), nothing);
  assert.deepEqual(tagged().run("list", "--tag", "none"), nothing);
});

test("--tag without a value is explained with status 1 and changes nothing", () => {
  const { file, run } = tagged();
  const before = readFileSync(file, "utf8");
  for (const args of [
    ["add", "Dune", "--tag"],
    ["add", "Dune", "--tag", " "],
    ["add", "--tag", "--tag", "Fiction", "Dune"],
    ["list", "--tag"],
    ["list", "--tag", ""],
    ["list", "--tag", "--unread"],
  ]) assert.deepEqual(run(...args), noValue);
  assert.equal(readFileSync(file, "utf8"), before);
});

test("a tag is not a title", () => {
  const { file, run } = app();
  assert.deepEqual(run("add", "--tag", "Fiction"), {
    status: 1, out: "", err: "add needs a title.",
  });
  assert.equal(existsSync(file), false);
});

test("a list saved without tags still loads and takes tagged items", () => {
  const { file, run } = app();
  const items = [{ number: 1, title: "Old" }, { number: 2, title: "Older", read: true }];
  writeFileSync(file, JSON.stringify({ next: 3, items }));
  assert.equal(run("list").out, "1. Old\n✓ 2. Older");
  assert.deepEqual(run("list", "--tag", "fiction"), nothing);
  assert.equal(run("add", "Dune", "--tag", "fiction").out, "Added 3. Dune");
  assert.equal(run("list", "--tag", "fiction").out, "3. Dune");
});

test("done keeps the tags of an item", () => {
  const { file, run } = app();
  run("add", "Dune", "--tag", "Fiction");
  run("done", "1");
  assert.deepEqual(saved(file), [{ number: 1, title: "Dune", tags: ["Fiction"], read: true }]);
});

test("--tag keeps a file that is not a reading list as it is", () => {
  const { file, run } = app();
  writeFileSync(file, "my notes");
  for (const args of [["add", "Dune", "--tag", "fiction"], ["list", "--tag", "fiction"]]) {
    assert.deepEqual(run(...args), {
      status: 1, out: "", err: `${file} is not a reading list; it was not changed.`,
    });
  }
  assert.equal(readFileSync(file, "utf8"), "my notes");
});

test("help shows the tag option of add and list, each on one line", () => {
  const lines = app().run("help").out.split("\n");
  for (const usage of ["add <title> [--tag <tag>]", "list [--unread] [--tag <tag>]"]) {
    assert.equal(lines.filter((line) => line.startsWith(`  ${usage} `)).length, 1);
  }
});

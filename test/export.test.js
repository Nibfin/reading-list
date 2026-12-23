import assert from "node:assert/strict";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { test } from "node:test";
import { app } from "./app.js";

const nothing = { status: 0, out: "Nothing to read yet.", err: "" };
const printed = (...lines) => ({ status: 0, out: lines.join("\n"), err: "" });

/** A reading list with one item for each title. */
function listOf(...titles) {
  const list = app();
  for (const title of titles) list.run("add", title);
  return list;
}

test("export prints a checkbox for each item, oldest first, and changes nothing", () => {
  const { file, run } = listOf("First", "Second", "Third");
  run("done", "2");
  const before = readFileSync(file, "utf8");
  assert.deepEqual(run("export"), printed("- [ ] First", "- [x] Second", "- [ ] Third"));
  assert.deepEqual(run("export", "--unread"), run("export"));
  assert.equal(readFileSync(file, "utf8"), before);
});

test("export still prints the items when every one is read", () => {
  const { run } = listOf("First", "Second");
  run("done", "1");
  run("done", "2");
  assert.deepEqual(run("export"), printed("- [x] First", "- [x] Second"));
});

test("export of an empty list prints the same line as list", () => {
  const { file, run } = app();
  assert.deepEqual(run("export"), nothing);
  assert.equal(existsSync(file), false);
  writeFileSync(file, JSON.stringify({ next: 1, items: [] }));
  assert.deepEqual(run("export"), nothing);
  assert.deepEqual(run("list"), nothing);
});

test("export prints tagged items without their tags", () => {
  const { run } = app();
  run("add", "Dune", "--tag", "fiction");
  run("add", "Refactoring");
  assert.deepEqual(run("export"), printed("- [ ] Dune", "- [ ] Refactoring"));
});

const titles = [
  ["C* and *x* snake_case", "C\\* and \\*x\\* snake\\_case"],
  ["`a` ~b~ &amp; \\", "\\`a\\` \\~b\\~ \\&amp; \\\\"],
  ["Vec<T> [a](b)", "Vec&lt;T> \\[a\\](b)"],
  ["See https://example.com/a_b?x=1&y=2", "See https://example.com/a_b?x=1&y=2"],
  ["See http://example.com/a_b then c_d", "See http://example.com/a_b then c\\_d"],
  ["See www.example.com/a_b?x=1&y=2", "See www.example.com/a_b?x=1&y=2"],
  ["www.example.com/a_b", "www.example.com/a_b"],
  ["(www.example.com/a_b)", "(www.example.com/a_b)"],
  ["awww._x_", "awww.\\_x\\_"],
  ["https://example.com/<b>x</b>", "https://example.com/&lt;b>x&lt;/b>"],
  ["See https://example.com/\\<img src=x>", "See https://example.com/\\\\&lt;img src=x>"],
  ["https://\\<b>x</b>", "https://\\\\&lt;b>x&lt;/b>"],
  ["One\r\n\n  - two", "One - two"],
];

for (const [title, text] of titles) {
  test(`export keeps the title ${JSON.stringify(title)} readable on one line`, () => {
    assert.deepEqual(listOf(title).run("export"), printed(`- [ ] ${text}`));
  });
}

test("export keeps a file that is not a reading list as it is", () => {
  const { file, run } = app();
  writeFileSync(file, "my notes");
  assert.deepEqual(run("export"), {
    status: 1, out: "", err: `${file} is not a reading list; it was not changed.`,
  });
  assert.equal(readFileSync(file, "utf8"), "my notes");
});

test("help shows export on one line", () => {
  const lines = app().run("help").out.split("\n");
  assert.equal(lines.filter((line) => line.startsWith("  export ")).length, 1);
});

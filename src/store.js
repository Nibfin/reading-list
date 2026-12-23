import { existsSync, readFileSync, writeFileSync } from "node:fs";

/** The list file: READING_LIST_FILE, or reading-list.json in the current folder. */
export const listFile = (env = process.env) => env.READING_LIST_FILE || "reading-list.json";

/** Reads the list; a missing file is an empty list, any other invalid one an error. */
export function load(file) {
  if (!existsSync(file)) return { next: 1, items: [] };
  let list;
  try {
    list = JSON.parse(readFileSync(file, "utf8"));
  } catch {
    list = undefined;
  }
  const valid = Number.isInteger(list?.next) && Array.isArray(list.items);
  if (!valid) throw new Error(`${file} is not a reading list; it was not changed.`);
  return list;
}

export function save(file, list) {
  writeFileSync(file, `${JSON.stringify(list, null, 2)}\n`);
}

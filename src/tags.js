/** Tags are the same when they differ only in upper and lower case. */
const same = (a, b) => a.toLowerCase() === b.toLowerCase();

/**
 * Takes every `--tag <tag>` out of the arguments; the rest keep their order. A repeated tag
 * is kept once, as first spelled. A value that starts with `--` counts as missing, so a
 * forgotten value before another option is reported instead of taking that option as the tag.
 */
export function takeTags(args) {
  const tags = [];
  const rest = [];
  for (let i = 0; i < args.length; i += 1) {
    if (args[i] !== "--tag") {
      rest.push(args[i]);
      continue;
    }
    i += 1;
    const tag = (args[i] ?? "").trim();
    if (tag === "" || tag.startsWith("--")) throw new Error("--tag needs a value.");
    if (!tags.some((earlier) => same(earlier, tag))) tags.push(tag);
  }
  return { tags, rest };
}

/** Whether the item has the tag; items saved without tags have none. */
export const hasTag = ({ tags = [] }, tag) => tags.some((own) => same(own, tag));

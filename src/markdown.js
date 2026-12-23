/** A whole web address, or one character that Markdown could read as formatting. */
const addressOrSpecial = /(?:https?:\/\/|(?<![^\s*_~(])www\.)[^\s<\\]*|[\\`*_[\]<&~]/g;

/**
 * Makes a title read the same after rendering, on one line. Web addresses stay as they are
 * so that they keep working. `<` is written as `&lt;` because a link in front of it would
 * take a backslash as part of its address and leave the `<` to start an HTML tag.
 */
const titleText = (title) =>
  title.replace(/\s+/g, " ").replace(addressOrSpecial, (match) => {
    if (match === "<") return "&lt;";
    return match.length > 1 ? match : `\\${match}`;
  });

/** The items as a Markdown task list in the given order, with a checked box for read ones. */
export const toMarkdown = (items) =>
  items.map(({ title, read }) => `- [${read ? "x" : " "}] ${titleText(title)}`).join("\n");

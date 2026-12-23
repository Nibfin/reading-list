import { toMarkdown } from "./markdown.js";
import { load, save } from "./store.js";
import { hasTag, takeTags } from "./tags.js";

/** What `list` and `export` print when there is nothing to show. */
const nothing = "Nothing to read yet.";

/** Each command: its usage, one line of help, and what it does; it returns the text to print. */
export const commands = {
  add: {
    usage: "add <title> [--tag <tag>]",
    help: "Add an item to the list; --tag can be repeated",
    run(file, args) {
      const { tags, rest } = takeTags(args);
      const title = rest.join(" ").trim();
      if (title === "") throw new Error("add needs a title.");
      const list = load(file);
      const number = list.next;
      list.items.push({ number, title, ...(tags.length > 0 && { tags }) });
      list.next = number + 1;
      save(file, list);
      return `Added ${number}. ${title}`;
    },
  },
  list: {
    usage: "list [--unread] [--tag <tag>]",
    help: "Show the list, oldest first; --unread leaves out read items, --tag shows one tag",
    run(file, args) {
      const { tags, rest } = takeTags(args);
      const unread = rest.includes("--unread");
      const shown = load(file).items.filter(
        (item) => !(unread && item.read) && tags.every((tag) => hasTag(item, tag)),
      );
      if (shown.length === 0) return nothing;
      return shown
        .map(({ number, title, read }) => `${read ? "✓ " : ""}${number}. ${title}`)
        .join("\n");
    },
  },
  done: {
    usage: "done <number>",
    help: "Mark an item as read",
    run(file, args) {
      const wanted = args.join(" ").trim();
      if (wanted === "") throw new Error("done needs a number.");
      const list = load(file);
      const item = list.items.find(({ number }) => String(number) === wanted);
      if (!item) throw new Error(`There is no item ${wanted}.`);
      item.read = true;
      save(file, list);
      return `Marked as read: ${item.number}. ${item.title}`;
    },
  },
  export: {
    usage: "export",
    help: "Print the whole list as Markdown, with a checkbox for each item",
    run(file) {
      const { items } = load(file);
      return items.length === 0 ? nothing : toMarkdown(items);
    },
  },
  stats: {
    usage: "stats",
    help: "Show how many items there are, how many are read and how many are unread",
    run(file) {
      const { items } = load(file);
      const read = items.filter((item) => item.read).length;
      return [`Items: ${items.length}`, `Read: ${read}`, `Unread: ${items.length - read}`].join("\n");
    },
  },
  help: {
    usage: "help",
    help: "Show this help",
    run() {
      const all = Object.values(commands);
      const width = Math.max(...all.map(({ usage }) => usage.length));
      const lines = all.map(({ usage, help }) => `  ${usage.padEnd(width)}  ${help}`);
      return ["Usage: reading-list <command>", "", ...lines].join("\n");
    },
  },
};

/** Runs one command line and returns the text to print. */
export function run(file, [name = "help", ...args]) {
  if (!Object.hasOwn(commands, name)) {
    throw new Error(`Unknown command: ${name}. Run reading-list help.`);
  }
  return commands[name].run(file, args);
}

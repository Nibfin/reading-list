import { load, save } from "./store.js";

/** Each command: its usage, one line of help, and what it does; it returns the text to print. */
export const commands = {
  add: {
    usage: "add <title>",
    help: "Add an item to the list",
    run(file, args) {
      const title = args.join(" ").trim();
      if (title === "") throw new Error("add needs a title.");
      const list = load(file);
      const number = list.next;
      list.items.push({ number, title });
      list.next = number + 1;
      save(file, list);
      return `Added ${number}. ${title}`;
    },
  },
  list: {
    usage: "list [--unread]",
    help: "Show the list, oldest first; --unread leaves out read items",
    run(file, args) {
      const { items } = load(file);
      const shown = args.includes("--unread") ? items.filter(({ read }) => !read) : items;
      if (shown.length === 0) return "Nothing to read yet.";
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

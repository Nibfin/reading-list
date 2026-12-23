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
    usage: "list",
    help: "Show the list, oldest first",
    run(file) {
      const { items } = load(file);
      if (items.length === 0) return "Nothing to read yet.";
      return items.map(({ number, title }) => `${number}. ${title}`).join("\n");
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

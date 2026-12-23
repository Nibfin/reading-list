# Reading List

A small command-line reading list, with no dependencies. It is the official example project of [Nibfin](https://nibfin.com/), which is developed in [taco3064/nibfin-core](https://github.com/taco3064/nibfin-core). Its rules are kept in a Nibfin Proposal, and its features are delivered from GitHub Issues by Nibfin.

```sh
node src/cli.js add "The Mythical Man-Month"
node src/cli.js add "Dune" --tag fiction --tag classic
node src/cli.js list
node src/cli.js done 1
node src/cli.js list --unread
node src/cli.js list --tag fiction
node src/cli.js export > reading-list.md
node src/cli.js stats
node src/cli.js help
```

The list is kept in `reading-list.json` in the current folder, or in the file named by `READING_LIST_FILE`.

Run the tests with `npm test`. Node.js 22 or later is needed.

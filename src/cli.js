#!/usr/bin/env node
import { run } from "./commands.js";
import { listFile } from "./store.js";

try {
  console.log(run(listFile(), process.argv.slice(2)));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}

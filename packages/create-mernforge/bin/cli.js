#!/usr/bin/env node

import { Command } from "commander";
import { createRequire } from "node:module";
import { generateProject } from "../src/generate-project.js";

const require = createRequire(import.meta.url);
const { version } = require("../package.json");

const program = new Command();

program
  .name("create-mernforge")
  .description("Create modern MERN applications with a single command")
  .version(version);

program
  .argument("[project-name]", "Name of your MERN project")
  .action((projectName) => {
    if (!projectName) {
      program.help();
      return;
    }

    try {
      const targetDirectory = generateProject(projectName);

      console.log("\nMernForge project created successfully!");
      console.log(`Location: ${targetDirectory}`);
      console.log("\nNext steps:");
      console.log(`  cd ${projectName}`);
      console.log("  npm install");
      console.log("  npm run dev");
    } catch (error) {
      console.error(`\nError: ${error.message}`);
      process.exitCode = 1;
    }
  });

program.parse();

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  validateProjectName,
  validateTargetDirectory,
} from "./validate-project.js";

const templateDirectory = fileURLToPath(
  new URL("../templates/mern-js/", import.meta.url),
);

const excludedNames = new Set([
  "node_modules",
  "dist",
  "coverage",
  "package-lock.json",
  ".env",
]);

function copyTemplate(source, destination) {
  for (const entry of fs.readdirSync(source, {
    withFileTypes: true,
  })) {
    if (excludedNames.has(entry.name)) {
      continue;
    }

    const sourcePath = path.join(source, entry.name);
    const destinationPath = path.join(destination, entry.name);

    // Never copy symbolic links from the template.
    const stats = fs.lstatSync(sourcePath);

    if (stats.isSymbolicLink()) {
      throw new Error(
        `Template contains an unsupported symbolic link: ${entry.name}`,
      );
    }

    if (stats.isDirectory()) {
      fs.mkdirSync(destinationPath);
      copyTemplate(sourcePath, destinationPath);
    } else if (stats.isFile()) {
      fs.copyFileSync(sourcePath, destinationPath, fs.constants.COPYFILE_EXCL);
    } else {
      throw new Error(`Unsupported template entry: ${entry.name}`);
    }
  }
}

export function generateProject(projectName, cwd = process.cwd()) {
  const validName = validateProjectName(projectName);

  const targetDirectory = validateTargetDirectory(validName, cwd);

  // Initial policy: never generate inside an existing directory,
  // even if it is empty.
  if (fs.existsSync(targetDirectory)) {
    throw new Error(`Target directory "${validName}" already exists.`);
  }

  let created = false;

  try {
    // Exclusive directory creation prevents overwriting
    // a destination created after validation.
    fs.mkdirSync(targetDirectory);
    created = true;

    copyTemplate(templateDirectory, targetDirectory);

    const packagePath = path.join(targetDirectory, "package.json");

    const packageJson = JSON.parse(fs.readFileSync(packagePath, "utf8"));

    packageJson.name = validName;

    fs.writeFileSync(packagePath, JSON.stringify(packageJson, null, 2) + "\n", {
      flag: "w",
    });

    return targetDirectory;
  } catch (error) {
    // Only clean up a directory this invocation created.
    // Never remove a pre-existing destination.
    if (created) {
      fs.rmSync(targetDirectory, {
        recursive: true,
        force: true,
      });
    }

    throw error;
  }
}

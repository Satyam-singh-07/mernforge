import fs from "node:fs";
import path from "node:path";
import validateNpmPackageName from "validate-npm-package-name";

export function validateProjectName(projectName) {
  if (!projectName || typeof projectName !== "string") {
    throw new Error("Project name is required.");
  }

  if (
    projectName === "." ||
    projectName === ".." ||
    projectName.includes("/") ||
    projectName.includes("\\")
  ) {
    throw new Error("Project name must be a single directory name.");
  }

  const result = validateNpmPackageName(projectName);

  if (!result.validForNewPackages) {
    const reasons = [...(result.errors ?? []), ...(result.warnings ?? [])];

    throw new Error(
      `Invalid project name "${projectName}": ${reasons.join(", ")}`,
    );
  }

  return projectName;
}

export function validateTargetDirectory(projectName, cwd = process.cwd()) {
  const targetDirectory = path.resolve(cwd, projectName);

  if (fs.existsSync(targetDirectory)) {
    const stats = fs.lstatSync(targetDirectory);

    if (stats.isSymbolicLink()) {
      throw new Error("Target directory cannot be a symbolic link.");
    }

    if (!stats.isDirectory()) {
      throw new Error("A file already exists with this name.");
    }

    if (fs.readdirSync(targetDirectory).length > 0) {
      throw new Error(`Target directory "${projectName}" is not empty.`);
    }
  }

  return targetDirectory;
}

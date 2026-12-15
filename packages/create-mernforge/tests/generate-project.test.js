import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { generateProject } from "../src/generate-project.js";

function createTestDirectory(t) {
  const directory = fs.mkdtempSync(
    path.join(os.tmpdir(), "mernforge-generator-test-"),
  );

  t.after(() => {
    fs.rmSync(directory, {
      recursive: true,
      force: true,
    });
  });

  return directory;
}

test("generates a MERN application with MongoDB integration", (t) => {
  const cwd = createTestDirectory(t);

  const target = generateProject("demo-app", cwd);

  assert.equal(target, path.join(cwd, "demo-app"));

  // Verify generated files
  const expectedFiles = [
    "package.json",
    "client/package.json",
    "client/index.html",
    "client/src/main.jsx",
    "server/package.json",
    "server/src/index.js",
    "server/src/config/db.js",
    "server/.env.example",
    "server/.gitignore",
  ];

  for (const file of expectedFiles) {
    assert.ok(
      fs.existsSync(path.join(target, file)),
      `Missing generated file: ${file}`,
    );
  }

  // Verify generated project name
  const packageJson = JSON.parse(
    fs.readFileSync(path.join(target, "package.json"), "utf8"),
  );

  assert.equal(packageJson.name, "demo-app");

  // Verify MongoDB dependencies
  const serverPackage = JSON.parse(
    fs.readFileSync(path.join(target, "server/package.json"), "utf8"),
  );

  assert.ok(serverPackage.dependencies.mongoose);
  assert.ok(serverPackage.dependencies.dotenv);

  // Verify MongoDB connection configuration
  const dbConfig = fs.readFileSync(
    path.join(target, "server/src/config/db.js"),
    "utf8",
  );

  assert.match(dbConfig, /mongoose\.connect/);
  assert.match(dbConfig, /MONGO_URI/);

  // Verify environment example
  const envExample = fs.readFileSync(
    path.join(target, "server/.env.example"),
    "utf8",
  );

  assert.match(envExample, /MONGO_URI=/);
  assert.match(envExample, /PORT=/);

  // Verify environment protection
  const gitignore = fs.readFileSync(
    path.join(target, "server/.gitignore"),
    "utf8",
  );

  assert.match(gitignore, /\.env/);
  assert.match(gitignore, /!\.env\.example/);
});

test("does not copy temporary development files", (t) => {
  const cwd = createTestDirectory(t);
  const target = generateProject("clean-app", cwd);

  const excludedPaths = [
    "node_modules",
    "package-lock.json",
    "client/dist",
    ".env",
  ];

  for (const relativePath of excludedPaths) {
    assert.equal(
      fs.existsSync(path.join(target, relativePath)),
      false,
      `Unexpected generated path: ${relativePath}`,
    );
  }
});

test("rejects an existing project without overwriting", (t) => {
  const cwd = createTestDirectory(t);
  const target = path.join(cwd, "existing-app");

  fs.mkdirSync(target);
  fs.writeFileSync(path.join(target, "important.txt"), "Do not delete");

  assert.throws(() => generateProject("existing-app", cwd), /not empty/);

  assert.equal(
    fs.readFileSync(path.join(target, "important.txt"), "utf8"),
    "Do not delete",
  );
});

test("rejects an existing empty directory", (t) => {
  const cwd = createTestDirectory(t);
  const target = path.join(cwd, "empty-app");

  fs.mkdirSync(target);

  assert.throws(() => generateProject("empty-app", cwd), /already exists/);

  assert.ok(fs.existsSync(target));
});

test("rejects unsafe project names", (t) => {
  const cwd = createTestDirectory(t);

  assert.throws(() => generateProject("../outside", cwd));

  assert.throws(() => generateProject("My App", cwd));
});

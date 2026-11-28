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

test("generates a MERN application", (t) => {
  const cwd = createTestDirectory(t);

  const target = generateProject("demo-app", cwd);

  assert.equal(target, path.join(cwd, "demo-app"));

  const expectedFiles = [
    "package.json",
    "client/package.json",
    "client/index.html",
    "client/src/main.jsx",
    "server/package.json",
    "server/src/index.js",
  ];

  for (const file of expectedFiles) {
    assert.ok(
      fs.existsSync(path.join(target, file)),
      `Missing generated file: ${file}`,
    );
  }

  const packageJson = JSON.parse(
    fs.readFileSync(path.join(target, "package.json"), "utf8"),
  );

  assert.equal(packageJson.name, "demo-app");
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

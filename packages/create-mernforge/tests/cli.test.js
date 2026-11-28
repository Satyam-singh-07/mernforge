import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const cliPath = fileURLToPath(new URL("../bin/cli.js", import.meta.url));

function runCli(args, cwd) {
  return spawnSync(process.execPath, [cliPath, ...args], {
    cwd,
    encoding: "utf8",
    timeout: 10000,
  });
}

function createTempDirectory(t) {
  const directory = fs.mkdtempSync(
    path.join(os.tmpdir(), "mernforge-cli-test-"),
  );

  t.after(() => {
    fs.rmSync(directory, {
      recursive: true,
      force: true,
    });
  });

  return directory;
}

test("CLI displays help", (t) => {
  const cwd = createTempDirectory(t);
  const result = runCli(["--help"], cwd);

  assert.equal(result.status, 0);
  assert.match(result.stdout, /Usage: create-mernforge/);
});

test("CLI displays version", (t) => {
  const cwd = createTempDirectory(t);
  const result = runCli(["--version"], cwd);

  assert.equal(result.status, 0);
  assert.match(result.stdout.trim(), /^\d+\.\d+\.\d+$/);
});

test("CLI generates an application", (t) => {
  const cwd = createTempDirectory(t);
  const result = runCli(["sample-app"], cwd);

  assert.equal(result.status, 0, result.stderr);

  assert.match(result.stdout, /MernForge project created successfully/);

  assert.ok(fs.existsSync(path.join(cwd, "sample-app", "package.json")));
});

test("CLI rejects invalid project names", (t) => {
  const cwd = createTempDirectory(t);
  const result = runCli(["../outside"], cwd);

  assert.equal(result.status, 1);
  assert.match(result.stderr, /Error:/);
});

test("CLI refuses to overwrite an existing project", (t) => {
  const cwd = createTempDirectory(t);
  const directory = path.join(cwd, "existing-app");

  fs.mkdirSync(directory);
  fs.writeFileSync(path.join(directory, "important.txt"), "keep this data");

  const result = runCli(["existing-app"], cwd);

  assert.equal(result.status, 1);

  assert.equal(
    fs.readFileSync(path.join(directory, "important.txt"), "utf8"),
    "keep this data",
  );
});

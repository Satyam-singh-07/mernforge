import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import {
  validateProjectName,
  validateTargetDirectory,
} from "../src/validate-project.js";

// Project name validation
test("accepts valid project names", () => {
  for (const name of ["my-app", "mern_app", "my-app123"]) {
    assert.equal(validateProjectName(name), name);
  }
});

test("rejects invalid project names", () => {
  for (const name of [
    "",
    "My App",
    "../outside",
    "my/app",
    "my\\app",
    "..",
    ".",
  ]) {
    assert.throws(() => validateProjectName(name));
  }
});

// Directory validation
test("accepts a directory that does not exist", (t) => {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), "mernforge-test-"));

  t.after(() => {
    fs.rmSync(temp, { recursive: true, force: true });
  });

  const result = validateTargetDirectory("new-app", temp);

  assert.equal(result, path.join(temp, "new-app"));
});

test("accepts an empty existing directory", (t) => {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), "mernforge-test-"));

  t.after(() => {
    fs.rmSync(temp, { recursive: true, force: true });
  });

  fs.mkdirSync(path.join(temp, "empty-app"));

  assert.equal(
    validateTargetDirectory("empty-app", temp),
    path.join(temp, "empty-app"),
  );
});

test("rejects a nonempty directory", (t) => {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), "mernforge-test-"));

  t.after(() => {
    fs.rmSync(temp, { recursive: true, force: true });
  });

  const directory = path.join(temp, "existing-app");

  fs.mkdirSync(directory);
  fs.writeFileSync(path.join(directory, "README.md"), "Existing");

  assert.throws(
    () => validateTargetDirectory("existing-app", temp),
    /not empty/,
  );
});

test("rejects an existing file", (t) => {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), "mernforge-test-"));

  t.after(() => {
    fs.rmSync(temp, { recursive: true, force: true });
  });

  fs.writeFileSync(path.join(temp, "existing-app"), "Existing");

  assert.throws(
    () => validateTargetDirectory("existing-app", temp),
    /file already exists/,
  );
});

test("rejects a symbolic link", (t) => {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), "mernforge-test-"));

  t.after(() => {
    fs.rmSync(temp, { recursive: true, force: true });
  });

  fs.mkdirSync(path.join(temp, "actual-app"));

  fs.symlinkSync(path.join(temp, "actual-app"), path.join(temp, "linked-app"));

  assert.throws(
    () => validateTargetDirectory("linked-app", temp),
    /symbolic link/,
  );
});

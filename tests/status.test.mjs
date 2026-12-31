import assert from "node:assert/strict";
import test from "node:test";

import {
  capabilities,
  crates,
  engine,
  IN_PROGRESS,
  landing,
  packages,
  RELEASED,
  shipped,
  STATES,
} from "../src/data/status.mjs";

// src/data/status.mjs is the one place a release is recorded: the site's pages
// render their claims from it and scripts/site-conformance-check.mjs derives
// its checks from it. These tests hold the data to the shape both rely on.

const byId = Object.fromEntries(capabilities.map((capability) => [capability.id, capability]));
const SEMVER = /^\d+\.\d+\.\d+$/;

test("every capability states a state this site knows how to check", () => {
  assert.ok(capabilities.length >= 3, `only ${capabilities.length} capabilities`);
  for (const capability of capabilities) {
    assert.ok(capability.id, "a capability has an id");
    assert.ok(capability.name, `${capability.id} has no name`);
    assert.ok(
      STATES.includes(capability.state),
      `${capability.id} state "${capability.state}" is not one of ${STATES.join(", ")}`
    );
  }
});

test("every capability names where it stands and links the issue that tracks it", () => {
  for (const capability of capabilities) {
    assert.ok(capability.where, `${capability.id} says nowhere it stands`);
    assert.match(capability.where, /^[a-z]/, `${capability.id} where-clause is not a predicate`);
    assert.match(capability.ref, /^[a-z0-9-]+(?:\/[a-z0-9-]+)?#\d+$/, `${capability.id} ref is not an issue reference`);
    assert.match(capability.href, /^https:\/\/github\.com\//, `${capability.id} href is not a GitHub URL`);
    assert.ok(
      capability.href.endsWith(capability.ref.split("#")[1]),
      `${capability.id} href does not point at ${capability.ref}`
    );
    assert.ok(capability.what.length > 0, `${capability.id} lists nothing it does`);
  }
});

test("a capability that is landing says what is not built yet", () => {
  for (const capability of landing) {
    assert.ok(capability.notYet, `${capability.id} claims no release boundary`);
    assert.ok(capability.notYetClause, `${capability.id} has no not-yet clause`);
  }
  for (const capability of shipped) {
    assert.equal(capability.notYet, undefined, `${capability.id} is released but carries a not-yet claim`);
  }
});

test("a secondary reference resolves like the primary one", () => {
  for (const capability of capabilities.filter((entry) => entry.also)) {
    assert.match(capability.also.ref, /^[a-z0-9-]+(?:\/[a-z0-9-]+)?#\d+$/);
    assert.match(capability.also.href, /^https:\/\/github\.com\//);
    assert.ok(capability.also.href.endsWith(capability.also.ref.split("#")[1]));
  }
});

test("the reference engine is released as selagraph on crates.io", () => {
  assert.equal(engine.name, "selagraph");
  assert.match(engine.version, SEMVER);
  assert.match(engine.cliVersion, SEMVER);
  assert.ok(engine.crateHref.includes("crates.io"));
  assert.equal(crates.length, 2);
  for (const crate of crates) {
    assert.ok(crate.name, "a crate has a name");
    assert.equal(crate.version, crate.id === "cli" ? engine.cliVersion : engine.version);
    assert.ok(crate.install.startsWith("cargo "), `${crate.id} has no cargo install command`);
    assert.match(crate.href, /^https:\/\//);
  }
  assert.equal(byId.engine.state, RELEASED);
  assert.ok(byId.engine.where.includes(engine.name), "the engine capability does not name the crate");
});

test("the runtime packages name their registry and install command", () => {
  assert.deepEqual(
    packages.map((entry) => entry.registry),
    ["PyPI", "RubyGems", "npm"]
  );
  for (const entry of packages) {
    assert.equal(entry.name, "selagraph");
    assert.match(entry.currentVersion, SEMVER);
    assert.match(entry.pendingVersion, SEMVER);
    assert.ok(entry.install.includes(entry.name), `${entry.id} install command does not name the package`);
    assert.match(entry.href, /^https:\/\//);
    assert.ok(entry.binds, `${entry.id} does not say what it binds`);
  }
});

test("no capability claims the implementation ships inside the ceradoc gem", () => {
  for (const capability of capabilities) {
    assert.ok(
      !/ceradoc/i.test(`${capability.where} ${capability.what.join(" ")}`),
      `${capability.id} still claims a ceradoc implementation`
    );
  }
});

test("the mention triggers are regexes, and only where a page can be caught", () => {
  for (const capability of capabilities) {
    if (capability.mention === null) continue;
    assert.doesNotThrow(() => new RegExp(capability.mention, "i"), `${capability.id} mention is not a regex`);
  }
  // A capability with no trigger is checked on the status pages only, so it
  // must at least be named there.
  assert.ok(capabilities.filter((entry) => entry.mention === null).length >= 1);
});

test("the shipped and landing lists partition the capabilities", () => {
  assert.deepEqual(shipped, capabilities.filter((entry) => entry.state === RELEASED));
  assert.deepEqual(landing, capabilities.filter((entry) => entry.state === IN_PROGRESS));
  assert.equal(shipped.length + landing.length, capabilities.length);
});

test("editor support is source-available, not claimed as a published package", () => {
  const editor = byId["editor-support"];
  assert.ok(editor, "no editor-support capability");
  assert.equal(editor.state, IN_PROGRESS);
  assert.match(editor.where, /source-available/);
  assert.doesNotMatch(editor.where, /^released/);
  assert.match(editor.what.join(" "), /neither has a tagged release|no published package/);
  assert.ok(editor.notYet);
  assert.ok(editor.notYetClause);
});

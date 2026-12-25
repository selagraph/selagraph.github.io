import assert from "node:assert/strict";
import test from "node:test";

import {
  capabilities,
  gem,
  IN_PROGRESS,
  landing,
  RELEASED,
  shipped,
  STATES,
} from "../src/data/status.mjs";

// src/data/status.mjs is the one place a release is recorded: the site's pages
// render their claims from it and scripts/site-conformance-check.mjs derives
// its checks from it. These tests hold the data to the shape both rely on.

const byId = Object.fromEntries(capabilities.map((capability) => [capability.id, capability]));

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

test("a capability that is landing has something that keeps it honest", () => {
  const implemented = byId.interpretive;
  assert.equal(implemented.state, IN_PROGRESS);
  assert.ok(implemented.notYet, "the interpretive layer claims no release boundary");
});

test("a secondary reference resolves like the primary one", () => {
  for (const capability of capabilities.filter((entry) => entry.also)) {
    assert.match(capability.also.ref, /^[a-z-]+#\d+$/);
    assert.match(capability.also.href, /^https:\/\/github\.com\//);
    assert.ok(capability.also.href.endsWith(capability.also.ref.split("#")[1]));
  }
});

test("the released layer is the markup layer, and it ships inside the gem", () => {
  assert.equal(byId.markup.state, RELEASED);
  assert.ok(byId.markup.where.includes(gem.name), "the markup layer does not name the gem");
  assert.match(gem.fromVersion, /^\d+\.\d+\.\d+$/);
  assert.match(gem.currentVersion, /^\d+\.\d+\.\d+$/);
  assert.notEqual(gem.fromVersion, gem.currentVersion, "the current release was never bumped past the first");
  assert.equal(gem.name, "ceradoc", "there is no selagraph package");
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

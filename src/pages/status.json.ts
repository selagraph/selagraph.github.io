import type { APIRoute } from "astro";

import {
  capabilities,
  crates,
  engine,
  landing,
  packages,
  shipped,
} from "../data/status.mjs";
import { CONFORMANCE } from "../data/conformance.mjs";
import { BUILD_DATE, SITE } from "../lib/site-meta.mjs";

export const GET: APIRoute = () => {
  const body = {
    $schema: `${SITE}/schemas/status.schema.json`,
    schema: `${SITE}/schemas/status.schema.json`,
    schemaVersion: "1.0.0",
    name: "Selagraph",
    version: engine.version,
    updated: engine.updated,
    generated: BUILD_DATE,
    license: engine.license,
    links: {
      site: `${SITE}/`,
      status: `${SITE}/status/`,
      conformance: `${SITE}/conformance/`,
      roadmap: `${SITE}/roadmap/`,
      release: engine.releaseHref,
      cliRelease: engine.cliReleaseHref,
      repository: engine.repositoryHref,
      specifications: `${SITE}/specifications/`,
      models: `${SITE}/models/`,
      docs: "https://www.selagraph.org/docs/",
      examples: `${SITE}/examples/`,
      learn: `${SITE}/learn/`,
      search: `${SITE}/search/`,
      interchange: `${SITE}/lml-interchange/`,
      compliance: `${SITE}/compliance/`,
      showcase: `${SITE}/showcase/`,
      benchmarks: `${SITE}/benchmarks/`,
      trust: `${SITE}/trust/`,
      llms: `${SITE}/llms.txt`,
      descriptor: `${SITE}/well-known/selagraph.json`,
      feed: `${SITE}/feed.json`,
    },
    engine: {
      name: engine.name,
      version: engine.version,
      cliName: engine.cliName,
      cliVersion: engine.cliVersion,
      license: engine.license,
      released: engine.released,
      wasm: {
        path: engine.wasmPath,
        sha256: engine.wasmSha256,
        release: engine.releaseHref,
      },
    },
    counts: {
      capabilities: capabilities.length,
      released: shipped.length,
      inProgress: landing.length,
    },
    crates: crates.map((entry) => ({
      name: entry.name,
      version: entry.version,
      kind: entry.kind,
      install: entry.install,
      href: entry.href,
    })),
    packages: packages.map((entry) => ({
      language: entry.language,
      name: entry.name,
      registry: entry.registry,
      version: entry.currentVersion,
      install: entry.install,
      href: entry.href,
    })),
    conformance: {
      suite: CONFORMANCE.suite,
      edition: CONFORMANCE.edition,
      cases: CONFORMANCE.cases,
      passed: CONFORMANCE.passed,
      documents: CONFORMANCE.documents,
      interchangeCases: CONFORMANCE.interchangeCases,
      interchangeFiles: CONFORMANCE.interchangeFiles,
      samples: CONFORMANCE.samples,
      updated: CONFORMANCE.updated,
      released: CONFORMANCE.released,
      suiteHref: CONFORMANCE.suiteRepo,
      r8Href: CONFORMANCE.r8Href,
      ciHref: CONFORMANCE.ciHref,
      classes: CONFORMANCE.classes,
    },
    capabilities: capabilities.map((entry) => ({
      id: entry.id,
      name: entry.name,
      state: entry.state,
      category: entry.category,
      since: entry.since,
      runtime: entry.runtime,
      where: entry.where,
      ref: entry.ref,
      href: entry.href,
      notYet: entry.notYet ?? null,
    })),
  };

  return new Response(`${JSON.stringify(body, null, 2)}\n`, {
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
};

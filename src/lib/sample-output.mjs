// Build-time sample output for /examples/.
//
// The gallery renders each sample from src/data/samples/ with the pinned
// selagraph.wasm build of the engine — the same engine the playground runs —
// so the rendered output shown is the engine's own projection, not a
// hand-written facsimile. Samples that import model files or data files report
// the browser build's diagnostics instead: the wasm build reads no files from
// disk, so those samples are run with the CLI from the sample corpus.

import { readFileSync } from "node:fs";
import { join } from "node:path";

import { engine } from "../data/status.mjs";
import { SAMPLES } from "../data/samples.mjs";
import { loadEngine } from "./selagraph-wasm.mjs";

let cached = null;

/** All sample sources and their pinned-engine check/projection results. */
export async function sampleOutputs() {
  if (cached) return cached;
  const root = process.cwd();
  const wasm = await loadEngine(readFileSync(join(root, "public/wasm/selagraph.wasm")));
  const outputs = {};
  for (const sample of SAMPLES) {
    const code = readFileSync(join(root, "src/data/samples", sample.file), "utf8");
    let check;
    let html;
    let json;
    try {
      check = wasm.check(code);
    } catch (error) {
      check = { ok: false, diagnostics: [{ code: "SG-Client-001", message: String(error) }] };
    }
    try {
      html = wasm.project(code, "html");
    } catch (error) {
      html = { ok: false, diagnostics: [{ code: "SG-Client-001", message: String(error) }] };
    }
    try {
      json = wasm.project(code, "json");
    } catch (error) {
      json = { ok: false, diagnostics: [{ code: "SG-Client-001", message: String(error) }] };
    }
    const diagnostics = check.ok
      ? html.ok
        ? []
        : html.diagnostics ?? []
      : check.diagnostics ?? html.diagnostics ?? [];
    outputs[sample.slug] = {
      code,
      lines: code.split("\n").length,
      checkOk: Boolean(check.ok),
      projectOk: Boolean(html.ok || json.ok),
      html: html.ok ? html.output : null,
      json: json.ok ? json.output : null,
      diagnostics: diagnostics.slice(0, 6),
      engineVersion: engine.version,
    };
  }
  cached = outputs;
  return outputs;
}

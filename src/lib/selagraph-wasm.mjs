// The browser loader for the Selagraph engine's WebAssembly build.
//
// The engine is written once in Rust (selagraph/selagraph-rs). Its C ABI,
// `selagraph-ffi`, is compiled for wasm32-unknown-unknown and attached to
// every engine release as `selagraph.wasm`; this site serves that exact file
// from `/wasm/selagraph.wasm` (pinned to 0.0.19 and checksummed in
// src/data/status.mjs). Nothing in this module implements a rule of the
// language: it instantiates the wasm, writes NUL-terminated strings into its
// linear memory, calls the C ABI verbs and parses the JSON they return.
//
// Pure browser APIs only (WebAssembly, TextEncoder/TextDecoder, fetch) — no
// Node imports — so the same module runs in the browser and in `npm test`
// against the wasm bytes read from disk.

import { engine } from "../data/status.mjs";

/** The projection targets the playground offers (selagraph 0.0.19; the engine also serves pdf and svg). */
export const TARGETS = ["json", "yaml", "xml", "csv", "text", "jsonld", "html"];

const encoder = new TextEncoder();
const decoder = new TextDecoder();

// The release wasm is the raw wasm32 build of the C ABI. wasm-bindgen leaves
// a handful of runtime imports in the module (for the JS-exposed helpers of
// its dependencies); the C ABI entry points never call them, but the module
// cannot be instantiated without an import object. These stubs satisfy the
// wasm linker; getRandomValues is wired to the engine's memory in case the
// getrandom backend is ever reached.
function wasmImports(memoryRef) {
  const noop = () => {};
  return {
    __wbindgen_placeholder__: {
      __wbindgen_describe: noop,
      __wbindgen_describe_generic_import: noop,
      __wbindgen_object_drop_ref: noop,
      __wbg___wbindgen_jspi_spawn_poll_b93e9cecfa386611: noop,
      __wbg_new_faf1c9a2329cf89c: () => ({}),
      __wbg_push_21a3ecbc3ed077b5: () => 0,
      __wbg_Error_562e9416b3d784fb: () => new Error("selagraph: engine error"),
      __wbg_getRandomValues_2dd18d196cda08aa: (ptr, len) => {
        if (!memoryRef.memory) return;
        const view = new Uint8Array(memoryRef.memory.buffer, ptr >>> 0, len >>> 0);
        globalThis.crypto.getRandomValues(view);
      },
      __wbg___wbindgen_string_get_79aced79d7fa0b56: noop,
      __wbg___wbindgen_throw_a69a1cfc42edeaa0: () => {
        throw new Error("selagraph: engine error");
      },
    },
    __wbindgen_externref_xform__: {
      __wbindgen_externref_statics_end: () => 0,
      __wbindgen_externref_table_set_null: noop,
      __wbindgen_externref_table_grow: () => 0,
    },
  };
}

/** Read a NUL-terminated UTF-8 string from the engine's linear memory. */
export function readCString(memory, ptr) {
  const view = new Uint8Array(memory.buffer);
  let end = ptr;
  while (end < view.length && view[end] !== 0) end += 1;
  if (end >= view.length) throw new Error("selagraph: unterminated string in wasm memory");
  return decoder.decode(view.subarray(ptr, end));
}

/** Write a NUL-terminated UTF-8 string into the engine's linear memory. */
export function writeCString(exports, text) {
  const bytes = encoder.encode(text);
  const length = bytes.length + 1;
  const ptr = exports.selagraph_alloc(length);
  if (!ptr) throw new Error("selagraph: could not allocate wasm memory");
  const view = new Uint8Array(exports.memory.buffer, ptr, length);
  view.set(bytes);
  view[bytes.length] = 0;
  return { ptr, length };
}

/** Build the engine object over an instantiated wasm module's exports. */
export function createEngine(exports) {
  const {
    memory,
    selagraph_alloc,
    selagraph_free,
    selagraph_string_free,
    selagraph_version,
  } = exports;

  // Call a C ABI verb: marshal each non-null source string, invoke, free the
  // inputs, read and free the returned JSON string, parse it.
  function invoke(handler, sources) {
    const written = sources.map((source) =>
      source == null ? null : writeCString({ memory, selagraph_alloc }, source)
    );
    let outPtr = 0;
    try {
      outPtr = handler(...written.map((item) => (item ? item.ptr : 0)));
    } finally {
      for (const item of written) {
        if (item) selagraph_free(item.ptr, item.length);
      }
    }
    if (!outPtr) throw new Error("selagraph: the engine refused the input");
    let json;
    try {
      json = readCString(memory, outPtr);
    } finally {
      selagraph_string_free(outPtr);
    }
    return JSON.parse(json);
  }

  return {
    /** The engine version, from selagraph_version (never freed: static). */
    version() {
      return readCString(memory, selagraph_version());
    },

    parse(source) {
      return invoke(exports.selagraph_parse, [source]);
    },

    parseJson(source) {
      return invoke(exports.selagraph_parse_json, [source]);
    },

    check(source) {
      return invoke(exports.selagraph_check, [source]);
    },

    evaluate(source, options) {
      return invoke(exports.selagraph_evaluate, [
        source,
        options == null ? null : JSON.stringify(options),
      ]);
    },

    project(source, target) {
      return invoke(exports.selagraph_project, [source, target]);
    },

    fmt(source) {
      return invoke(exports.selagraph_fmt, [source]);
    },

    testFiles(files) {
      return invoke(exports.selagraph_test_files, [
        typeof files === "string" ? files : JSON.stringify(files),
      ]);
    },

    types(source) {
      return invoke(exports.selagraph_types, [source == null ? null : source]);
    },

    describe(typeValue, source) {
      return invoke(exports.selagraph_describe, [
        typeValue,
        source == null ? null : source,
      ]);
    },
  };
}

async function compileWasm(source) {
  if (typeof WebAssembly.Module === "function" && source instanceof WebAssembly.Module) {
    return source;
  }
  if (
    typeof source === "string" ||
    (typeof URL === "function" && source instanceof URL) ||
    (typeof Request === "function" && source instanceof Request)
  ) {
    const response = await fetch(source);
    if (!response.ok) throw new Error(`could not fetch the engine wasm (${response.status})`);
    return WebAssembly.compile(await response.arrayBuffer());
  }
  if (typeof Response === "function" && source instanceof Response) {
    return WebAssembly.compile(await source.arrayBuffer());
  }
  if (source instanceof ArrayBuffer || ArrayBuffer.isView(source)) {
    return WebAssembly.compile(source);
  }
  throw new TypeError("selagraph: unsupported wasm source");
}

/**
 * Instantiate the Selagraph engine wasm and return its C ABI verbs.
 *
 * `source` is `/wasm/selagraph.wasm` (a URL string) by default; tests pass
 * the wasm bytes directly. The module is compiled and instantiated once.
 */
export async function loadEngine(source = engine.wasmPath) {
  const module = await compileWasm(source);
  const memoryRef = { memory: null };
  const instance = await WebAssembly.instantiate(module, wasmImports(memoryRef));
  memoryRef.memory = instance.exports.memory;
  return createEngine(instance.exports);
}

<script setup>
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, watch } from "vue";
import { TARGETS, loadEngine } from "../lib/selagraph-wasm.mjs";
import { engine as engineData } from "../data/status.mjs";
import { SAMPLES } from "../data/samples.mjs";
import {
  DEFAULT_DOCUMENT,
  permalinkFor,
  resolveDocParam,
} from "../lib/playground-state.mjs";

const sampleModules = import.meta.glob("../data/samples/*.sel", {
  query: "?raw",
  import: "default",
  eager: true,
});

const SAMPLE_CODE_BY_FILE = Object.fromEntries(
  Object.entries(sampleModules).map(([path, code]) => [path.split("/").pop(), code])
);

const PRESETS = Object.fromEntries(
  SAMPLES.map((sample) => [sample.slug, SAMPLE_CODE_BY_FILE[sample.file]]).filter(
    ([, code]) => typeof code === "string"
  )
);

const PRESET_OPTIONS = SAMPLES.filter((sample) => PRESETS[sample.slug]).map((sample) => ({
  slug: sample.slug,
  title: sample.title,
  category: sample.category,
}));

const source = ref(DEFAULT_DOCUMENT);
const selectedPreset = ref("default");
const target = ref("json");
const htmlView = ref("source");
const wasm = shallowRef(null);
const engineVersion = ref("");
const loading = ref(true);
const loadError = ref("");
const running = ref(false);
const formatting = ref(false);
const formatMessage = ref("");
const shareMessage = ref("");
const runError = ref("");
const diagnostics = ref(null);
const graph = ref(null);
const projection = ref("");
const projectionDiagnostics = ref([]);
const typesList = ref([]);
const describedType = ref("");
const describeResult = ref(null);
const describeDiagnostics = ref([]);
let timer = null;

function message(error) {
  return error instanceof Error ? error.message : String(error);
}

function runProjection() {
  if (!wasm.value) return;
  try {
    const result = wasm.value.project(source.value, target.value);
    if (result.ok) {
      projection.value = result.output;
      projectionDiagnostics.value = [];
    } else {
      projection.value = "";
      projectionDiagnostics.value = result.diagnostics ?? [];
    }
  } catch (error) {
    projection.value = "";
    projectionDiagnostics.value = [{ code: "SG-Client-001", message: message(error) }];
  }
}

function runDescribe() {
  if (!wasm.value || !describedType.value) {
    describeResult.value = null;
    describeDiagnostics.value = [];
    return;
  }
  try {
    const result = wasm.value.describe(describedType.value, source.value);
    if (result.ok) {
      describeResult.value = result.description;
      describeDiagnostics.value = [];
    } else {
      describeResult.value = null;
      describeDiagnostics.value = result.diagnostics ?? [];
    }
  } catch (error) {
    describeResult.value = null;
    describeDiagnostics.value = [{ code: "SG-Client-001", message: message(error) }];
  }
}

function refreshTypes() {
  if (!wasm.value) return;
  try {
    const listed = wasm.value.types(source.value);
    if (listed.ok) {
      typesList.value = listed.types ?? [];
      if (!typesList.value.includes(describedType.value)) {
        describedType.value = typesList.value[0] ?? "";
      }
    }
  } catch {
    typesList.value = [];
  }
}

function run() {
  if (!wasm.value) return;
  running.value = true;
  runError.value = "";
  try {
    const checked = wasm.value.check(source.value);
    diagnostics.value = checked.diagnostics ?? [];
    const evaluated = wasm.value.evaluate(source.value);
    if (evaluated.ok) {
      graph.value = evaluated.graph;
    } else {
      graph.value = null;
      if (diagnostics.value.length === 0 && evaluated.diagnostics) {
        diagnostics.value = evaluated.diagnostics;
      }
    }
    refreshTypes();
    runProjection();
    runDescribe();
  } catch (error) {
    runError.value = message(error);
  } finally {
    running.value = false;
  }
}

function formatDocument() {
  if (!wasm.value || formatting.value) return;
  const before = source.value;
  formatting.value = true;
  formatMessage.value = "";
  try {
    const result = wasm.value.fmt(before);
    if (result.ok) {
      const formatted = typeof result.text === "string" ? result.text : before;
      source.value = formatted;
      formatMessage.value = formatted === before ? "Already in canonical form." : "Formatted.";
    } else {
      const diagnosticsList = result.diagnostics ?? [];
      diagnostics.value = diagnosticsList;
      graph.value = null;
      projection.value = "";
      projectionDiagnostics.value = [];
      describeResult.value = null;
      describeDiagnostics.value = [];
      const first = diagnosticsList[0];
      formatMessage.value = first
        ? `Could not format: ${first.code} ${first.message}`
        : "Could not format the document.";
    }
  } catch (error) {
    formatMessage.value = `Could not format: ${message(error)}`;
  } finally {
    formatting.value = false;
  }
}

function scheduleRun() {
  if (!wasm.value) return;
  clearTimeout(timer);
  timer = setTimeout(run, 300);
}

function onEditorKeydown(event) {
  if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
    event.preventDefault();
    clearTimeout(timer);
    run();
  }
}

function announceShare(text) {
  shareMessage.value = text;
  window.setTimeout(() => {
    if (shareMessage.value === text) shareMessage.value = "";
  }, 2400);
}

async function copyText(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to the textarea copy.
    }
  }
  const area = document.createElement("textarea");
  area.value = text;
  area.setAttribute("readonly", "");
  area.style.position = "fixed";
  area.style.opacity = "0";
  document.body.appendChild(area);
  area.select();
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch {
    ok = false;
  }
  document.body.removeChild(area);
  return ok;
}

function loadPreset() {
  const slug = selectedPreset.value;
  if (slug === "default") {
    source.value = DEFAULT_DOCUMENT;
  } else if (PRESETS[slug]) {
    source.value = PRESETS[slug];
  } else if (slug === "custom") {
    return;
  } else {
    selectedPreset.value = "default";
    source.value = DEFAULT_DOCUMENT;
  }
  updateLocationForPreset();
  clearTimeout(timer);
  run();
}

function updateLocationForPreset() {
  if (typeof window === "undefined") return;
  const url = new URL(window.location.href);
  if (selectedPreset.value === "default" || selectedPreset.value === "custom") {
    url.search = "";
  } else {
    url.search = `?doc=${encodeURIComponent(selectedPreset.value)}`;
  }
  window.history.replaceState(null, "", url);
}

function applyDocFromLocation() {
  if (typeof window === "undefined") return;
  const params = new URLSearchParams(window.location.search);
  const value = params.get("doc");
  if (!value) return;
  const resolved = resolveDocParam(value, PRESETS, DEFAULT_DOCUMENT);
  source.value = resolved.source;
  selectedPreset.value = resolved.slug;
  if (!resolved.found) {
    announceShare("Unknown example preset — showing the default document.");
  }
}

async function copySource() {
  const ok = await copyText(source.value);
  announceShare(ok ? "Copied the document source." : "Could not copy the document source.");
}

function downloadSource() {
  const filename =
    selectedPreset.value !== "default" && selectedPreset.value !== "custom"
      ? `${selectedPreset.value}.sel`
      : "document.sel";
  const blob = new Blob([source.value], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
  announceShare(`Downloaded ${filename}.`);
}

async function copyPermalink() {
  const href = permalinkFor(window.location.href, source.value, PRESETS, selectedPreset.value);
  window.history.replaceState(null, "", href);
  const ok = await copyText(href);
  announceShare(ok ? "Copied the permalink." : "Permalink is now in the address bar.");
}

onMounted(async () => {
  try {
    const loaded = await loadEngine(engineData.wasmPath);
    wasm.value = loaded;
    engineVersion.value = loaded.version();
    applyDocFromLocation();
    run();
  } catch (error) {
    loadError.value = message(error);
  } finally {
    loading.value = false;
  }
});

watch(source, scheduleRun);
watch(target, () => {
  htmlView.value = "source";
  runProjection();
});
watch(describedType, runDescribe);

onBeforeUnmount(() => clearTimeout(timer));

const shortSha = computed(() => `${engineData.wasmSha256.slice(0, 12)}…`);
const htmlPreview = computed(() => target.value === "html" && htmlView.value === "preview");
const diagnosticsAnnouncement = computed(() => {
  if (loadError.value) return `Could not load the engine: ${loadError.value}`;
  if (runError.value) return `Evaluation error: ${runError.value}`;
  if (!diagnostics.value) return "No diagnostics yet. Run the document to check it.";
  if (diagnostics.value.length === 0) return "No diagnostics — the document is well formed.";
  const count = diagnostics.value.length;
  return `${count} diagnostic${count === 1 ? "" : "s"}: ${diagnostics.value
    .map((item) => `${item.code} ${item.message}`)
    .join("; ")}`;
});
</script>

<template>
  <div class="not-prose my-6 grid gap-4">
    <div
      class="flex flex-wrap items-baseline justify-between gap-3 rounded-lg border border-line bg-panel px-4 py-3"
    >
      <p class="font-mono text-[12px] uppercase tracking-widest text-dim">
        <span class="text-sigil">selagraph</span>
        <span v-if="engineVersion"> {{ engineVersion }}</span>
        <span v-else-if="loading"> loading…</span>
      </p>
      <p class="font-mono text-[11px] text-faint">
        wasm sha256 <span :title="engineData.wasmSha256">{{ shortSha }}</span>
        <span class="mx-2">·</span> runs locally in your browser
      </p>
    </div>

    <div
      class="flex flex-wrap items-center gap-3 rounded-lg border border-line bg-panel px-4 py-3"
    >
      <label
        for="playground-preset"
        class="font-mono text-[11px] uppercase tracking-widest text-dim"
      >
        Example preset
      </label>
      <select
        id="playground-preset"
        v-model="selectedPreset"
        class="rounded border border-line bg-ground px-2 py-1 font-mono text-[12px] text-ink"
        @change="loadPreset"
      >
        <option value="default">Default notebook</option>
        <option v-for="preset in PRESET_OPTIONS" :key="preset.slug" :value="preset.slug">
          {{ preset.title }}
        </option>
        <option v-if="selectedPreset === 'custom'" value="custom">Custom document</option>
      </select>
      <button
        type="button"
        class="rounded border border-line px-3 py-1.5 font-mono text-[12px] text-ink transition-colors hover:border-line-strong"
        @click="copySource"
      >
        Copy
      </button>
      <button
        type="button"
        class="rounded border border-line px-3 py-1.5 font-mono text-[12px] text-ink transition-colors hover:border-line-strong"
        @click="downloadSource"
      >
        Download .sel
      </button>
      <button
        type="button"
        class="rounded border border-line px-3 py-1.5 font-mono text-[12px] text-ink transition-colors hover:border-line-strong"
        title="Copy a permalink that encodes the current document in the URL"
        @click="copyPermalink"
      >
        Copy permalink
      </button>
      <a
        href="/examples/"
        class="font-mono text-[12px] text-struct hover:underline"
      >
        Examples gallery
      </a>
      <span
        class="basis-full font-mono text-[11px] text-faint sm:basis-auto"
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >{{ shareMessage }}</span>
    </div>

    <p
      v-if="loadError"
      role="alert"
      class="rounded-lg border border-ref bg-panel px-4 py-3 text-[13.5px] text-ink"
    >
      Could not load the engine wasm: {{ loadError }}
    </p>

    <div class="grid gap-4 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
      <section class="overflow-hidden rounded-lg border border-line bg-panel" aria-labelledby="playground-editor-label">
        <header class="flex flex-wrap items-center justify-between gap-3 border-b border-line px-3 py-2">
          <label
            id="playground-editor-label"
            for="playground-editor"
            class="font-mono text-[11px] uppercase tracking-widest text-dim"
          >
            Document
          </label>
          <div class="flex flex-wrap items-center justify-end gap-3">
            <span id="playground-editor-hint" class="font-mono text-[11px] text-faint">Ctrl/⌘ + Enter runs</span>
            <button
              type="button"
              class="rounded border border-line px-3 py-1.5 font-mono text-[12px] text-ink transition-colors hover:border-line-strong disabled:opacity-50"
              title="Rewrite the document in the engine's canonical form (selagraph fmt)"
              :disabled="!wasm || formatting || running"
              @click="formatDocument"
            >
              Format
            </button>
            <button
              type="button"
              class="rounded bg-sigil px-3 py-1.5 font-mono text-[12px] font-bold text-ground transition-opacity hover:opacity-90 disabled:opacity-50"
              :disabled="!wasm || running || formatting"
              @click="run"
            >
              Run
            </button>
            <span
              v-show="formatMessage"
              class="basis-full text-right font-mono text-[11px] text-faint sm:basis-auto"
              role="status"
              aria-live="polite"
              aria-atomic="true"
            >{{ formatMessage }}</span>
          </div>
        </header>
        <textarea
          id="playground-editor"
          v-model="source"
          aria-labelledby="playground-editor-label"
          aria-describedby="playground-editor-hint"
          class="block min-h-[26rem] w-full resize-y bg-ground px-3 py-3 font-mono text-[13px] leading-relaxed text-ink outline-none"
          spellcheck="false"
          autocapitalize="off"
          autocomplete="off"
          @keydown="onEditorKeydown"
        ></textarea>
      </section>

      <div class="grid gap-4">
        <section class="overflow-hidden rounded-lg border border-line bg-panel" aria-labelledby="playground-diagnostics-heading">
          <header class="flex items-baseline justify-between border-b border-line px-3 py-2">
            <h2 id="playground-diagnostics-heading" class="font-mono text-[11px] uppercase tracking-widest text-dim">
              Diagnostics
            </h2>
            <span class="font-mono text-[11px] text-faint">{{ diagnostics ? diagnostics.length : "—" }}</span>
          </header>
          <div class="px-3 py-3">
            <p
              class="text-[13px] text-dim"
              role="status"
              aria-live="polite"
              aria-atomic="true"
            >{{ diagnosticsAnnouncement }}</p>
            <ul v-if="diagnostics && diagnostics.length" class="mt-2 space-y-2" aria-label="Diagnostics list">
              <li
                v-for="(item, index) in diagnostics"
                :key="index"
                class="rounded border border-line bg-ground px-3 py-2"
              >
                <p class="font-mono text-[12px] font-bold text-ref">
                  {{ item.code }}<span v-if="item.path" class="ml-2 font-normal text-faint">{{ item.path }}</span>
                </p>
                <p class="mt-1 text-[13px] leading-snug text-dim">{{ item.message }}</p>
              </li>
            </ul>
          </div>
        </section>

        <section class="overflow-hidden rounded-lg border border-line bg-panel" aria-labelledby="playground-projection-heading">
          <header class="flex flex-wrap items-center justify-between gap-2 border-b border-line px-3 py-2">
            <h2 id="playground-projection-heading" class="font-mono text-[11px] uppercase tracking-widest text-dim">
              Projection
            </h2>
            <div class="flex items-center gap-2">
              <template v-if="target === 'html'">
                <button
                  type="button"
                  class="rounded border px-2 py-1 font-mono text-[11px]"
                  :class="htmlView === 'source' ? 'border-line-strong text-ink' : 'border-line text-faint'"
                  :aria-pressed="htmlView === 'source'"
                  @click="htmlView = 'source'"
                >
                  Source
                </button>
                <button
                  type="button"
                  class="rounded border px-2 py-1 font-mono text-[11px]"
                  :class="htmlView === 'preview' ? 'border-line-strong text-ink' : 'border-line text-faint'"
                  :aria-pressed="htmlView === 'preview'"
                  @click="htmlView = 'preview'"
                >
                  Preview
                </button>
              </template>
              <select
                v-model="target"
                class="rounded border border-line bg-ground px-2 py-1 font-mono text-[12px] text-ink"
                aria-label="Projection target"
              >
                <option v-for="option in TARGETS" :key="option" :value="option">{{ option }}</option>
              </select>
            </div>
          </header>
          <div class="px-3 py-3">
            <p v-if="projectionDiagnostics.length" class="text-[13px] text-dim">
              <span class="font-mono text-ref">{{ projectionDiagnostics[0].code }}</span>
              {{ projectionDiagnostics[0].message }}
            </p>
            <iframe
              v-else-if="htmlPreview"
              title="HTML projection preview"
              sandbox=""
              :srcdoc="projection"
              class="h-80 w-full rounded border border-line bg-white"
            ></iframe>
            <pre
              v-else-if="projection"
              class="max-h-80 overflow-auto whitespace-pre-wrap break-words font-mono text-[12px] leading-relaxed text-ink"
            >{{ projection }}</pre>
            <p v-else class="text-[13px] text-faint">
              Run the document to see its projection.
            </p>
          </div>
        </section>
      </div>
    </div>

    <div class="grid gap-4 lg:grid-cols-2">
      <section class="overflow-hidden rounded-lg border border-line bg-panel" aria-labelledby="playground-graph-heading">
        <header class="flex items-baseline justify-between border-b border-line px-3 py-2">
          <h2 id="playground-graph-heading" class="font-mono text-[11px] uppercase tracking-widest text-dim">Graph</h2>
          <span class="font-mono text-[11px] text-faint">evaluate → model graph</span>
        </header>
        <div class="px-3 py-3">
          <p v-if="runError" class="text-[13px] text-ref">{{ runError }}</p>
          <pre
            v-else-if="graph"
            class="max-h-96 overflow-auto whitespace-pre-wrap break-words font-mono text-[12px] leading-relaxed text-ink"
          >{{ JSON.stringify(graph, null, 2) }}</pre>
          <p v-else class="text-[13px] text-faint">
            The evaluated graph appears here when the document runs.
          </p>
        </div>
      </section>

      <section class="overflow-hidden rounded-lg border border-line bg-panel" aria-labelledby="playground-describe-heading">
        <header class="flex flex-wrap items-center justify-between gap-2 border-b border-line px-3 py-2">
          <h2 id="playground-describe-heading" class="font-mono text-[11px] uppercase tracking-widest text-dim">
            Model description
          </h2>
          <select
            v-model="describedType"
            class="max-w-[16rem] rounded border border-line bg-ground px-2 py-1 font-mono text-[12px] text-ink"
            aria-label="Type to describe"
          >
            <option v-if="typesList.length === 0" value="">no types</option>
            <option v-for="type in typesList" :key="type" :value="type">{{ type }}</option>
          </select>
        </header>
        <div class="px-3 py-3">
          <p v-if="describeDiagnostics.length" class="text-[13px] text-dim">
            <span class="font-mono text-ref">{{ describeDiagnostics[0].code }}</span>
            {{ describeDiagnostics[0].message }}
          </p>
          <pre
            v-else-if="describeResult"
            class="max-h-96 overflow-auto whitespace-pre-wrap break-words font-mono text-[12px] leading-relaxed text-ink"
          >{{ JSON.stringify(describeResult, null, 2) }}</pre>
          <p v-else class="text-[13px] text-faint">
            The resolved description (model.describe) appears here.
          </p>
        </div>
      </section>
    </div>
  </div>
</template>

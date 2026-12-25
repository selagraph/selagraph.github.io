<script setup>
import { computed, ref } from "vue";
import { renderListing } from "../lib/selagraph-highlight.mjs";

const props = defineProps({
  /**
   * slices: [{ id, title, note, lines, code, mark }]
   * `lines` is the rice.sel provenance range; `code` is the verbatim text;
   * `mark` lists excerpt-relative line numbers (1-based) the note points at.
   */
  slices: { type: Array, required: true },
});

const activeId = ref(null);

// The listing is rendered to an HTML string by the shared renderer, not by
// this template: inside `white-space: pre` a template's own indentation is
// rendered literally, which would reindent the corpus.
const parsed = computed(() =>
  props.slices.map((slice) => {
    const [from, to] = slice.lines.split("–").map(Number);
    return {
      ...slice,
      from,
      to: to ?? from,
      html: renderListing(slice.code, { startLine: from, mark: slice.mark ?? [] }),
    };
  })
);

/** Between two slices, name the lines that were left out, when any were. */
function elision(index) {
  if (index === 0) return null;
  const previous = parsed.value[index - 1];
  const current = parsed.value[index];
  const gap = current.from - previous.to - 1;
  if (gap <= 0) return null;
  const from = previous.to + 1;
  const to = current.from - 1;
  return gap === 1 ? `rice.sel ${from} omitted` : `rice.sel ${from}–${to} omitted`;
}

function toggle(id) {
  activeId.value = activeId.value === id ? null : id;
}

function isActive(id) {
  return activeId.value === null || activeId.value === id;
}
</script>

<template>
  <div class="annotated-excerpt grid gap-6 lg:grid-cols-[minmax(0,1fr)_19rem]">
    <div class="overflow-hidden rounded-lg border border-line bg-panel">
      <div
        class="flex items-baseline justify-between gap-4 border-b border-line px-3 py-2 font-mono text-[11px] uppercase tracking-widest text-dim"
      >
        <span>rice.sel — one document, four mechanisms</span>
        <span class="text-faint">verbatim</span>
      </div>

      <div class="py-2 font-mono text-[13px] leading-[1.65]">
        <template v-for="(slice, index) in parsed" :key="slice.id">
          <p v-if="elision(index)" class="px-3 py-1 text-[11px] tracking-widest text-faint">
            {{ elision(index) }}
          </p>
          <div
            :class="['slice', isActive(slice.id) ? '' : 'is-inactive']"
            :data-slice="slice.id"
            v-html="slice.html"
          ></div>
        </template>
      </div>
    </div>

    <div>
      <p class="font-mono text-[11px] uppercase tracking-widest text-faint">Annotations</p>
      <ul class="mt-3 space-y-2">
        <li v-for="slice in parsed" :key="slice.id">
          <button
            type="button"
            :aria-pressed="activeId === slice.id ? 'true' : 'false'"
            :class="[
              'w-full rounded border px-3 py-2 text-left transition-colors',
              activeId === slice.id ? 'border-sigil bg-raised' : 'border-line hover:border-line-strong',
            ]"
            @click="toggle(slice.id)"
          >
            <span class="flex items-baseline justify-between gap-2">
              <span class="font-mono text-[12.5px] font-bold text-ink">{{ slice.title }}</span>
              <span class="font-mono text-[10px] text-sigil">{{ slice.lines }}</span>
            </span>
            <span class="mt-1 block text-[13px] leading-snug text-dim">{{ slice.note }}</span>
          </button>
        </li>
      </ul>
      <p class="mt-3 text-[12px] leading-snug text-faint">
        Select an annotation to mark its lines in the listing; select it again to
        clear. The listing reads in full without selection.
      </p>
    </div>
  </div>
</template>

<style scoped>
.slice {
  border-left: 2px solid transparent;
  transition: border-color 160ms ease, background-color 160ms ease;
}

.slice.is-inactive {
  border-left-color: var(--color-line);
}

.slice:not(.is-inactive) {
  border-left-color: var(--color-sigil);
  background: color-mix(in oklab, var(--color-sigil) 5%, transparent);
}

@media (prefers-reduced-motion: reduce) {
  .slice {
    transition: none;
  }
}
</style>

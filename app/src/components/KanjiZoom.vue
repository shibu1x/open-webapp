<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { isKanji, splitChars } from '@/composables/kanjiZoom'

const SAMPLE = '漢字拡大表示'

const input = ref(SAMPLE)
const size = ref(8) // rem, grid cell font size
const kanjiOnly = ref(false)

const chars = computed(() => {
  const all = splitChars(input.value)
  return kanjiOnly.value ? all.filter(isKanji) : all
})

// Fullscreen focus on a single character (null = closed).
const focusIndex = ref<number | null>(null)
const focusedChar = computed(() =>
  focusIndex.value === null ? '' : chars.value[focusIndex.value] ?? '',
)

function open(i: number) {
  focusIndex.value = i
}

function close() {
  focusIndex.value = null
}

function step(delta: number) {
  if (focusIndex.value === null) return
  const n = chars.value.length
  if (n === 0) return
  focusIndex.value = (focusIndex.value + delta + n) % n
}

function onKey(e: KeyboardEvent) {
  if (focusIndex.value === null) return
  if (e.key === 'Escape') close()
  else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') step(1)
  else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') step(-1)
}

watch(focusIndex, (v) => {
  if (v !== null) window.addEventListener('keydown', onKey)
  else window.removeEventListener('keydown', onKey)
})

// Keep the focus index in range when the character list shrinks.
watch(chars, (list) => {
  if (focusIndex.value !== null && focusIndex.value >= list.length) {
    focusIndex.value = list.length ? list.length - 1 : null
  }
})

onBeforeUnmount(() => window.removeEventListener('keydown', onKey))

function loadSample() {
  input.value = SAMPLE
}

function clearInput() {
  input.value = ''
}
</script>

<template>
  <section class="kanji">
    <div class="pane">
      <div class="pane-head">
        <label for="kanji-input">Text</label>
        <div class="pane-actions">
          <button type="button" @click="loadSample">Sample</button>
          <button type="button" :disabled="!input" @click="clearInput">Clear</button>
        </div>
      </div>
      <textarea
        id="kanji-input"
        v-model="input"
        spellcheck="false"
        placeholder="Paste kanji (or any text) to enlarge"
      />
    </div>

    <div class="options">
      <label class="range">
        Size
        <input v-model.number="size" type="range" min="3" max="24" step="0.5" />
        <span class="meta">{{ size }}rem</span>
      </label>
      <label class="check">
        <input v-model="kanjiOnly" type="checkbox" />
        Kanji only
      </label>
      <span class="meta">{{ chars.length }} chars</span>
    </div>

    <div v-if="chars.length" class="grid" :style="{ '--cell': size + 'rem' }">
      <button
        v-for="(ch, i) in chars"
        :key="`${i}-${ch}`"
        type="button"
        class="cell"
        :style="{ fontSize: size + 'rem' }"
        title="Click to view fullscreen"
        @click="open(i)"
      >
        {{ ch }}
      </button>
    </div>
    <p v-else class="empty">No characters to show.</p>

    <div v-if="focusIndex !== null" class="overlay" @click="close">
      <button class="nav" type="button" aria-label="Previous" @click.stop="step(-1)">
        &lsaquo;
      </button>
      <div class="stage" @click.stop>{{ focusedChar }}</div>
      <button class="nav" type="button" aria-label="Next" @click.stop="step(1)">
        &rsaquo;
      </button>
      <button class="close" type="button" aria-label="Close" @click.stop="close">&times;</button>
    </div>
  </section>
</template>

<style scoped>
.kanji {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.pane {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.pane-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}

.pane-head label {
  font-weight: 600;
}

.pane-actions {
  display: flex;
  gap: 0.4rem;
}

textarea {
  width: 100%;
  min-height: 96px;
  padding: 0.75rem;
  border: 1px solid var(--border);
  border-radius: 8px;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 1rem;
  line-height: 1.6;
  resize: vertical;
  background: var(--surface);
  color: inherit;
}

textarea:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 1px;
}

.options {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem 1.25rem;
  padding: 0.75rem;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: var(--surface);
  font-size: 0.88rem;
}

.range,
.check {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
}

.meta {
  opacity: 0.6;
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(calc(var(--cell) + 1rem), 1fr));
  gap: 0.5rem;
}

.cell {
  display: flex;
  align-items: center;
  justify-content: center;
  aspect-ratio: 1;
  padding: 0.25rem;
  line-height: 1;
  border: 1px solid var(--border);
  border-radius: 10px;
  background: var(--surface);
  color: inherit;
  cursor: pointer;
  overflow: hidden;
}

.cell:hover {
  border-color: var(--accent);
}

.cell:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 1px;
}

.empty {
  opacity: 0.6;
  text-align: center;
  padding: 2rem 0;
}

.overlay {
  position: fixed;
  inset: 0;
  z-index: 50;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  padding: 1rem;
  background: color-mix(in srgb, var(--bg) 88%, transparent);
  backdrop-filter: blur(2px);
}

.stage {
  font-size: min(72vw, 72vh);
  line-height: 1;
  user-select: text;
}

.nav,
.close {
  position: absolute;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: var(--surface);
  color: inherit;
  cursor: pointer;
  line-height: 1;
}

.nav {
  top: 50%;
  transform: translateY(-50%);
  padding: 0.5rem 0.9rem;
  font-size: 2rem;
}

.nav:first-of-type {
  left: 1rem;
}

.nav:nth-of-type(2) {
  right: 1rem;
}

.close {
  top: 1rem;
  right: 1rem;
  padding: 0.25rem 0.7rem;
  font-size: 1.5rem;
}

.nav:hover,
.close:hover {
  border-color: var(--accent);
}
</style>

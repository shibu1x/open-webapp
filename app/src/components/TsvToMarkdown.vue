<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import {
  defaultOptions,
  tsvToMarkdown,
  type Alignment,
  type ConvertOptions,
} from '@/composables/tsvToMarkdown'

const SAMPLE = [
  'Name\tRole\tAge',
  'Alice\tEngineer\t30',
  'Bob\tDesigner\t25',
  'Charlie\tProduct Manager\t41',
].join('\n')

const input = ref('')
const options = reactive<ConvertOptions>({ ...defaultOptions })

const alignments: { value: Alignment; label: string }[] = [
  { value: 'none', label: 'None' },
  { value: 'left', label: 'Left' },
  { value: 'center', label: 'Center' },
  { value: 'right', label: 'Right' },
]

const output = computed(() => tsvToMarkdown(input.value, options))
const rowCount = computed(() => output.value.split('\n').filter(Boolean).length)

const copied = ref(false)
let copiedTimer: ReturnType<typeof setTimeout> | undefined

watch(output, () => {
  copied.value = false
})

async function copyOutput() {
  if (!output.value) return
  try {
    await navigator.clipboard.writeText(output.value)
    copied.value = true
    clearTimeout(copiedTimer)
    copiedTimer = setTimeout(() => (copied.value = false), 1500)
  } catch {
    copied.value = false
  }
}

function loadSample() {
  input.value = SAMPLE
}

function clearInput() {
  input.value = ''
}
</script>

<template>
  <section class="converter">
    <div class="pane">
      <div class="pane-head">
        <label for="tsv-input">TSV input</label>
        <div class="pane-actions">
          <button type="button" @click="loadSample">Sample</button>
          <button type="button" :disabled="!input" @click="clearInput">Clear</button>
        </div>
      </div>
      <textarea
        id="tsv-input"
        v-model="input"
        spellcheck="false"
        placeholder="Paste tab-separated text (a copy from Excel / Sheets works as-is)"
      />
    </div>

    <div class="options">
      <label class="check">
        <input v-model="options.hasHeader" type="checkbox" />
        First row is the header
      </label>
      <label class="check">
        <input v-model="options.trim" type="checkbox" />
        Trim cell whitespace
      </label>
      <label class="check">
        <input v-model="options.pretty" type="checkbox" />
        Pad columns to equal width
      </label>
      <span class="align-group">
        Align:
        <label v-for="a in alignments" :key="a.value" class="radio">
          <input v-model="options.align" type="radio" :value="a.value" />
          {{ a.label }}
        </label>
      </span>
    </div>

    <div class="pane">
      <div class="pane-head">
        <label for="md-output">Markdown output<span v-if="output" class="meta">({{ rowCount }} rows)</span></label>
        <div class="pane-actions">
          <button type="button" :disabled="!output" @click="copyOutput">
            {{ copied ? 'Copied' : 'Copy' }}
          </button>
        </div>
      </div>
      <textarea id="md-output" :value="output" readonly spellcheck="false" placeholder="The converted table appears here" />
    </div>
  </section>
</template>

<style scoped>
.converter {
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

.meta {
  font-weight: 400;
  opacity: 0.6;
  margin-left: 0.35rem;
}

.pane-actions {
  display: flex;
  gap: 0.4rem;
}

textarea {
  width: 100%;
  min-height: 200px;
  padding: 0.75rem;
  border: 1px solid var(--border);
  border-radius: 8px;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 0.9rem;
  line-height: 1.5;
  resize: vertical;
  background: var(--surface);
  color: inherit;
  white-space: pre;
  overflow-wrap: normal;
}

textarea:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 1px;
}

.options {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem 1rem;
  padding: 0.75rem;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: var(--surface);
  font-size: 0.88rem;
}

.check,
.radio {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  cursor: pointer;
}

.align-group {
  display: inline-flex;
  align-items: center;
  gap: 0.75rem;
}

button {
  padding: 0.35rem 0.8rem;
  border: 1px solid var(--border);
  border-radius: 6px;
  background: var(--surface);
  color: inherit;
  font-size: 0.85rem;
  cursor: pointer;
}

button:hover:not(:disabled) {
  border-color: var(--accent);
}

button:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}
</style>

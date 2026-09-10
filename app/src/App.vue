<script setup lang="ts">
import { computed, ref } from 'vue'
import TsvToMarkdown from '@/components/TsvToMarkdown.vue'
import KanjiZoom from '@/components/KanjiZoom.vue'
import DateCalc from '@/components/DateCalc.vue'

type View = 'tsv' | 'kanji' | 'date'

const tabs: { id: View; title: string; subtitle: string }[] = [
  {
    id: 'tsv',
    title: 'TSV → Markdown Table',
    subtitle: 'Convert tab-separated text into Markdown table syntax.',
  },
  {
    id: 'kanji',
    title: 'Kanji Zoom',
    subtitle: 'Enlarge kanji character by character for a closer look.',
  },
  {
    id: 'date',
    title: 'Date Calc',
    subtitle: 'Days between two dates, or a date shifted by a number of days.',
  },
]

const view = ref<View>('tsv')
const current = computed(() => tabs.find((t) => t.id === view.value)!)
</script>

<template>
  <div class="app">
    <nav class="tabs">
      <button
        v-for="t in tabs"
        :key="t.id"
        type="button"
        class="tab"
        :class="{ active: t.id === view }"
        @click="view = t.id"
      >
        {{ t.title }}
      </button>
    </nav>

    <header>
      <h1>{{ current.title }}</h1>
      <p>{{ current.subtitle }}</p>
    </header>

    <main>
      <TsvToMarkdown v-if="view === 'tsv'" />
      <KanjiZoom v-else-if="view === 'kanji'" />
      <DateCalc v-else-if="view === 'date'" />
    </main>

    <footer>
      <small>Vite + Vue 3 + TypeScript</small>
    </footer>
  </div>
</template>

<style scoped>
.app {
  max-width: 860px;
  margin: 0 auto;
  padding: 2rem 1rem 3rem;
}

.tabs {
  display: flex;
  gap: 0.4rem;
  margin-bottom: 1.5rem;
}

.tab {
  padding: 0.4rem 0.9rem;
  border: 1px solid var(--border);
  border-radius: 6px;
  background: var(--surface);
  color: inherit;
  font-size: 0.9rem;
  cursor: pointer;
}

.tab:hover {
  border-color: var(--accent);
}

.tab.active {
  border-color: var(--accent);
  color: var(--accent);
  font-weight: 600;
}

header {
  margin-bottom: 1.5rem;
}

header h1 {
  margin: 0 0 0.25rem;
  font-size: 1.5rem;
}

header p {
  margin: 0;
  opacity: 0.7;
}

footer {
  margin-top: 2rem;
  text-align: center;
  opacity: 0.5;
}
</style>

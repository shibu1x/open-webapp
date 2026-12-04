<script setup lang="ts">
import { computed, ref } from 'vue'
import { addDays, addTime, daysBetween, weekday } from '@/composables/dateCalc'

function today(): string {
  const d = new Date()
  const y = String(d.getFullYear()).padStart(4, '0')
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

// Difference between two dates.
const fromDate = ref(today())
const toDate = ref(today())
const diff = computed(() => daysBetween(fromDate.value, toDate.value))

// A date plus a number of days.
const baseDate = ref(today())
const offset = ref(7)
const result = computed(() => addDays(baseDate.value, offset.value))
const resultWeekday = computed(() => (result.value ? weekday(result.value) : null))

// A time of day plus hours and minutes.
function nowLocal(): string {
  const d = new Date()
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}
const baseTime = ref(nowLocal())
const addHours = ref(0)
const addMinutes = ref(30)
const timeResult = computed(() => addTime(baseTime.value, addHours.value, addMinutes.value))
</script>

<template>
  <section class="date-calc">
    <div class="card">
      <h2>Days between two dates</h2>
      <div class="fields">
        <label>
          From
          <input v-model="fromDate" type="date" />
        </label>
        <label>
          To
          <input v-model="toDate" type="date" />
        </label>
      </div>
      <p v-if="diff !== null" class="result">
        <strong>{{ diff }}</strong> day<template v-if="Math.abs(diff) !== 1">s</template>
        <span class="meta">(To − From)</span>
      </p>
      <p v-else class="result invalid">Enter two valid dates.</p>
    </div>

    <div class="card">
      <h2>Add days to a date</h2>
      <div class="fields">
        <label>
          Date
          <input v-model="baseDate" type="date" />
        </label>
        <label>
          Days
          <input v-model.number="offset" type="number" step="1" />
        </label>
      </div>
      <p v-if="result !== null" class="result">
        <strong>{{ result }}</strong>
        <span class="meta">({{ resultWeekday }})</span>
      </p>
      <p v-else class="result invalid">Enter a valid date and a whole number of days.</p>
    </div>

    <div class="card">
      <h2>Add time to a time</h2>
      <div class="fields">
        <label>
          Time
          <input v-model="baseTime" type="time" />
        </label>
        <label>
          Hours
          <input v-model.number="addHours" type="number" step="1" />
        </label>
        <label>
          Minutes
          <input v-model.number="addMinutes" type="number" step="1" />
        </label>
      </div>
      <p v-if="timeResult !== null" class="result">
        <strong>{{ timeResult }}</strong>
      </p>
      <p v-else class="result invalid">Enter a valid time and whole numbers of hours and minutes.</p>
    </div>
  </section>
</template>

<style scoped>
.date-calc {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.card {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  padding: 1rem;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: var(--surface);
}

.card h2 {
  margin: 0;
  font-size: 1rem;
}

.fields {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem 1rem;
}

.fields label {
  display: inline-flex;
  flex-direction: column;
  gap: 0.3rem;
  font-size: 0.85rem;
  font-weight: 600;
}

.fields input {
  padding: 0.4rem 0.55rem;
  border: 1px solid var(--border);
  border-radius: 6px;
  background: var(--bg);
  color: inherit;
  font-size: 0.95rem;
  font-family: inherit;
}

.fields input:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 1px;
}

.result {
  margin: 0;
  font-size: 1.05rem;
}

.result strong {
  font-size: 1.35rem;
}

.result.invalid {
  font-size: 0.9rem;
  opacity: 0.7;
}

.meta {
  margin-left: 0.4rem;
  font-size: 0.85rem;
  opacity: 0.6;
}
</style>

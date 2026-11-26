<template>
  <div v-if="event" class="dataflow-card">
    <div class="df-head">
      <span class="badge badge-cyan">{{ methodLabel }}</span>
      <span class="df-desc">{{ event.description }}</span>
    </div>

    <!-- Filter / Find Visual Gate -->
    <div v-if="(event.method === 'filter' || event.method === 'find') && event.itemChecks" class="df-grid">
      <div
        v-for="(chk, idx) in event.itemChecks"
        :key="idx"
        class="df-chip ltr-code"
        :class="chk.passed ? 'is-pass' : 'is-fail'"
      >
        <span class="chip-val">{{ chk.item }}</span>
        <span class="chip-state">{{ chk.passed ? '✓ مرّ' : '✕ استُبعد' }}</span>
      </div>
    </div>

    <!-- Map Transformation Flow -->
    <div v-else-if="event.method === 'map' && event.itemChecks" class="df-grid">
      <div v-for="(chk, idx) in event.itemChecks" :key="idx" class="df-transform-chip ltr-code">
        <span class="from-val">{{ chk.item }}</span>
        <span class="arrow">→</span>
        <span class="to-val">{{ chk.transformed }}</span>
      </div>
    </div>

    <!-- Return / Reduce / Push / Pop / Shift / Unshift Before -> After -->
    <div v-else class="df-before-after">
      <div class="df-lane">
        <small>قبل:</small>
        <div class="lane-items ltr-code">
          <span v-if="!event.beforeItems.length" class="empty-tag">[]</span>
          <span v-for="(it, i) in event.beforeItems" :key="'b-' + i" class="lane-pill">{{ it }}</span>
        </div>
      </div>
      <div class="lane-arrow">←</div>
      <div class="df-lane">
        <small>{{ event.method === 'return' ? 'القيمة المُرجعة:' : 'بعد:' }}</small>
        <div class="lane-items ltr-code">
          <span v-if="!event.afterItems.length" class="empty-tag">[]</span>
          <span v-for="(it, i) in event.afterItems" :key="'a-' + i" class="lane-pill is-after">{{ it }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { ArrayVisualEvent } from '@/types'

const props = defineProps<{
  event?: ArrayVisualEvent | null
}>()

const methodLabel = computed(() => {
  const m = props.event?.method
  const map: Record<string, string> = {
    init: 'تهيئة مصفوفة',
    push: 'push() إضافة للنهاية',
    pop: 'pop() إزالة من النهاية',
    shift: 'shift() إزالة من البداية',
    unshift: 'unshift() إضافة للبداية',
    filter: 'filter() بوابة تصفية',
    map: 'map() مصنع تحويل',
    find: 'find() بحث عن أول مطابق',
    forEach: 'forEach() مرور للتنفيذ',
    reduce: 'reduce() تجميع في قيمة',
    return: 'return خروج من الدالة'
  }
  return m ? map[m] || m : ''
})
</script>

<style scoped>
.dataflow-card {
  padding: 12px;
  border-radius: 12px;
  background: rgba(98, 217, 232, 0.06);
  border: 1px solid rgba(98, 217, 232, 0.25);
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.df-head {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.df-desc {
  font-size: 0.84rem;
  color: var(--text-secondary);
}

.df-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.df-chip,
.df-transform-chip {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 10px;
  border-radius: 10px;
  font-size: 0.8rem;
  border: 1px solid var(--border-subtle);
  background: var(--bg-surface);
  transition: transform 220ms ease;
}

.df-chip.is-pass {
  border-color: rgba(61, 220, 151, 0.42);
  background: rgba(61, 220, 151, 0.12);
}

.df-chip.is-fail {
  border-color: rgba(255, 100, 124, 0.34);
  background: rgba(255, 100, 124, 0.08);
  opacity: 0.72;
}

.chip-state {
  font-family: var(--font-sans);
  font-size: 0.74rem;
  font-weight: 700;
}

.is-pass .chip-state { color: var(--success); }
.is-fail .chip-state { color: var(--error); }

.from-val { color: var(--text-secondary); }
.arrow { color: var(--cyan); font-weight: 700; }
.to-val { color: var(--success); font-weight: 700; }

.df-before-after {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.df-lane {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}

.df-lane small {
  color: var(--text-muted);
  font-size: 0.76rem;
}

.lane-items {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}

.lane-pill {
  padding: 4px 8px;
  border-radius: 8px;
  background: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  font-size: 0.78rem;
}

.lane-pill.is-after {
  border-color: rgba(61, 220, 151, 0.45);
  background: rgba(61, 220, 151, 0.12);
  color: var(--success);
}

.lane-arrow {
  color: var(--cyan);
  font-weight: 700;
}

.empty-tag {
  color: var(--text-muted);
  font-size: 0.78rem;
}
</style>

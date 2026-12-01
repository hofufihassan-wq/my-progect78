<template>
  <div class="line-explainer">
    <div class="explainer-layout">
      <!-- Clickable Lines View -->
      <div class="lines-panel ltr-code" aria-label="أسطر الكود التفاعلية">
        <div class="panel-hint">اضغط على أي سطر لشرحه تفصيلياً</div>
        <button
          v-for="(line, idx) in codeLines"
          :key="idx"
          type="button"
          class="code-line-btn"
          :class="{ active: selectedLine === idx + 1 }"
          @click="selectedLine = idx + 1"
        >
          <span class="ln">{{ idx + 1 }}</span>
          <code class="line-src">{{ line || ' ' }}</code>
        </button>
      </div>

      <!-- Detailed Line & Token Breakdown -->
      <div class="breakdown-panel" aria-live="polite">
        <div class="bd-head">
          <span class="badge badge-blue">السطر {{ selectedExplanation.lineNumber }}</span>
          <span v-if="selectedExplanation.responsibilityBadge" class="badge badge-purple">
            {{ selectedExplanation.responsibilityBadge }}
          </span>
          <span v-if="selectedExplanation.scopeContext" class="badge badge-cyan ltr-code">
            {{ selectedExplanation.scopeContext }}
          </span>
          <h4>{{ selectedExplanation.title }}</h4>
          <button
            v-if="selectedExplanation.primaryTermId"
            type="button"
            class="term-link"
            @click="assistant.openQuickTerm(selectedExplanation.primaryTermId)"
          >
            <BookOpen :size="12" />
            ودّني للقاموس
          </button>
        </div>

        <p class="bd-summary">{{ selectedExplanation.summary }}</p>

        <div v-if="selectedExplanation.tokens.length" class="tokens-section">
          <div class="sub-label">تحليل كل جزء في السطر:</div>
          <div class="tokens-grid">
            <div v-for="(tok, tIdx) in selectedExplanation.tokens" :key="tIdx" class="token-card">
              <div class="tok-top">
                <code class="tok-code ltr-code">{{ tok.token }}</code>
                <span class="tok-role">{{ tok.role }}</span>
              </div>
              <p class="tok-meaning">{{ tok.meaning }}</p>
              <button
                v-if="tok.termId"
                type="button"
                class="term-link"
                @click="assistant.openQuickTerm(tok.termId)"
              >
                <BookOpen :size="12" />
                شرح المصطلح في القاموس
              </button>
            </div>
          </div>
        </div>

        <div class="insight-grid">
          <div class="insight-box">
            <strong>لماذا كُتب هكذا؟</strong>
            <p>{{ selectedExplanation.whyNameOrPattern }}</p>
          </div>
          <div class="insight-box">
            <strong>ماذا يحدث عند التنفيذ؟</strong>
            <p>{{ selectedExplanation.runtimeEffect }}</p>
          </div>
          <div class="insight-box is-whatif">
            <strong>ماذا لو غيّرنا جزءاً منه؟</strong>
            <p>{{ selectedExplanation.whatIfChanged }}</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { BookOpen } from 'lucide-vue-next'
import type { CodeLanguage, CodeLineExplanation } from '@/types'
import { explainDocumentLines } from '@/engine/codeExplainer'
import { useAssistantStore } from '@/stores/assistantStore'

const props = defineProps<{
  code: string
  language: CodeLanguage
  preauthoredLines?: CodeLineExplanation[]
}>()

const assistant = useAssistantStore()
const codeLines = computed(() => props.code.split('\n'))

const documentAnalysis = computed(() =>
  explainDocumentLines(props.code, props.language, props.preauthoredLines)
)

const defaultLine = computed(() => {
  if (props.preauthoredLines?.length) return props.preauthoredLines[0].lineNumber
  const firstNonEmpty = codeLines.value.findIndex((l) => l.trim().length > 0)
  return firstNonEmpty >= 0 ? firstNonEmpty + 1 : 1
})

const selectedLine = ref(defaultLine.value)

watch(
  () => props.code,
  () => {
    selectedLine.value = defaultLine.value
  }
)

const selectedExplanation = computed(() => {
  return (
    documentAnalysis.value.lines[selectedLine.value - 1] ?? {
      lineNumber: selectedLine.value,
      code: codeLines.value[selectedLine.value - 1] ?? '',
      title: 'سطر فارغ للتنظيم',
      summary: 'سطر فارغ للفصل البصري.',
      tokens: [],
      whyNameOrPattern: '',
      runtimeEffect: '',
      whatIfChanged: ''
    }
  )
})
</script>

<style scoped>
.explainer-layout {
  display: grid;
  grid-template-columns: minmax(260px, 1fr) minmax(300px, 1.15fr);
  gap: 14px;
}

@media (max-width: 900px) {
  .explainer-layout {
    grid-template-columns: 1fr;
  }
}

.lines-panel {
  border-radius: 14px;
  background: #0B0E17;
  border: 1px solid var(--border-subtle);
  padding: 8px;
  display: flex;
  flex-direction: column;
  gap: 2px;
  max-height: 440px;
  overflow-y: auto;
}

.panel-hint {
  direction: rtl;
  text-align: right;
  font-family: var(--font-sans);
  font-size: 0.76rem;
  color: var(--text-muted);
  padding: 4px 8px 8px;
}

.code-line-btn {
  display: flex;
  align-items: baseline;
  gap: 10px;
  width: 100%;
  padding: 5px 8px;
  border: 1px solid transparent;
  border-radius: 8px;
  background: transparent;
  text-align: left;
  transition: background-color 140ms ease, border-color 140ms ease;
}

.code-line-btn:hover {
  background: rgba(255, 255, 255, 0.04);
}

.code-line-btn.active {
  background: rgba(86, 139, 255, 0.16);
  border-color: rgba(98, 217, 232, 0.45);
}

.ln {
  min-width: 24px;
  color: var(--text-muted);
  font-size: 0.78rem;
  user-select: none;
}

.code-line-btn.active .ln {
  color: var(--cyan);
  font-weight: 700;
}

.line-src {
  background: transparent !important;
  border: none !important;
  padding: 0 !important;
  color: #E2E8F0 !important;
  font-size: 0.84rem;
  white-space: pre-wrap;
  word-break: break-word;
}

.breakdown-panel {
  padding: 16px;
  border-radius: 14px;
  background: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.bd-head {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.bd-head h4 {
  margin: 0;
  font-size: 1.02rem;
}

.bd-summary {
  margin: 0;
  color: var(--text-secondary);
  font-size: 0.9rem;
}

.sub-label {
  font-size: 0.8rem;
  color: var(--text-muted);
  margin-bottom: 6px;
}

.tokens-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: 8px;
}

.token-card {
  padding: 10px;
  border-radius: 10px;
  background: var(--bg-surface-elevated);
  border: 1px solid var(--border-subtle);
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.tok-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 6px;
}

.tok-code {
  font-size: 0.82rem;
  font-weight: 700;
}

.tok-role {
  font-size: 0.72rem;
  color: var(--text-muted);
}

.tok-meaning {
  margin: 0;
  font-size: 0.8rem;
  color: var(--text-secondary);
}

.term-link {
  align-self: flex-start;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 8px;
  border-radius: 6px;
  background: rgba(98, 217, 232, 0.12);
  border: 1px solid rgba(98, 217, 232, 0.25);
  color: var(--cyan);
  font-size: 0.74rem;
}

.insight-grid {
  display: grid;
  gap: 8px;
}

.insight-box {
  padding: 10px 12px;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid var(--border-subtle);
}

.insight-box strong {
  font-size: 0.82rem;
  color: var(--text-primary);
}

.insight-box p {
  margin: 3px 0 0;
  font-size: 0.84rem;
  color: var(--text-secondary);
}

.insight-box.is-whatif {
  border-color: rgba(234, 196, 92, 0.28);
  background: rgba(234, 196, 92, 0.06);
}
</style>

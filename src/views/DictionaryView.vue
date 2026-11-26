<template>
  <div class="dict-page">
    <!-- Central Search & Filter Header -->
    <header class="dict-header glass-panel">
      <div class="dh-top">
        <div>
          <h1>القاموس البرمجي الذكي</h1>
          <p>مرجع عربي تفاعلي يشرح المفهوم، متى ولماذا نستخدمه، الفروقات مع البدائل، مع أمثلة حية قابلة للتشغيل.</p>
        </div>
        <span class="badge badge-cyan tabular-nums">{{ ALL_DICTIONARY_TERMS.length }} مصطلح تفاعلي</span>
      </div>

      <div class="search-bar-wrap">
        <Search :size="18" class="s-icon" />
        <input
          v-model="query"
          type="search"
          class="dict-search-input"
          placeholder="ابحث بالعربية أو الإنجليزية أو بالرموز: مثلاً مصفوفة، filter، ===، v-model، =>..."
          @keydown.enter="store.addSearchHistory(query)"
        />
        <button v-if="query" type="button" class="btn btn-ghost btn-sm" @click="query = ''">مسح</button>
      </div>

      <!-- Category & Favorites Tabs -->
      <div class="filter-row">
        <div class="cat-tabs">
          <button
            v-for="c in categories"
            :key="c.id"
            type="button"
            class="cat-pill"
            :class="{ active: category === c.id }"
            @click="category = c.id"
          >
            {{ c.label }}
          </button>
        </div>

        <div v-if="store.searchHistory.length" class="history-chips">
          <small>بحث سابق:</small>
          <button
            v-for="h in store.searchHistory.slice(0, 5)"
            :key="h"
            type="button"
            class="hist-chip"
            @click="query = h"
          >
            {{ h }}
          </button>
        </div>
      </div>
    </header>

    <!-- Master-Detail Layout -->
    <div class="dict-layout">
      <!-- Results List -->
      <aside class="results-pane surface-card">
        <div class="results-meta">
          <span>النتائج ({{ results.length }})</span>
          <span v-if="query" class="match-hint">مرتبة حسب الصلة</span>
        </div>

        <div v-if="results.length === 0" class="empty-results">
          <p>لم نجد مصطلحاً يطابق "{{ query }}".</p>
          <small>اقتراحات: مصفوفة، filter، map، ===، v-model، Flexbox، ref.</small>
          <div class="suggest-row">
            <button type="button" class="btn btn-sm" @click="query = 'filter'">filter</button>
            <button type="button" class="btn btn-sm" @click="query = '=== '">===</button>
            <button type="button" class="btn btn-sm" @click="query = 'v-model'">v-model</button>
          </div>
        </div>

        <div v-else class="results-list">
          <button
            v-for="hit in results"
            :key="hit.term.id"
            type="button"
            class="term-row"
            :class="{ active: selectedTerm?.id === hit.term.id }"
            @click="selectTerm(hit.term.id)"
          >
            <div class="tr-top">
              <code class="ltr-code tr-name">{{ hit.term.term }}</code>
              <span class="badge">{{ hit.term.category.toUpperCase() }}</span>
            </div>
            <div class="tr-ar">{{ hit.term.arabicTitle }}</div>
            <div v-if="query" class="tr-reason">{{ hit.matchReason }}</div>
          </button>
        </div>
      </aside>

      <!-- Rich Term Details Workspace -->
      <main v-if="selectedTerm" class="detail-pane">
        <article class="surface-card detail-hero">
          <div class="dh-row">
            <div>
              <div class="dh-badges">
                <span class="badge badge-blue">{{ selectedTerm.category.toUpperCase() }}</span>
                <span class="badge badge-purple">{{ selectedTerm.kind }}</span>
                <span v-if="termReviewBadge" class="badge badge-success">{{ termReviewBadge }}</span>
              </div>
              <h2 class="ltr-code term-main-title">{{ selectedTerm.term }}</h2>
              <p class="term-sub-ar">
                {{ selectedTerm.arabicTitle }} ·
                <span class="phonetic">النطق العربي: {{ selectedTerm.phoneticArabic }}</span>
              </p>
            </div>

            <div class="dh-actions">
              <button type="button" class="btn btn-sm" @click="speakTerm(selectedTerm)">
                <Volume2 :size="15" />
                نطق صوتي
              </button>
              <button
                type="button"
                class="btn btn-sm"
                :class="{ 'btn-primary': isFavorite }"
                @click="store.toggleFavorite(selectedTerm.id)"
              >
                <Star :size="15" />
                {{ isFavorite ? 'في المفضلة' : 'مفضلة' }}
              </button>
              <RouterLink
                v-if="selectedTerm.lessonId"
                :to="`/lessons/${selectedTerm.lessonId}`"
                class="btn btn-sm"
              >
                الدرس المرتبط ←
              </RouterLink>
            </div>
          </div>

          <p v-if="speechStatus" class="speech-notice">{{ speechStatus }}</p>

          <!-- Definitions -->
          <div class="defs-grid">
            <div class="def-box">
              <strong>التعريف المبسط للمبتدئ</strong>
              <p>{{ selectedTerm.simpleDefinition }}</p>
            </div>
            <div class="def-box">
              <strong>التعريف التقني الدقيق</strong>
              <p>{{ selectedTerm.technicalDefinition }}</p>
            </div>
            <div class="def-box">
              <strong>متى نستخدمه؟</strong>
              <p>{{ selectedTerm.whenToUse }}</p>
            </div>
            <div class="def-box">
              <strong>لماذا نستخدمه؟</strong>
              <p>{{ selectedTerm.whyUseIt }}</p>
            </div>
          </div>

          <!-- Syntax & Expected Output -->
          <div class="syntax-card">
            <strong>الصيغة البرمجية القياسية:</strong>
            <pre class="ltr-code"><code>{{ selectedTerm.syntax }}</code></pre>
          </div>
        </article>

        <!-- Runnable Live Example inside Simulator -->
        <section class="surface-card pad-card">
          <div class="sec-head">
            <h3>مثال عملي قابل للتشغيل والتعديل</h3>
            <span class="expected-pill">المتوقع: {{ selectedTerm.expectedOutput }}</span>
          </div>
          <CodeSimulator
            v-model="liveExampleCode"
            :language="selectedTerm.exampleLanguage"
            :starter-code="selectedTerm.exampleCode"
            min-height="200px"
          />

          <div class="breakdown-list">
            <strong>شرح المثال:</strong>
            <ul>
              <li v-for="(b, idx) in selectedTerm.exampleBreakdown" :key="idx">{{ b }}</li>
            </ul>
          </div>
        </section>

        <!-- Common Mistakes, Alternatives & Concept Connections -->
        <div class="bottom-grid">
          <section class="surface-card pad-card">
            <h3>⚠️ الأخطاء الشائعة والبدائل</h3>
            <ul class="mistakes-list">
              <li v-for="(m, idx) in selectedTerm.commonMistakes" :key="idx">{{ m }}</li>
            </ul>
            <div class="alt-box">
              <strong>البدائل والفروقات:</strong>
              <p>{{ selectedTerm.alternatives }}</p>
            </div>

            <!-- Concept Connections Visual Map -->
            <div class="connections-box">
              <strong>🔗 خريطة المفاهيم المترابطة (اضغط للانتقال):</strong>
              <div class="conn-graph">
                <span class="conn-center ltr-code">{{ selectedTerm.term }}</span>
                <span class="conn-arrow">↔</span>
                <div class="conn-nodes">
                  <button
                    v-for="rel in relatedTermsList"
                    :key="rel.id"
                    type="button"
                    class="conn-chip"
                    @click="selectTerm(rel.id)"
                  >
                    <code class="ltr-code">{{ rel.term }}</code>
                    <small>{{ rel.arabicTitle }}</small>
                  </button>
                </div>
              </div>
            </div>
          </section>

          <!-- Interactive Mini Challenge + Spaced Repetition -->
          <section class="surface-card pad-card">
            <h3>🎯 تمرين سريع لتثبيت المصطلح</h3>
            <p class="mc-prompt">{{ selectedTerm.miniChallenge.prompt }}</p>
            <div class="mc-opts">
              <button
                v-for="(opt, idx) in selectedTerm.miniChallenge.options"
                :key="idx"
                type="button"
                class="mc-opt"
                :class="getMiniOptClass(idx)"
                @click="answerMini(idx)"
              >
                {{ opt }}
              </button>
            </div>
            <div v-if="miniPicked !== null" class="mc-feedback">
              {{ selectedTerm.miniChallenge.explanation }}
            </div>
          </section>
        </div>
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, RouterLink } from 'vue-router'
import { Search, Star, Volume2 } from 'lucide-vue-next'
import CodeSimulator from '@/components/simulator/CodeSimulator.vue'
import { ALL_DICTIONARY_TERMS, getTermById } from '@/data/dictionary'
import { searchDictionary } from '@/utils/dictionarySearch'
import { usePlatformStore } from '@/stores/platformStore'
import type { DictionaryTerm, TechTrack } from '@/types'

const route = useRoute()
const store = usePlatformStore()

const query = ref('')
const category = ref<TechTrack | 'all' | 'favorites'>('all')
const selectedId = ref<string>(ALL_DICTIONARY_TERMS[0].id)
const liveExampleCode = ref(ALL_DICTIONARY_TERMS[0].exampleCode)
const speechStatus = ref('')
const miniPicked = ref<number | null>(null)

const categories = [
  { id: 'all' as const, label: 'الكل' },
  { id: 'html' as const, label: 'HTML5' },
  { id: 'css' as const, label: 'CSS3' },
  { id: 'javascript' as const, label: 'JavaScript' },
  { id: 'vue' as const, label: 'Vue 3' },
  { id: 'favorites' as const, label: 'المفضلة ★' }
]

const basePool = computed(() => {
  if (category.value === 'favorites') {
    return ALL_DICTIONARY_TERMS.filter((t) => store.favorites.includes(t.id))
  }
  return ALL_DICTIONARY_TERMS
})

const results = computed(() => {
  const catArg: TechTrack | 'all' = category.value === 'favorites' ? 'all' : category.value
  return searchDictionary(basePool.value, query.value, catArg)
})

const selectedTerm = computed(() => {
  if (results.value.length === 0) return null
  const inResults = results.value.find((h) => h.term.id === selectedId.value)?.term
  return inResults || results.value[0].term
})

watch(
  () => route.query.term,
  (termQuery) => {
    if (typeof termQuery === 'string' && getTermById(termQuery)) {
      selectTerm(termQuery)
    }
  },
  { immediate: true }
)

watch(selectedTerm, (t) => {
  if (t) {
    liveExampleCode.value = t.exampleCode
    miniPicked.value = null
    speechStatus.value = ''
  }
})

function selectTerm(id: string): void {
  selectedId.value = id
  if (query.value.trim()) store.addSearchHistory(query.value)
}

const isFavorite = computed(() => Boolean(selectedTerm.value && store.favorites.includes(selectedTerm.value.id)))

const relatedTermsList = computed(() =>
  selectedTerm.value
    ? selectedTerm.value.relatedIds
        .map((id) => getTermById(id))
        .filter((t): t is DictionaryTerm => Boolean(t))
    : []
)

const termReviewBadge = computed(() => {
  if (!selectedTerm.value) return ''
  const st = store.termReviews[selectedTerm.value.id]
  if (!st) return ''
  if (st.mastery === 'mastered') return 'مُتقن ✓'
  if (st.mastery === 'review') return 'يحتاج مراجعة'
  return 'قيد المراجعة'
})

function speakTerm(term: DictionaryTerm): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    speechStatus.value = 'النطق الصوتي غير متاح في هذا المتصفح؛ يمكنك الاعتماد على النطق المكتوب بالعربية أعلاه.'
    return
  }
  const voices = window.speechSynthesis.getVoices()
  const enVoice = voices.find((v) => v.lang.startsWith('en'))
  const utterance = new SpeechSynthesisUtterance(term.speechText || term.term)
  utterance.lang = 'en-US'
  if (enVoice) utterance.voice = enVoice
  utterance.rate = 0.92
  window.speechSynthesis.cancel()
  window.speechSynthesis.speak(utterance)
  speechStatus.value = enVoice
    ? `تم تشغيل النطق الإنجليزي (${enVoice.name}).`
    : 'أُرسل الطلب لمحرك النطق المحلي في المتصفح (قد يعتمد على توفر صوت إنجليزي بالنظام).'
}

function answerMini(idx: number): void {
  if (!selectedTerm.value) return
  miniPicked.value = idx
  const ok = idx === selectedTerm.value.miniChallenge.correctIndex
  store.recordTermReview(selectedTerm.value.id, ok)
}

function getMiniOptClass(idx: number): Record<string, boolean> {
  if (miniPicked.value === null || !selectedTerm.value) return {}
  return {
    'is-correct': idx === selectedTerm.value.miniChallenge.correctIndex,
    'is-wrong': miniPicked.value === idx && idx !== selectedTerm.value.miniChallenge.correctIndex
  }
}
</script>

<style scoped>
.dict-page {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.dict-header {
  padding: 18px 20px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.dh-top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
  flex-wrap: wrap;
}

.dh-top h1 { margin: 0 0 4px; font-size: 1.45rem; }
.dh-top p { margin: 0; color: var(--text-secondary); font-size: 0.9rem; }

.search-bar-wrap {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 14px;
  border-radius: 14px;
  background: var(--bg-main);
  border: 1px solid var(--border-hover);
}

.s-icon { color: var(--cyan); flex-shrink: 0; }

.dict-search-input {
  flex: 1;
  background: transparent;
  border: none;
  outline: none;
  font-size: 0.96rem;
}

.filter-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.cat-tabs,
.history-chips {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}

.cat-pill {
  padding: 6px 12px;
  border-radius: 99px;
  border: 1px solid var(--border-subtle);
  background: var(--bg-surface);
  font-size: 0.82rem;
  font-weight: 600;
  color: var(--text-secondary);
}

.cat-pill.active {
  background: var(--active-pill-gradient);
  color: #090C14;
  border-color: transparent;
}

.hist-chip {
  padding: 3px 9px;
  border-radius: 8px;
  background: var(--bg-surface-elevated);
  border: 1px solid var(--border-subtle);
  font-size: 0.76rem;
  color: var(--text-secondary);
}

.dict-layout {
  display: grid;
  grid-template-columns: 300px minmax(0, 1fr);
  gap: 14px;
  align-items: start;
}

@media (max-width: 960px) {
  .dict-layout {
    grid-template-columns: minmax(0, 1fr);
  }
}

.results-pane {
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  max-height: 760px;
}

.results-meta {
  display: flex;
  justify-content: space-between;
  font-size: 0.8rem;
  color: var(--text-muted);
}

.results-list {
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.term-row {
  padding: 10px;
  border-radius: 12px;
  border: 1px solid var(--border-subtle);
  background: var(--bg-surface-elevated);
  text-align: right;
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.term-row.active {
  border-color: var(--cyan);
  background: var(--accent-soft);
}

.tr-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 6px;
}

.tr-name {
  font-weight: 700;
  color: var(--cyan);
  font-size: 0.88rem;
}

.tr-ar {
  font-size: 0.84rem;
  font-weight: 600;
}

.tr-reason {
  font-size: 0.72rem;
  color: var(--text-muted);
}

.empty-results {
  padding: 20px 10px;
  text-align: center;
  color: var(--text-secondary);
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.suggest-row {
  display: flex;
  justify-content: center;
  gap: 6px;
}

.detail-pane {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.detail-hero,
.pad-card {
  padding: 18px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.dh-row {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
  flex-wrap: wrap;
}

.dh-badges,
.dh-actions {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.term-main-title {
  margin: 8px 0 4px;
  font-size: 1.55rem;
  color: var(--cyan);
}

.term-sub-ar {
  margin: 0;
  font-weight: 600;
}

.phonetic {
  color: var(--text-secondary);
  font-weight: 400;
  font-size: 0.88rem;
}

.speech-notice {
  margin: 0;
  font-size: 0.8rem;
  color: var(--text-secondary);
}

.defs-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
  gap: 10px;
}

.def-box {
  padding: 12px;
  border-radius: 12px;
  background: var(--bg-surface-elevated);
  border: 1px solid var(--border-subtle);
}

.def-box strong {
  display: block;
  font-size: 0.82rem;
  color: var(--blue);
  margin-bottom: 4px;
}

.def-box p {
  margin: 0;
  font-size: 0.88rem;
}

.syntax-card pre {
  margin: 6px 0 0;
  padding: 12px;
  border-radius: 10px;
  background: var(--bg-code);
  color: #e2e8f0;
  overflow-x: auto;
}

.sec-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.sec-head h3 { margin: 0; }

.expected-pill {
  font-size: 0.8rem;
  color: var(--success);
  padding: 4px 10px;
  border-radius: 99px;
  background: rgba(61, 220, 151, 0.12);
}

.breakdown-list ul,
.mistakes-list {
  margin: 6px 0 0;
  padding-inline-start: 18px;
  color: var(--text-secondary);
  font-size: 0.88rem;
}

.bottom-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 14px;
}

.alt-box,
.connections-box {
  padding: 12px;
  border-radius: 12px;
  background: var(--bg-surface-elevated);
  border: 1px solid var(--border-subtle);
}

.alt-box p {
  margin: 4px 0 0;
  font-size: 0.86rem;
  color: var(--text-secondary);
}

.conn-graph {
  margin-top: 8px;
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.conn-center {
  padding: 6px 12px;
  border-radius: 99px;
  background: var(--accent-soft);
  border: 1px solid var(--accent-primary);
  font-weight: 700;
}

.conn-nodes {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.conn-chip {
  padding: 5px 10px;
  border-radius: 10px;
  border: 1px solid var(--border-subtle);
  background: var(--bg-main);
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}

.conn-chip:hover {
  border-color: var(--cyan);
}

.mc-prompt { margin: 0; font-weight: 600; }

.mc-opts {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.mc-opt {
  padding: 10px 12px;
  border-radius: 10px;
  border: 1px solid var(--border-subtle);
  background: var(--bg-surface-elevated);
  text-align: right;
  font-size: 0.88rem;
}

.mc-opt.is-correct { border-color: var(--success); background: rgba(61, 220, 151, 0.14); }
.mc-opt.is-wrong { border-color: var(--error); background: rgba(255, 100, 124, 0.14); }

.mc-feedback {
  padding: 10px;
  border-radius: 10px;
  background: rgba(98, 217, 232, 0.1);
  color: var(--cyan);
  font-size: 0.85rem;
}
</style>

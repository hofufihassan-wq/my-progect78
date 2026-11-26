<template>
  <Teleport to="body">
    <Transition name="drawer-rtl">
      <div
        v-if="assistant.quickDictionaryOpen"
        class="quick-dict-backdrop"
        role="dialog"
        aria-modal="true"
        aria-label="القاموس السريع"
        @click.self="assistant.closeQuickDictionary()"
      >
        <aside class="quick-dict-drawer glass-panel">
          <header class="drawer-head">
            <div class="head-title">
              <BookOpen :size="18" class="text-cyan" />
              <span>المرجع السياقي السريع</span>
            </div>
            <button class="btn btn-ghost btn-sm" aria-label="إغلاق القاموس السريع" @click="assistant.closeQuickDictionary()">
              <X :size="18" />
            </button>
          </header>

          <div class="drawer-search">
            <input
              v-model="localSearch"
              type="search"
              placeholder="ابحث سريعاً: filter، مصفوفة، ===، v-model..."
              class="search-field"
            />
          </div>

          <div v-if="selectedTerm" class="term-detail-card">
            <div class="term-top">
              <div>
                <h3 class="ltr-code term-name">{{ selectedTerm.term }}</h3>
                <p class="term-ar">{{ selectedTerm.arabicTitle }} · <small>{{ selectedTerm.phoneticArabic }}</small></p>
              </div>
              <button
                class="btn btn-sm"
                :class="{ 'btn-primary': isFav }"
                @click="store.toggleFavorite(selectedTerm.id)"
              >
                <Star :size="14" />
                {{ isFav ? 'بالمفضلة' : 'حفظ' }}
              </button>
            </div>

            <p class="term-def">{{ selectedTerm.simpleDefinition }}</p>

            <div class="meta-block">
              <strong>متى نستخدمه؟</strong>
              <p>{{ selectedTerm.whenToUse }}</p>
            </div>

            <div class="meta-block">
              <strong>الصيغة:</strong>
              <pre class="mini-code ltr-code"><code>{{ selectedTerm.syntax }}</code></pre>
            </div>

            <div class="meta-block">
              <strong>مثال عملي:</strong>
              <pre class="mini-code ltr-code"><code>{{ selectedTerm.exampleCode }}</code></pre>
            </div>

            <div v-if="selectedTerm.commonMistakes.length" class="pitfall-box">
              <strong>⚠️ خطأ شائع:</strong>
              <p>{{ selectedTerm.commonMistakes[0] }}</p>
            </div>

            <div class="drawer-actions">
              <button class="btn btn-primary btn-sm" @click="openFullDictionary(selectedTerm.id)">
                فتح الشرح والتجربة في القاموس الكامل
              </button>
            </div>
          </div>

          <div class="quick-hits">
            <div class="hits-label">مصطلحات مطابقة ({{ hits.length }})</div>
            <button
              v-for="hit in hits.slice(0, 12)"
              :key="hit.term.id"
              class="hit-row"
              :class="{ active: selectedTerm?.id === hit.term.id }"
              @click="pickedId = hit.term.id"
            >
              <span class="ltr-code hit-name">{{ hit.term.term }}</span>
              <span class="hit-ar">{{ hit.term.arabicTitle }}</span>
            </button>
          </div>
        </aside>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { BookOpen, Star, X } from 'lucide-vue-next'
import { useAssistantStore } from '@/stores/assistantStore'
import { usePlatformStore } from '@/stores/platformStore'
import { ALL_DICTIONARY_TERMS, getTermById } from '@/data/dictionary'
import { searchDictionary } from '@/utils/dictionarySearch'

const router = useRouter()
const assistant = useAssistantStore()
const store = usePlatformStore()

const localSearch = ref('')
const pickedId = ref<string | null>(null)

watch(
  () => assistant.quickDictionaryTermId,
  (id) => {
    if (id) {
      pickedId.value = id
      localSearch.value = ''
    }
  }
)

const hits = computed(() => searchDictionary(ALL_DICTIONARY_TERMS, localSearch.value, 'all'))

const selectedTerm = computed(() => {
  if (pickedId.value) {
    const t = getTermById(pickedId.value)
    if (t) return t
  }
  return hits.value[0]?.term || ALL_DICTIONARY_TERMS[0]
})

const isFav = computed(() => Boolean(selectedTerm.value && store.favorites.includes(selectedTerm.value.id)))

function openFullDictionary(termId: string): void {
  assistant.closeQuickDictionary()
  router.push({ path: '/dictionary', query: { term: termId } })
}
</script>

<style scoped>
.quick-dict-backdrop {
  position: fixed;
  inset: 0;
  z-index: 95;
  background: rgba(5, 7, 12, 0.56);
  backdrop-filter: blur(4px);
  display: flex;
  justify-content: flex-end;
}

.quick-dict-drawer {
  width: min(460px, 100vw);
  height: 100%;
  border-radius: 0;
  border-inline-start: 1px solid var(--border-hover);
  padding: 18px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.drawer-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.head-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 700;
}

.text-cyan {
  color: var(--cyan);
}

.search-field {
  width: 100%;
  padding: 10px 12px;
  border-radius: 10px;
  border: 1px solid var(--border-subtle);
  background: var(--bg-main);
  font-size: 0.9rem;
}

.term-detail-card {
  padding: 14px;
  border-radius: 14px;
  background: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.term-top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 8px;
}

.term-name {
  margin: 0;
  font-size: 1.05rem;
  color: var(--cyan);
}

.term-ar {
  margin: 2px 0 0;
  font-size: 0.85rem;
  color: var(--text-secondary);
}

.term-def {
  margin: 0;
  font-size: 0.9rem;
}

.meta-block strong {
  font-size: 0.82rem;
  color: var(--text-secondary);
}

.meta-block p {
  margin: 2px 0 0;
  font-size: 0.86rem;
}

.mini-code {
  margin: 4px 0 0;
  padding: 10px;
  border-radius: 10px;
  background: var(--bg-code);
  font-size: 0.78rem;
  overflow-x: auto;
  color: #e2e8f0;
}

.pitfall-box {
  padding: 10px;
  border-radius: 10px;
  background: rgba(255, 100, 124, 0.1);
  border: 1px solid rgba(255, 100, 124, 0.28);
  font-size: 0.84rem;
}

.pitfall-box p {
  margin: 4px 0 0;
}

.quick-hits {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.hits-label {
  font-size: 0.8rem;
  color: var(--text-muted);
}

.hit-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 10px;
  border-radius: 10px;
  background: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  text-align: right;
}

.hit-row.active {
  border-color: var(--accent-primary);
  background: var(--accent-soft);
}

.hit-name {
  color: var(--cyan);
  font-size: 0.84rem;
  font-weight: 600;
}

.hit-ar {
  font-size: 0.8rem;
  color: var(--text-secondary);
}
</style>

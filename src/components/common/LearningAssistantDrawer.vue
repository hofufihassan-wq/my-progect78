<template>
  <Teleport to="body">
    <Transition name="drawer-rtl">
      <div
        v-if="assistant.isOpen"
        class="assistant-backdrop"
        role="dialog"
        aria-modal="true"
        aria-label="المساعد التعليمي السياقي"
        @click.self="assistant.closeAssistant()"
      >
        <aside class="assistant-drawer glass-panel">
          <header class="drawer-head">
            <div class="head-badge">
              <Sparkles :size="18" class="spark-icon" />
              <div>
                <strong>المساعد التعليمي السياقي</strong>
                <small>{{ assistant.context.title }}</small>
              </div>
            </div>
            <button class="btn btn-ghost btn-sm" aria-label="إغلاق المساعد" @click="assistant.closeAssistant()">
              <X :size="18" />
            </button>
          </header>

          <p class="honest-note">
            يعمل هذا المساعد محلياً بالاعتماد على المنهج والتلميحات ومحلل الأخطاء دون أي خدمة خارجية؛ هدفه مساعدتك على التفكير لا إعطاؤك الحل الجاهز فوراً.
          </p>

          <!-- Error Explanation Section if an error occurred -->
          <div v-if="translatedError" class="section-card error-card">
            <div class="card-head">
              <Bug :size="16" />
              <span>تفسير الخطأ الأخير</span>
            </div>
            <code class="raw-error ltr-code">{{ translatedError.original }}</code>
            <p class="ar-title">{{ translatedError.arabicTitle }}</p>
            <p class="ar-desc">{{ translatedError.arabicExplanation }}</p>
            <div class="fix-tip">💡 خطوة مقترحة: {{ translatedError.suggestedFix }}</div>
          </div>

          <!-- Progressive Hints -->
          <div v-if="assistant.context.hints?.length" class="section-card">
            <div class="card-head">
              <Lightbulb :size="16" />
              <span>تلميحات تدريجية للتفكير</span>
            </div>
            <p class="hint-intro">اكشف تلميحاً واحداً في كل مرة وحاول التطبيق بنفسك:</p>
            <div v-for="(hint, idx) in assistant.context.hints.slice(0, revealedCount)" :key="idx" class="hint-pill">
              <strong>تلميح {{ idx + 1 }}:</strong> {{ hint }}
            </div>
            <button
              v-if="revealedCount < assistant.context.hints.length"
              class="btn btn-sm"
              @click="revealedCount++"
            >
              كشف التلميح التالي ({{ revealedCount }}/{{ assistant.context.hints.length }})
            </button>
          </div>

          <!-- Adaptive Prerequisite Suggestion -->
          <div v-if="suggestedReviewLesson" class="section-card">
            <div class="card-head">
              <Compass :size="16" />
              <span>مراجعة مقترحة لتقوية الأساس</span>
            </div>
            <p>قد يفيدك مراجعة درس <strong>{{ suggestedReviewLesson.title }}</strong> قبل إكمال هذه الخطوة.</p>
            <button class="btn btn-sm btn-primary" @click="goToLesson(suggestedReviewLesson.id)">
              الذهاب إلى الدرس المقترح
            </button>
          </div>

          <!-- Quick Term Lookup inside Assistant -->
          <div class="section-card">
            <div class="card-head">
              <BookOpen :size="16" />
              <span>اشرح لي مصطلحاً سريعاً</span>
            </div>
            <input
              v-model="termQuery"
              type="text"
              class="mini-input"
              placeholder="اكتب مثلاً: ref، filter، ===، Box Model..."
            />
            <div v-if="matchedTerm" class="mini-term-preview">
              <strong class="ltr-code">{{ matchedTerm.term }}</strong> — {{ matchedTerm.arabicTitle }}
              <p>{{ matchedTerm.simpleDefinition }}</p>
              <button class="btn btn-ghost btn-sm" @click="openInQuickDict(matchedTerm.id)">
                عرض المثال والاختبار →
              </button>
            </div>
          </div>
        </aside>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { BookOpen, Bug, Compass, Lightbulb, Sparkles, X } from 'lucide-vue-next'
import { useAssistantStore } from '@/stores/assistantStore'
import { translateRuntimeError } from '@/engine/errorTranslator'
import { getLessonById } from '@/data/curriculum'
import { ALL_DICTIONARY_TERMS } from '@/data/dictionary'
import { searchDictionary } from '@/utils/dictionarySearch'

const router = useRouter()
const assistant = useAssistantStore()

const revealedCount = ref(1)
const termQuery = ref('')

watch(
  () => assistant.context.title,
  () => {
    revealedCount.value = 1
  }
)

const translatedError = computed(() => {
  if (!assistant.context.latestError) return null
  return translateRuntimeError(assistant.context.latestError)
})

const suggestedReviewLesson = computed(() => {
  if (assistant.context.prerequisiteLessonId) {
    return getLessonById(assistant.context.prerequisiteLessonId)
  }
  const cur = assistant.context.lessonId ? getLessonById(assistant.context.lessonId) : undefined
  if (cur && cur.prerequisites.length > 0) {
    return getLessonById(cur.prerequisites[0])
  }
  return undefined
})

const matchedTerm = computed(() => {
  const q = termQuery.value.trim()
  if (!q) return null
  return searchDictionary(ALL_DICTIONARY_TERMS, q, 'all')[0]?.term || null
})

function goToLesson(id: string): void {
  assistant.closeAssistant()
  router.push(`/lessons/${id}`)
}

function openInQuickDict(id: string): void {
  assistant.closeAssistant()
  assistant.openQuickTerm(id)
}
</script>

<style scoped>
.assistant-backdrop {
  position: fixed;
  inset: 0;
  z-index: 94;
  background: rgba(5, 7, 12, 0.52);
  backdrop-filter: blur(4px);
  display: flex;
  justify-content: flex-end;
}

.assistant-drawer {
  width: min(420px, 100vw);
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

.head-badge {
  display: flex;
  align-items: center;
  gap: 10px;
}

.head-badge small {
  display: block;
  color: var(--text-secondary);
  font-size: 0.78rem;
}

.spark-icon {
  color: var(--accent-primary);
}

.honest-note {
  margin: 0;
  padding: 10px 12px;
  border-radius: 10px;
  background: rgba(86, 139, 255, 0.08);
  border: 1px solid rgba(86, 139, 255, 0.22);
  font-size: 0.8rem;
  color: var(--text-secondary);
}

.section-card {
  padding: 14px;
  border-radius: 14px;
  background: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-size: 0.88rem;
}

.card-head {
  display: flex;
  align-items: center;
  gap: 7px;
  font-weight: 700;
  color: var(--text-primary);
}

.error-card {
  border-color: rgba(255, 100, 124, 0.34);
}

.raw-error {
  display: block;
  padding: 8px;
  border-radius: 8px;
  font-size: 0.78rem;
  color: var(--error);
  background: rgba(255, 100, 124, 0.1);
}

.ar-title {
  margin: 0;
  font-weight: 700;
}

.ar-desc {
  margin: 0;
  color: var(--text-secondary);
}

.fix-tip {
  padding: 8px 10px;
  border-radius: 8px;
  background: rgba(61, 220, 151, 0.1);
  color: var(--success);
  font-size: 0.82rem;
}

.hint-intro {
  margin: 0;
  color: var(--text-secondary);
  font-size: 0.82rem;
}

.hint-pill {
  padding: 9px 10px;
  border-radius: 10px;
  background: var(--bg-surface-elevated);
  border: 1px solid var(--border-subtle);
}

.mini-input {
  width: 100%;
  padding: 9px 10px;
  border-radius: 9px;
  border: 1px solid var(--border-subtle);
  background: var(--bg-main);
  font-size: 0.86rem;
}

.mini-term-preview {
  padding: 10px;
  border-radius: 10px;
  background: var(--bg-surface-elevated);
}

.mini-term-preview p {
  margin: 4px 0 6px;
  font-size: 0.83rem;
  color: var(--text-secondary);
}
</style>

<template>
  <div v-if="lesson" class="lesson-workspace" :class="{ 'sidebar-hidden': !showSidebar || store.settings.focusMode }">
    <!-- Contextual Track Lessons Sidebar (Collapsible + Hidden in Focus Mode) -->
    <aside v-if="showSidebar && !store.settings.focusMode" class="lessons-sidebar glass-panel">
      <div class="sb-head">
        <select v-model="selectedTrack" class="track-select" aria-label="اختر المسار" @change="switchTrack">
          <option v-for="t in TRACKS_META" :key="t.id" :value="t.id">{{ t.arabicName }}</option>
        </select>
        <button class="btn btn-ghost btn-sm" title="إخفاء قائمة الدروس" @click="showSidebar = false">
          <PanelRightClose :size="16" />
        </button>
      </div>

      <div class="sb-list">
        <RouterLink
          v-for="item in trackLessons"
          :key="item.id"
          :to="`/lessons/${item.id}`"
          class="sb-item"
          :class="{ active: item.id === lesson.id }"
        >
          <span class="sb-num tabular-nums">{{ item.order }}</span>
          <div class="sb-meta">
            <span class="sb-title">{{ item.title }}</span>
            <small>{{ masteryText(store.getLessonMastery(item.id)) }}</small>
          </div>
          <CheckCircle2
            v-if="store.getLessonMastery(item.id) === 'mastered' || store.getLessonMastery(item.id) === 'completed'"
            :size="15"
            class="text-ok"
          />
        </RouterLink>
      </div>
    </aside>

    <!-- Main Lesson Stage -->
    <section class="lesson-main">
      <!-- Lesson Header & Focus Toggle -->
      <header class="lesson-header surface-card">
        <div class="lh-top">
          <div class="lh-tags">
            <button
              v-if="!showSidebar && !store.settings.focusMode"
              type="button"
              class="btn btn-sm"
              @click="showSidebar = true"
            >
              <List :size="15" />
              الدروس
            </button>
            <span class="badge badge-blue">{{ lesson.unitTitle }}</span>
            <span class="badge">{{ lesson.durationMinutes }} دقائق</span>
            <span class="badge" :class="masteryBadgeClass">{{ masteryText(store.getLessonMastery(lesson.id)) }}</span>
          </div>

          <div class="lh-controls">
            <button
              type="button"
              class="btn btn-sm"
              @click="assistant.openAssistant({ area: 'lesson', title: lesson.title, lessonId: lesson.id, hints: lesson.exercise.hints, prerequisiteLessonId: lesson.prerequisites[0] })"
            >
              <Sparkles :size="14" />
              مساعدة وتلميحات
            </button>
            <button
              type="button"
              class="btn btn-sm"
              @click="store.updateSettings({ focusMode: !store.settings.focusMode })"
            >
              {{ store.settings.focusMode ? 'إنهاء وضع التركيز' : 'وضع التركيز' }}
            </button>
          </div>
        </div>

        <h1>{{ lesson.title }}</h1>
        <p class="lh-objective"><strong>الهدف التعليمي:</strong> {{ lesson.objective }}</p>

        <!-- Clean Step Navigation Pills (prevents information overload!) -->
        <div class="step-tabs" role="tablist">
          <button
            v-for="tab in lessonTabs"
            :key="tab.id"
            type="button"
            role="tab"
            :aria-selected="activeTab === tab.id"
            class="step-tab"
            :class="{ active: activeTab === tab.id }"
            @click="activeTab = tab.id"
          >
            {{ tab.label }}
          </button>
        </div>
      </header>

      <!-- Tab 1: Concept & Interactive Term Explanations -->
      <Transition name="page-orbit" mode="out-in">
        <div v-if="activeTab === 'explain'" key="explain" class="tab-body">
          <div class="steps-cards">
            <article v-for="(st, i) in lesson.steps" :key="st.id" class="surface-card step-card">
              <div class="step-num">خطوة {{ i + 1 }}</div>
              <h3>{{ st.title }}</h3>
              <p>{{ st.explanation }}</p>
              <div class="keypoint-box">
                <strong>القاعدة الذهبية:</strong> {{ st.keyPoint }}
              </div>
              <div v-if="st.visualAnalogy" class="analogy-box">
                💡 <strong>تشبيه بصري:</strong> {{ st.visualAnalogy }}
              </div>
            </article>
          </div>

          <!-- Comparison Card if present -->
          <section v-if="lesson.comparisonExample" class="surface-card comp-card">
            <h3>{{ lesson.comparisonExample.title }}</h3>
            <div class="comp-grid">
              <div class="comp-col">
                <div class="comp-label">{{ lesson.comparisonExample.leftLabel }}</div>
                <pre class="ltr-code comp-code"><code>{{ lesson.comparisonExample.leftCode }}</code></pre>
              </div>
              <div class="comp-col">
                <div class="comp-label">{{ lesson.comparisonExample.rightLabel }}</div>
                <pre class="ltr-code comp-code"><code>{{ lesson.comparisonExample.rightCode }}</code></pre>
              </div>
            </div>
            <p class="comp-takeaway">✨ {{ lesson.comparisonExample.takeaway }}</p>
          </section>

          <!-- Clickable Related Terms (Quick Inline Definition without leaving page!) -->
          <section class="surface-card related-card">
            <h3>مصطلحات مرتبطة (اضغط لعرض الشرح السريع دون مغادرة الدرس)</h3>
            <div class="term-chips">
              <button
                v-for="t in linkedTerms"
                :key="t.id"
                type="button"
                class="term-chip"
                @click="assistant.openQuickTerm(t.id)"
              >
                <BookOpen :size="14" />
                <code class="ltr-code">{{ t.term }}</code>
                <span>{{ t.arabicTitle }}</span>
              </button>
            </div>
          </section>

          <div class="tab-next-row">
            <button type="button" class="btn btn-primary" @click="activeTab = 'lines'">
              الانتقال إلى شرح الكود سطراً بسطر ←
            </button>
          </div>
        </div>

        <!-- Tab 2: Interactive Click-any-Line Code Breakdown -->
        <div v-else-if="activeTab === 'lines'" key="lines" class="tab-body">
          <div class="surface-card pad-box">
            <div class="section-intro">
              <h3>تحليل مثال الدرس سطراً بسطر</h3>
              <p>اضغط على أي سطر في المثال لتفكيك الكلمات والرموز ومعرفة دورها وماذا يحدث عند تغييرها.</p>
            </div>
            <LineExplainerPanel
              :code="lesson.exampleCode"
              :language="lesson.exampleLanguage"
              :preauthored-lines="lesson.exampleLines"
            />
          </div>
          <div class="tab-next-row">
            <button type="button" class="btn btn-primary" @click="activeTab = 'try'">
              تجربة المثال في المحاكي الحي ←
            </button>
          </div>
        </div>

        <!-- Tab 3: Live Example Playground -->
        <div v-else-if="activeTab === 'try'" key="try" class="tab-body">
          <div class="surface-card pad-box">
            <div class="section-intro">
              <h3>جرّب وعدّل المثال بنفسك</h3>
              <p>عدّل القيم، شغّل الكود، أو فعّل وضع "خطوة بخطوة" لمشاهدة المتغيرات وتدفق البيانات.</p>
            </div>
            <CodeSimulator
              v-model="exampleDraft"
              :language="lesson.exampleLanguage"
              :starter-code="lesson.exampleCode"
              :draft-key="`lesson-ex-${lesson.id}`"
              :initial-step-mode="Boolean(lesson.supportsStepTrace)"
              @ran="store.markLessonTried(lesson.id)"
            />
          </div>
          <div class="tab-next-row">
            <button type="button" class="btn btn-primary" @click="activeTab = 'practice'">
              الانتقال إلى التمرين العملي والاختبار ←
            </button>
          </div>
        </div>

        <!-- Tab 4: Hands-on Behavioral Exercise + Understanding Quiz -->
        <div v-else key="practice" class="tab-body">
          <!-- Exercise -->
          <section class="surface-card pad-box" :class="{ 'celebrate-pulse': exercisePassedNow }">
            <div class="ex-head">
              <div>
                <span class="badge badge-gold">التطبيق العملي المباشر</span>
                <h3>{{ lesson.exercise.title }}</h3>
                <p>{{ lesson.exercise.prompt }}</p>
              </div>
              <div class="ex-actions">
                <button type="button" class="btn btn-sm" @click="revealNextHint">
                  <Lightbulb :size="14" />
                  تلميح ({{ hintsShown }}/{{ lesson.exercise.hints.length }})
                </button>
                <button type="button" class="btn btn-sm" @click="showSolution = !showSolution">
                  {{ showSolution ? 'إخفاء الحل' : 'عرض الحل المرجعي' }}
                </button>
              </div>
            </div>

            <div v-if="hintsShown > 0" class="hints-strip">
              <div v-for="(h, i) in lesson.exercise.hints.slice(0, hintsShown)" :key="i" class="hint-item">
                💡 {{ h }}
              </div>
            </div>

            <div v-if="showSolution" class="solution-box">
              <div class="sol-head">
                <strong>الحل المرجعي المقترح:</strong>
                <button type="button" class="btn btn-sm" @click="applySolutionToEditor">نسخ إلى المحرر</button>
              </div>
              <pre class="ltr-code"><code>{{ lesson.exercise.solutionCode }}</code></pre>
            </div>

            <CodeSimulator
              ref="exSimRef"
              v-model="exerciseDraft"
              :language="lesson.exercise.language"
              :starter-code="lesson.exercise.starterCode"
              :draft-key="`lesson-prac-${lesson.id}`"
              min-height="220px"
              @snapshot="onExerciseSnapshot"
              @ran="store.markLessonTried(lesson.id)"
            />

            <div class="verify-bar">
              <button type="button" class="btn btn-primary" @click="verifyExercise">
                <CheckCircle2 :size="16" />
                تشغيل وفحص الحل فعلياً
              </button>
            </div>

            <div v-if="evalReport" class="eval-report" :class="evalReport.allPassed ? 'is-ok' : 'is-fail'">
              <strong>{{ evalReport.summaryArabic }}</strong>
              <ul>
                <li v-for="r in evalReport.results" :key="r.id" :class="r.passed ? 'ok' : 'fail'">
                  <span>{{ r.passed ? '✓' : '✕' }} {{ r.label }}</span>
                  <small>{{ r.detail }} <em v-if="!r.passed">({{ r.hint }})</em></small>
                </li>
              </ul>
            </div>
          </section>

          <!-- Conceptual Quiz -->
          <section class="surface-card pad-box" :class="{ 'celebrate-pulse': quizPassedNow }">
            <span class="badge badge-purple">اختبار الفهم السريع</span>
            <h3>{{ lesson.quiz.prompt }}</h3>
            <pre v-if="lesson.quiz.codeSnippet" class="ltr-code quiz-code"><code>{{ lesson.quiz.codeSnippet }}</code></pre>

            <div class="quiz-options">
              <button
                v-for="opt in lesson.quiz.options || []"
                :key="opt"
                type="button"
                class="quiz-opt"
                :class="quizOptionClass(opt)"
                @click="submitQuiz(opt)"
              >
                {{ opt }}
              </button>
            </div>

            <div v-if="selectedQuizOpt" class="quiz-feedback" :class="isQuizCorrect ? 'ok' : 'fail'">
              <strong v-if="isQuizCorrect">✓ إجابة صحيحة!</strong>
              <strong v-else>✕ ليست دقيقة:</strong>
              <p>
                {{
                  isQuizCorrect
                    ? lesson.quiz.explanation
                    : lesson.quiz.wrongFeedback[selectedQuizOpt] || lesson.quiz.explanation
                }}
              </p>
            </div>
          </section>

          <!-- Next Lesson Navigation -->
          <div class="lesson-footer-nav">
            <RouterLink v-if="nextLesson" :to="`/lessons/${nextLesson.id}`" class="btn btn-primary btn-lg">
              متابعة الدرس التالي: {{ nextLesson.title }}
              <ArrowLeft :size="18" />
            </RouterLink>
            <RouterLink v-else to="/projects" class="btn btn-primary btn-lg">
              أنهيت جميع الدروس! انتقل إلى المشاريع العملية ←
            </RouterLink>
          </div>
        </div>
      </Transition>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter, RouterLink } from 'vue-router'
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Lightbulb,
  List,
  PanelRightClose,
  Sparkles
} from 'lucide-vue-next'
import CodeSimulator from '@/components/simulator/CodeSimulator.vue'
import LineExplainerPanel from '@/components/lessons/LineExplainerPanel.vue'
import { ALL_LESSONS, TRACKS_META, getLessonById, getLessonsByTrack, getNextLesson } from '@/data/curriculum'
import { getTermById } from '@/data/dictionary'
import { evaluateBehavioralChecks, type ExerciseEvaluationReport } from '@/engine/evaluator'
import type { SandboxSnapshot } from '@/engine/sandboxRunner'
import { usePlatformStore } from '@/stores/platformStore'
import { useAssistantStore } from '@/stores/assistantStore'
import { useToastStore } from '@/stores/toastStore'
import type { MasteryStatus, TechTrack } from '@/types'

const route = useRoute()
const router = useRouter()
const store = usePlatformStore()
const assistant = useAssistantStore()
const toast = useToastStore()

const showSidebar = ref(typeof window !== 'undefined' ? window.innerWidth >= 960 : true)
const activeTab = ref<'explain' | 'lines' | 'try' | 'practice'>('explain')

const lessonTabs = [
  { id: 'explain' as const, label: '1. الفكرة والشرح' },
  { id: 'lines' as const, label: '2. تحليل سطراً بسطر' },
  { id: 'try' as const, label: '3. المحاكي الحي' },
  { id: 'practice' as const, label: '4. التمرين والاختبار' }
]

const lesson = computed(() => {
  const id = String(route.params.id || store.activeLesson.id)
  return getLessonById(id) || ALL_LESSONS[0]
})

const selectedTrack = ref<TechTrack>(lesson.value.track)
const trackLessons = computed(() => getLessonsByTrack(selectedTrack.value))
const nextLesson = computed(() => getNextLesson(lesson.value.id))

const linkedTerms = computed(() =>
  lesson.value.relatedTerms
    .map((id) => getTermById(id))
    .filter((t): t is NonNullable<typeof t> => Boolean(t))
)

const exampleDraft = ref('')
const exerciseDraft = ref('')
const exSimRef = ref<InstanceType<typeof CodeSimulator> | null>(null)
const latestSnapshot = ref<SandboxSnapshot | null>(null)
const evalReport = ref<ExerciseEvaluationReport | null>(null)
const hintsShown = ref(0)
const showSolution = ref(false)
const exercisePassedNow = ref(false)

const selectedQuizOpt = ref<string | null>(null)
const quizPassedNow = ref(false)

function loadLessonState(): void {
  const l = lesson.value
  selectedTrack.value = l.track
  activeTab.value = 'explain'
  exampleDraft.value = store.getDraft(`lesson-ex-${l.id}`) ?? l.exampleCode
  exerciseDraft.value = store.getDraft(`lesson-prac-${l.id}`) ?? l.exercise.starterCode
  latestSnapshot.value = null
  evalReport.value = null
  hintsShown.value = 0
  showSolution.value = false
  exercisePassedNow.value = false
  selectedQuizOpt.value = null
  quizPassedNow.value = false
  store.markLessonVisited(l.id)
  assistant.updateContext({
    area: 'lesson',
    title: l.title,
    lessonId: l.id,
    hints: l.exercise.hints,
    prerequisiteLessonId: l.prerequisites[0]
  })
}

watch(() => route.params.id, loadLessonState, { immediate: true })

function switchTrack(): void {
  const first = getLessonsByTrack(selectedTrack.value)[0]
  if (first) router.push(`/lessons/${first.id}`)
}

function masteryText(st: MasteryStatus): string {
  const map: Record<MasteryStatus, string> = {
    not_started: 'لم يبدأ',
    in_progress: 'قيد التعلم',
    completed: 'مكتمل',
    needs_review: 'يحتاج مراجعة',
    mastered: 'مُتقن ★'
  }
  return map[st]
}

const masteryBadgeClass = computed(() => {
  const st = store.getLessonMastery(lesson.value.id)
  if (st === 'mastered') return 'badge-success'
  if (st === 'completed') return 'badge-cyan'
  if (st === 'needs_review') return 'badge-gold'
  return ''
})

function revealNextHint(): void {
  if (hintsShown.value < lesson.value.exercise.hints.length) {
    hintsShown.value++
  }
}

function applySolutionToEditor(): void {
  exerciseDraft.value = lesson.value.exercise.solutionCode
  store.saveDraft(`lesson-prac-${lesson.value.id}`, exerciseDraft.value)
}

function onExerciseSnapshot(snap: SandboxSnapshot): void {
  latestSnapshot.value = snap
}

async function verifyExercise(): Promise<void> {
  if (exSimRef.value) {
    await exSimRef.value.runCode()
  }
  // Brief wait for iframe postMessage DOM snapshot
  setTimeout(() => {
    const snap = exSimRef.value?.latestSnapshot || latestSnapshot.value
    const report = evaluateBehavioralChecks(
      exerciseDraft.value,
      lesson.value.exercise.language,
      lesson.value.exercise.checks,
      snap
    )
    evalReport.value = report
    store.recordLessonExerciseResult(lesson.value.id, report.allPassed)
    if (report.allPassed) {
      exercisePassedNow.value = true
      toast.push('أحسنت! نجح التمرين العملي', 'success', lesson.value.title)
    } else {
      toast.push('بعض المعايير لم تتحقق بعد', 'warning', 'راجع التفاصيل والتلميحات أسفل المحرر.')
    }
  }, 240)
}

const isQuizCorrect = computed(
  () => selectedQuizOpt.value !== null && selectedQuizOpt.value === lesson.value.quiz.correctAnswer
)

function submitQuiz(opt: string): void {
  selectedQuizOpt.value = opt
  const ok = opt === lesson.value.quiz.correctAnswer
  store.recordLessonQuizResult(lesson.value.id, ok)
  if (ok) {
    quizPassedNow.value = true
    toast.push('إجابة صحيحة! أحسنت الفهم', 'success')
  }
}

function quizOptionClass(opt: string): Record<string, boolean> {
  if (!selectedQuizOpt.value) return {}
  return {
    'is-correct': opt === lesson.value.quiz.correctAnswer && (selectedQuizOpt.value === opt || isQuizCorrect.value),
    'is-wrong': selectedQuizOpt.value === opt && opt !== lesson.value.quiz.correctAnswer
  }
}
</script>

<style scoped>
.lesson-workspace {
  display: grid;
  grid-template-columns: 270px minmax(0, 1fr);
  gap: 16px;
  align-items: start;
}

.lesson-workspace.sidebar-hidden {
  grid-template-columns: minmax(0, 1fr);
}

@media (max-width: 960px) {
  .lesson-workspace {
    grid-template-columns: minmax(0, 1fr);
  }
  .lessons-sidebar {
    position: static !important;
    max-height: 260px;
  }
}

.lessons-sidebar {
  position: sticky;
  top: 86px;
  max-height: calc(100vh - 110px);
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.sb-head {
  display: flex;
  gap: 6px;
  align-items: center;
}

.track-select {
  flex: 1;
  padding: 8px 10px;
  border-radius: 10px;
  background: var(--bg-main);
  border: 1px solid var(--border-subtle);
  font-size: 0.86rem;
  font-weight: 600;
}

.sb-list {
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.sb-item {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 8px 10px;
  border-radius: 10px;
  border: 1px solid transparent;
  font-size: 0.84rem;
  color: var(--text-secondary);
}

.sb-item:hover {
  background: rgba(255, 255, 255, 0.04);
  color: var(--text-primary);
}

.sb-item.active {
  background: var(--accent-soft);
  border-color: rgba(86, 139, 255, 0.35);
  color: var(--text-primary);
}

.sb-num {
  width: 24px;
  height: 24px;
  border-radius: 7px;
  display: grid;
  place-items: center;
  background: var(--bg-main);
  font-size: 0.76rem;
  font-weight: 700;
  flex-shrink: 0;
}

.sb-meta {
  flex: 1;
  min-width: 0;
}

.sb-title {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  font-weight: 600;
  line-height: 1.35;
}

.sb-meta small {
  color: var(--text-muted);
  font-size: 0.72rem;
}

.text-ok {
  color: var(--success);
  flex-shrink: 0;
}

.lesson-main {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.lesson-header {
  padding: 18px 20px 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.lh-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.lh-tags,
.lh-controls {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}

.lesson-header h1 {
  margin: 0;
  font-size: clamp(1.3rem, 2.5vw, 1.75rem);
}

.lh-objective {
  margin: 0;
  color: var(--text-secondary);
  font-size: 0.94rem;
}

.step-tabs {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
  padding-top: 6px;
  border-top: 1px solid var(--border-subtle);
}

.step-tab {
  padding: 8px 14px;
  border-radius: 10px;
  border: 1px solid var(--border-subtle);
  background: var(--bg-surface-elevated);
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--text-secondary);
  transition: all 160ms ease;
}

.step-tab.active {
  background: var(--active-pill-gradient);
  color: #090C14;
  border-color: transparent;
}

.tab-body {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.steps-cards {
  display: grid;
  gap: 12px;
}

.step-card,
.pad-box,
.comp-card,
.related-card {
  padding: 18px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.step-num {
  font-size: 0.78rem;
  font-weight: 700;
  color: var(--cyan);
}

.step-card h3 {
  margin: 0;
  font-size: 1.08rem;
}

.step-card p {
  margin: 0;
  color: var(--text-secondary);
}

.keypoint-box {
  padding: 10px 14px;
  border-radius: 10px;
  background: rgba(86, 139, 255, 0.1);
  border-inline-start: 3px solid var(--blue);
  font-size: 0.88rem;
}

.analogy-box {
  padding: 10px 14px;
  border-radius: 10px;
  background: rgba(234, 196, 92, 0.08);
  border: 1px solid rgba(234, 196, 92, 0.25);
  font-size: 0.86rem;
}

.comp-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 12px;
}

.comp-label {
  font-size: 0.82rem;
  font-weight: 700;
  color: var(--cyan);
  margin-bottom: 6px;
}

.comp-code,
.quiz-code {
  margin: 0;
  padding: 12px;
  border-radius: 10px;
  background: var(--bg-code);
  color: #e2e8f0;
  overflow-x: auto;
  font-size: 0.82rem;
}

.comp-takeaway {
  margin: 0;
  color: var(--gold);
  font-size: 0.88rem;
}

.term-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.term-chip {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 7px 12px;
  border-radius: 10px;
  border: 1px solid var(--border-subtle);
  background: var(--bg-surface-elevated);
  font-size: 0.84rem;
}

.term-chip:hover {
  border-color: var(--cyan);
}

.section-intro h3 { margin: 0 0 4px; }
.section-intro p { margin: 0; color: var(--text-secondary); font-size: 0.88rem; }

.ex-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
  flex-wrap: wrap;
}

.ex-head h3 { margin: 6px 0 4px; }
.ex-head p { margin: 0; color: var(--text-secondary); }

.ex-actions {
  display: flex;
  gap: 8px;
}

.hints-strip {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.hint-item {
  padding: 8px 12px;
  border-radius: 10px;
  background: rgba(234, 196, 92, 0.1);
  border: 1px solid rgba(234, 196, 92, 0.28);
  font-size: 0.85rem;
}

.solution-box {
  padding: 12px;
  border-radius: 12px;
  background: var(--bg-code);
  border: 1px solid var(--border-subtle);
}

.sol-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.solution-box pre {
  margin: 0;
  color: #e2e8f0;
  overflow-x: auto;
  font-size: 0.8rem;
}

.verify-bar {
  display: flex;
  justify-content: flex-start;
}

.eval-report {
  padding: 12px 14px;
  border-radius: 12px;
  border: 1px solid;
}

.eval-report.is-ok {
  background: rgba(61, 220, 151, 0.1);
  border-color: rgba(61, 220, 151, 0.35);
}

.eval-report.is-fail {
  background: rgba(255, 100, 124, 0.08);
  border-color: rgba(255, 100, 124, 0.3);
}

.eval-report ul {
  margin: 8px 0 0;
  padding: 0;
  list-style: none;
  display: grid;
  gap: 6px;
}

.eval-report li {
  display: flex;
  flex-direction: column;
  font-size: 0.86rem;
}

.eval-report li.ok span { color: var(--success); font-weight: 600; }
.eval-report li.fail span { color: var(--error); font-weight: 600; }
.eval-report li small { color: var(--text-secondary); }

.quiz-options {
  display: grid;
  gap: 8px;
}

.quiz-opt {
  padding: 11px 14px;
  border-radius: 12px;
  border: 1px solid var(--border-subtle);
  background: var(--bg-surface-elevated);
  text-align: right;
  font-size: 0.9rem;
  transition: all 160ms ease;
}

.quiz-opt:hover {
  border-color: var(--border-hover);
}

.quiz-opt.is-correct {
  border-color: var(--success);
  background: rgba(61, 220, 151, 0.15);
}

.quiz-opt.is-wrong {
  border-color: var(--error);
  background: rgba(255, 100, 124, 0.14);
}

.quiz-feedback {
  padding: 12px;
  border-radius: 12px;
  font-size: 0.88rem;
}

.quiz-feedback.ok {
  background: rgba(61, 220, 151, 0.12);
  border: 1px solid rgba(61, 220, 151, 0.35);
}

.quiz-feedback.fail {
  background: rgba(255, 100, 124, 0.12);
  border: 1px solid rgba(255, 100, 124, 0.35);
}

.quiz-feedback p {
  margin: 4px 0 0;
}

.tab-next-row,
.lesson-footer-nav {
  display: flex;
  justify-content: flex-end;
}
</style>

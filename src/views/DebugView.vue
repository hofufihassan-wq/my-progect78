<template>
  <div class="debug-page">
    <header class="page-head glass-panel">
      <div>
        <h1>وضع اكتشاف الأخطاء (Debug Mode) وتحدي قراءة الكود</h1>
        <p>تعلّم قراءة رسائل الأخطاء الإنجليزية وفهمها بالعربية واكتشاف الأخطاء المنطقية والشائعة وإصلاحها عملياً.</p>
      </div>
      <div class="mode-switch">
        <button
          type="button"
          class="btn btn-sm"
          :class="{ 'btn-primary': viewMode === 'debug' }"
          @click="viewMode = 'debug'"
        >
          <Bug :size="15" />
          اصطياد الأخطاء ({{ store.debugSolvedIds.length }}/{{ DEBUG_CASES.length }})
        </button>
        <button
          type="button"
          class="btn btn-sm"
          :class="{ 'btn-primary': viewMode === 'reading' }"
          @click="viewMode = 'reading'"
        >
          <Eye :size="15" />
          تحدي قراءة الكود
        </button>
      </div>
    </header>

    <!-- Mode 1: Interactive Debug Mode -->
    <div v-if="viewMode === 'debug'" class="debug-layout">
      <aside class="surface-card cases-list">
        <h3>الحالات التدريبية</h3>
        <button
          v-for="item in DEBUG_CASES"
          :key="item.id"
          type="button"
          class="case-btn"
          :class="{
            active: activeCase.id === item.id,
            solved: store.debugSolvedIds.includes(item.id)
          }"
          @click="selectCase(item)"
        >
          <div class="cb-top">
            <span class="badge">{{ item.bugCategory }}</span>
            <CheckCircle2 v-if="store.debugSolvedIds.includes(item.id)" :size="15" class="text-ok" />
          </div>
          <span class="cb-title">{{ item.title }}</span>
        </button>
      </aside>

      <main class="surface-card pad-box debug-main">
        <div class="dm-head">
          <div>
            <span class="badge badge-error">{{ activeCase.difficulty }} · {{ activeCase.track.toUpperCase() }}</span>
            <h2>{{ activeCase.title }}</h2>
            <p>{{ activeCase.scenario }}</p>
          </div>
          <button type="button" class="btn btn-sm" @click="hintCount = Math.min(activeCase.hints.length, hintCount + 1)">
            تلميح ({{ hintCount }}/{{ activeCase.hints.length }})
          </button>
        </div>

        <!-- Original English Error + Clear Arabic Explanation -->
        <div class="error-explain-card">
          <div class="ee-top">
            <strong>رسالة الخطأ الأصلية:</strong>
            <code class="ltr-code raw-err">{{ activeCase.englishError }}</code>
          </div>
          <p class="ee-ar">{{ activeCase.arabicErrorExplanation }}</p>
        </div>

        <div v-if="hintCount > 0" class="hints-list">
          <div v-for="(h, i) in activeCase.hints.slice(0, hintCount)" :key="i" class="hint-chip">💡 {{ h }}</div>
        </div>

        <CodeSimulator
          ref="dbgSimRef"
          v-model="debugCode"
          :language="activeCase.language"
          :starter-code="activeCase.brokenCode"
          :draft-key="`dbg-${activeCase.id}`"
          :initial-step-mode="activeCase.language === 'javascript'"
        />

        <div class="dm-actions">
          <button type="button" class="btn btn-primary" @click="verifyDebugFix">
            <CheckCircle2 :size="16" />
            فحص الإصلاح الآن
          </button>
          <button type="button" class="btn" @click="showFix = !showFix">
            {{ showFix ? 'إخفاء الحل النموذجي' : 'عرض الإصلاح النموذجي' }}
          </button>
        </div>

        <pre v-if="showFix" class="ltr-code fix-preview"><code>{{ activeCase.fixedCode }}</code></pre>

        <div v-if="evalReport" class="eval-box" :class="evalReport.allPassed ? 'ok' : 'fail'">
          <strong>{{ evalReport.summaryArabic }}</strong>
          <ul>
            <li v-for="r in evalReport.results" :key="r.id">
              {{ r.passed ? '✓' : '✕' }} {{ r.label }} — <small>{{ r.detail }}</small>
            </li>
          </ul>
        </div>
      </main>
    </div>

    <!-- Mode 2: Code Reading Challenge -->
    <section v-else class="reading-grid">
      <article v-for="rc in readingChallenges" :key="rc.id" class="surface-card pad-box">
        <div class="rc-head">
          <span class="badge badge-purple">تحدي قراءة وفهم الكود</span>
          <h3>{{ rc.title }}</h3>
        </div>
        <pre class="ltr-code fix-preview"><code>{{ rc.code }}</code></pre>
        <p class="rc-q">{{ rc.question }}</p>
        <div class="rc-opts">
          <button
            v-for="(opt, idx) in rc.options"
            :key="idx"
            type="button"
            class="rc-opt"
            :class="{
              ok: rcAnswers[rc.id] === idx && idx === rc.correctIndex,
              fail: rcAnswers[rc.id] === idx && idx !== rc.correctIndex
            }"
            @click="rcAnswers[rc.id] = idx"
          >
            {{ opt }}
          </button>
        </div>
        <p v-if="rcAnswers[rc.id] !== undefined" class="rc-explain">
          {{ rc.explanation }}
        </p>
      </article>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { Bug, CheckCircle2, Eye } from 'lucide-vue-next'
import CodeSimulator from '@/components/simulator/CodeSimulator.vue'
import { DEBUG_CASES } from '@/data/debugCases'
import { evaluateBehavioralChecks, type ExerciseEvaluationReport } from '@/engine/evaluator'
import { usePlatformStore } from '@/stores/platformStore'
import { useToastStore } from '@/stores/toastStore'
import type { DebugCase } from '@/types'

const route = useRoute()
const store = usePlatformStore()
const toast = useToastStore()

const viewMode = ref<'debug' | 'reading'>('debug')
const activeCase = ref<DebugCase>(DEBUG_CASES[0])
const debugCode = ref('')
const hintCount = ref(0)
const showFix = ref(false)
const evalReport = ref<ExerciseEvaluationReport | null>(null)
const dbgSimRef = ref<InstanceType<typeof CodeSimulator> | null>(null)

function selectCase(c: DebugCase): void {
  activeCase.value = c
  debugCode.value = store.getDraft(`dbg-${c.id}`) ?? c.brokenCode
  hintCount.value = 0
  showFix.value = false
  evalReport.value = null
}

watch(
  () => route.query.case,
  (cid) => {
    if (typeof cid === 'string') {
      const found = DEBUG_CASES.find((d) => d.id === cid)
      if (found) selectCase(found)
    }
  },
  { immediate: true }
)

if (!debugCode.value) selectCase(DEBUG_CASES[0])

async function verifyDebugFix(): Promise<void> {
  if (dbgSimRef.value) {
    await dbgSimRef.value.runCode()
  }
  setTimeout(() => {
    const snap = dbgSimRef.value?.latestSnapshot || null
    const report = evaluateBehavioralChecks(debugCode.value, activeCase.value.language, activeCase.value.checks, snap)
    evalReport.value = report
    if (report.allPassed) {
      store.markDebugSolved(activeCase.value.id)
      toast.push('أحسنت! تم اكتشاف وإصلاح الخطأ بنجاح', 'success', activeCase.value.title)
    } else {
      toast.push('ما زال الخطأ يحتاج تصحيحاً', 'warning')
    }
  }, 240)
}

// Code Reading Challenges (Creative Feature from Section 29)
const readingChallenges = [
  {
    id: 'rc-1',
    title: 'تتبع الدالة السهمية والتصفية',
    code: `const nums = [3, 6, 9, 12];\nconst result = nums.filter(n => n > 5).map(n => n / 3);\nconsole.log(result);`,
    question: 'ما القيمة الدقيقة التي ستظهر في Console؟',
    options: ['[2, 3, 4]', '[1, 2, 3, 4]', '[6, 9, 12]', '[true, true, true]'],
    correctIndex: 0,
    explanation: 'أولاً filter تبقي [6, 9, 12] ثم map تقسم كل منها على 3 فتصبح [2, 3, 4].'
  },
  {
    id: 'rc-2',
    title: 'قراءة النطاق والـ const مع الكائنات',
    code: `const profile = { name: "ريم", level: 1 };\nfunction promote(u) {\n  return { ...u, level: u.level + 1 };\n}\nconst next = promote(profile);\nconsole.log(profile.level, next.level);`,
    question: 'ماذا سيطبع السطر الأخير؟',
    options: ['1  2', '2  2', '1  1', 'TypeError'],
    correctIndex: 0,
    explanation: 'استخدام { ...u } أنشأ نسخة جديدة في next وبقيت profile.level تساوي 1 دون تعديل!'
  },
  {
    id: 'rc-3',
    title: 'فهم القيم المحسوبة في Vue 3',
    code: `const items = ref([{ done: true }, { done: false }]);\nconst left = computed(() => items.value.filter(x => !x.done).length);\nitems.value[1].done = true;`,
    question: 'كم تصبح قيمة {{ left }} في القالب بعد السطر الثالث؟',
    options: ['0', '1', '2', 'undefined'],
    correctIndex: 0,
    explanation: 'بما أن left خاصية computed وتغيرت done للعنصر الثاني إلى true، يُعاد حسابها تلقائياً فتصبح 0.'
  }
]

const rcAnswers = ref<Record<string, number>>({})
</script>

<style scoped>
.debug-page {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.page-head {
  padding: 18px 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.page-head h1 { margin: 0 0 4px; font-size: 1.45rem; }
.page-head p { margin: 0; color: var(--text-secondary); font-size: 0.9rem; }

.mode-switch {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.debug-layout {
  display: grid;
  grid-template-columns: 270px minmax(0, 1fr);
  gap: 14px;
  align-items: start;
}

@media (max-width: 960px) {
  .debug-layout { grid-template-columns: minmax(0, 1fr); }
}

.cases-list {
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  max-height: 700px;
  overflow-y: auto;
}

.cases-list h3 { margin: 0 0 4px; font-size: 0.96rem; }

.case-btn {
  padding: 10px;
  border-radius: 10px;
  border: 1px solid var(--border-subtle);
  background: var(--bg-surface-elevated);
  text-align: right;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.case-btn.active {
  border-color: var(--error);
  background: rgba(255, 100, 124, 0.1);
}

.cb-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.cb-title { font-size: 0.85rem; font-weight: 600; }
.text-ok { color: var(--success); }

.pad-box {
  padding: 18px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.dm-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
  flex-wrap: wrap;
}

.dm-head h2 { margin: 6px 0 4px; }
.dm-head p { margin: 0; color: var(--text-secondary); }

.error-explain-card {
  padding: 12px 14px;
  border-radius: 12px;
  background: rgba(255, 100, 124, 0.09);
  border: 1px solid rgba(255, 100, 124, 0.3);
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.ee-top {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.raw-err {
  color: var(--error);
  font-size: 0.84rem;
}

.ee-ar { margin: 0; font-size: 0.88rem; }

.hints-list { display: flex; flex-direction: column; gap: 6px; }
.hint-chip {
  padding: 8px 12px;
  border-radius: 9px;
  background: rgba(234, 196, 92, 0.12);
  font-size: 0.85rem;
}

.dm-actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.fix-preview {
  margin: 0;
  padding: 12px;
  border-radius: 10px;
  background: var(--bg-code);
  color: #e2e8f0;
  overflow-x: auto;
  font-size: 0.82rem;
}

.eval-box {
  padding: 12px;
  border-radius: 12px;
  border: 1px solid;
}
.eval-box.ok { border-color: var(--success); background: rgba(61, 220, 151, 0.1); }
.eval-box.fail { border-color: var(--error); background: rgba(255, 100, 124, 0.1); }
.eval-box ul { margin: 6px 0 0; padding-inline-start: 18px; font-size: 0.85rem; }

.reading-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 14px;
}

.rc-head h3 { margin: 6px 0 0; }
.rc-q { margin: 0; font-weight: 600; }
.rc-opts { display: flex; flex-direction: column; gap: 6px; }
.rc-opt {
  padding: 9px 12px;
  border-radius: 10px;
  border: 1px solid var(--border-subtle);
  background: var(--bg-surface-elevated);
  text-align: left;
  direction: ltr;
  font-family: var(--editor-font-family);
}
.rc-opt.ok { border-color: var(--success); background: rgba(61, 220, 151, 0.14); }
.rc-opt.fail { border-color: var(--error); background: rgba(255, 100, 124, 0.14); }
.rc-explain { margin: 0; font-size: 0.85rem; color: var(--cyan); }
</style>

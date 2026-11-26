<template>
  <div class="thinking-page">
    <header class="page-head glass-panel">
      <div>
        <h1>التدريب على التفكير البرمجي (من الفكرة إلى الكود)</h1>
        <p>لا تبدأ بكتابة الكود عشوائياً؛ حلّل المشكلة، رتّب الخوارزمية بصرياً، اختر الأداة المناسبة، ثم طبّق.</p>
      </div>
      <div class="challenge-pills">
        <button
          v-for="ch in THINKING_CHALLENGES"
          :key="ch.id"
          type="button"
          class="btn btn-sm"
          :class="{ 'btn-primary': activeChallenge.id === ch.id }"
          @click="selectChallenge(ch)"
        >
          {{ ch.title }}
          <span v-if="store.thinkingSolvedIds.includes(ch.id)">✓</span>
        </button>
      </div>
    </header>

    <div class="thinking-grid">
      <!-- Problem Statement + Visual Idea->Algorithm->Code Flowchart -->
      <section class="surface-card pad-box">
        <div class="problem-banner">
          <span class="badge badge-gold">المشكلة المطلوبة</span>
          <h2>{{ activeChallenge.title }}</h2>
          <p>{{ activeChallenge.problemStatement }}</p>
        </div>

        <!-- Visual Flowchart showing Idea -> Breakdown -> Algorithm -> Code -->
        <div class="flowchart" aria-label="مخطط التفكير البرمجي">
          <div class="flow-node done">1. الفكرة والمتطلب</div>
          <span class="flow-arrow">←</span>
          <div class="flow-node" :class="{ done: allAnalysisDone }">2. تحليل البيانات</div>
          <span class="flow-arrow">←</span>
          <div class="flow-node" :class="{ done: algorithmCorrect }">3. خطوات الخوارزمية</div>
          <span class="flow-arrow">←</span>
          <div class="flow-node" :class="{ done: toolCorrect }">4. اختيار الأداة</div>
          <span class="flow-arrow">←</span>
          <div class="flow-node" :class="{ done: codePassed }">5. الكود الفعلي</div>
        </div>

        <!-- Stage 1: Problem Analysis Guiding Questions -->
        <div class="step-section">
          <h3>المرحلة 1: تحليل المشكلة</h3>
          <div v-for="(q, qIdx) in activeChallenge.analysisQuestions" :key="qIdx" class="q-card">
            <p class="q-title">{{ q.question }}</p>
            <div class="q-opts">
              <button
                v-for="(opt, oIdx) in q.options"
                :key="oIdx"
                type="button"
                class="opt-btn"
                :class="{
                  ok: analysisAnswers[qIdx] === oIdx && oIdx === q.correctIndex,
                  fail: analysisAnswers[qIdx] === oIdx && oIdx !== q.correctIndex
                }"
                @click="analysisAnswers[qIdx] = oIdx"
              >
                {{ opt }}
              </button>
            </div>
            <p v-if="analysisAnswers[qIdx] === q.correctIndex" class="fb-ok">✓ {{ q.feedback }}</p>
          </div>
        </div>

        <!-- Stage 2: Order Algorithm Steps -->
        <div class="step-section">
          <div class="sec-row">
            <h3>المرحلة 2: رتّب خطوات الحل المنطقي بالترتيب الصحيح</h3>
            <button type="button" class="btn btn-sm" @click="checkAlgorithmOrder">تحقق من الترتيب</button>
          </div>
          <div class="order-list">
            <div v-for="(stepText, idx) in userOrder" :key="stepText" class="order-item">
              <span class="order-num">{{ idx + 1 }}</span>
              <span class="order-text">{{ stepText }}</span>
              <div class="order-btns">
                <button type="button" class="btn btn-ghost btn-sm" :disabled="idx === 0" @click="moveStep(idx, -1)">↑</button>
                <button type="button" class="btn btn-ghost btn-sm" :disabled="idx === userOrder.length - 1" @click="moveStep(idx, 1)">↓</button>
              </div>
            </div>
          </div>
          <p v-if="orderChecked" :class="algorithmCorrect ? 'fb-ok' : 'fb-fail'">
            {{ algorithmCorrect ? '✓ ترتيب خوارزمي منطقي ممتاز!' : '✕ أعد مراجعة التسلسل: من المدخلات أولاً إلى تحديث الواجهة أخيراً.' }}
          </p>
        </div>

        <!-- Stage 3: Choose Right JS Tool -->
        <div class="step-section">
          <h3>المرحلة 3: اختيار الأداة البرمجية</h3>
          <p>{{ activeChallenge.toolDecision.prompt }}</p>
          <div class="q-opts">
            <button
              v-for="(opt, idx) in activeChallenge.toolDecision.options"
              :key="idx"
              type="button"
              class="opt-btn ltr-code"
              :class="{
                ok: toolChoice === idx && idx === activeChallenge.toolDecision.correctIndex,
                fail: toolChoice === idx && idx !== activeChallenge.toolDecision.correctIndex
              }"
              @click="toolChoice = idx"
            >
              {{ opt }}
            </button>
          </div>
          <p v-if="toolCorrect" class="fb-ok">✓ {{ activeChallenge.toolDecision.reason }}</p>
        </div>
      </section>

      <!-- Stage 4: Apply the Code -->
      <section class="surface-card pad-box">
        <div class="sec-row">
          <div>
            <span class="badge badge-success">المرحلة 4: التطبيق البرمجي</span>
            <h3>طبّق الخوارزمية التي صممتها</h3>
          </div>
          <button type="button" class="btn btn-primary btn-sm" @click="verifyThinkingCode">
            تحقق من التطبيق الفعلي
          </button>
        </div>

        <CodeSimulator
          ref="thinkSimRef"
          v-model="thinkCode"
          language="javascript"
          :starter-code="activeChallenge.starterCode"
          :draft-key="`think-${activeChallenge.id}`"
          :initial-step-mode="true"
        />

        <div v-if="evalReport" class="eval-box" :class="evalReport.allPassed ? 'ok' : 'fail'">
          <strong>{{ evalReport.summaryArabic }}</strong>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import CodeSimulator from '@/components/simulator/CodeSimulator.vue'
import { THINKING_CHALLENGES } from '@/data/thinkingChallenges'
import { evaluateBehavioralChecks, type ExerciseEvaluationReport } from '@/engine/evaluator'
import { usePlatformStore } from '@/stores/platformStore'
import { useToastStore } from '@/stores/toastStore'
import type { ThinkingChallenge } from '@/types'

const store = usePlatformStore()
const toast = useToastStore()

const activeChallenge = ref<ThinkingChallenge>(THINKING_CHALLENGES[0])
const analysisAnswers = ref<Record<number, number>>({})
const userOrder = ref<string[]>([])
const orderChecked = ref(false)
const toolChoice = ref<number | null>(null)
const thinkCode = ref('')
const codePassed = ref(false)
const evalReport = ref<ExerciseEvaluationReport | null>(null)
const thinkSimRef = ref<InstanceType<typeof CodeSimulator> | null>(null)

function shuffleCopy(arr: string[]): string[] {
  const copy = [...arr]
  if (copy.length >= 2) {
    const first = copy.shift()!
    copy.push(first)
  }
  return copy
}

function selectChallenge(ch: ThinkingChallenge): void {
  activeChallenge.value = ch
  analysisAnswers.value = {}
  userOrder.value = shuffleCopy(ch.algorithmStepsCorrect)
  orderChecked.value = false
  toolChoice.value = null
  thinkCode.value = store.getDraft(`think-${ch.id}`) ?? ch.starterCode
  codePassed.value = store.thinkingSolvedIds.includes(ch.id)
  evalReport.value = null
}

watch(activeChallenge, () => {}, { immediate: false })
selectChallenge(THINKING_CHALLENGES[0])

const allAnalysisDone = computed(() =>
  activeChallenge.value.analysisQuestions.every((q, idx) => analysisAnswers.value[idx] === q.correctIndex)
)

const algorithmCorrect = computed(() =>
  userOrder.value.every((step, i) => step === activeChallenge.value.algorithmStepsCorrect[i])
)

const toolCorrect = computed(() => toolChoice.value === activeChallenge.value.toolDecision.correctIndex)

function moveStep(idx: number, dir: -1 | 1): void {
  const target = idx + dir
  if (target < 0 || target >= userOrder.value.length) return
  const arr = [...userOrder.value]
  ;[arr[idx], arr[target]] = [arr[target], arr[idx]]
  userOrder.value = arr
  orderChecked.value = false
}

function checkAlgorithmOrder(): void {
  orderChecked.value = true
}

async function verifyThinkingCode(): Promise<void> {
  if (thinkSimRef.value) {
    await thinkSimRef.value.runCode()
  }
  setTimeout(() => {
    const snap = thinkSimRef.value?.latestSnapshot || null
    const report = evaluateBehavioralChecks(thinkCode.value, 'javascript', activeChallenge.value.checks, snap)
    evalReport.value = report
    if (report.allPassed) {
      codePassed.value = true
      store.markThinkingSolved(activeChallenge.value.id)
      toast.push('رائع! حولت الفكرة إلى كود صحيح', 'success')
    } else {
      toast.push('تحقق من خطوات الخوارزمية والتطبيق', 'warning')
    }
  }, 200)
}
</script>

<style scoped>
.thinking-page {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.page-head {
  padding: 18px 20px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.page-head h1 { margin: 0 0 4px; font-size: 1.45rem; }
.page-head p { margin: 0; color: var(--text-secondary); font-size: 0.9rem; }

.challenge-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.thinking-grid {
  display: grid;
  gap: 14px;
}

.pad-box {
  padding: 18px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.problem-banner h2 { margin: 6px 0 4px; font-size: 1.25rem; }
.problem-banner p { margin: 0; color: var(--text-secondary); }

.flowchart {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  padding: 12px;
  border-radius: 14px;
  background: var(--bg-main);
  border: 1px solid var(--border-subtle);
}

.flow-node {
  padding: 6px 12px;
  border-radius: 99px;
  border: 1px solid var(--border-subtle);
  background: var(--bg-surface);
  font-size: 0.8rem;
  color: var(--text-secondary);
}

.flow-node.done {
  border-color: var(--success);
  background: rgba(61, 220, 151, 0.14);
  color: var(--success);
  font-weight: 700;
}

.flow-arrow { color: var(--text-muted); }

.step-section {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding-top: 10px;
  border-top: 1px solid var(--border-subtle);
}

.step-section h3 { margin: 0; font-size: 1.02rem; }

.sec-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.q-card {
  padding: 12px;
  border-radius: 12px;
  background: var(--bg-surface-elevated);
  border: 1px solid var(--border-subtle);
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.q-title { margin: 0; font-weight: 600; }

.q-opts {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.opt-btn {
  padding: 9px 12px;
  border-radius: 10px;
  border: 1px solid var(--border-subtle);
  background: var(--bg-main);
  text-align: right;
  font-size: 0.86rem;
}

.opt-btn.ok { border-color: var(--success); background: rgba(61, 220, 151, 0.14); }
.opt-btn.fail { border-color: var(--error); background: rgba(255, 100, 124, 0.14); }

.fb-ok { margin: 0; color: var(--success); font-size: 0.84rem; }
.fb-fail { margin: 0; color: var(--error); font-size: 0.84rem; }

.order-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.order-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 9px 12px;
  border-radius: 10px;
  background: var(--bg-surface-elevated);
  border: 1px solid var(--border-subtle);
}

.order-num {
  width: 24px;
  height: 24px;
  border-radius: 7px;
  display: grid;
  place-items: center;
  background: var(--bg-main);
  font-weight: 700;
  font-size: 0.8rem;
}

.order-text { flex: 1; font-size: 0.88rem; }

.eval-box {
  padding: 12px;
  border-radius: 12px;
  border: 1px solid;
}
.eval-box.ok { border-color: var(--success); background: rgba(61, 220, 151, 0.1); }
.eval-box.fail { border-color: var(--error); background: rgba(255, 100, 124, 0.1); }
</style>

<template>
  <div class="projects-page">
    <header class="page-head glass-panel">
      <div>
        <h1>نظام المشاريع العملية</h1>
        <p>تعلّم أثناء بناء مشاريع حقيقية من الصفر؛ اختر مشروع إدارة المهام (18 محطة متدرجة) أو مشاريع تطبيقية أخرى.</p>
      </div>
      <div class="head-controls">
        <button
          type="button"
          class="btn btn-sm"
          :class="{ 'btn-primary': scratchMode }"
          @click="scratchMode = !scratchMode"
        >
          {{ scratchMode ? 'وضع البناء من الصفر (مفعّل): حلول مخفية' : 'وضع البناء من الصفر (Build From Scratch)' }}
        </button>
      </div>
    </header>

    <!-- Project Selector Cards -->
    <div class="projects-grid">
      <button
        v-for="proj in ALL_PROJECTS"
        :key="proj.id"
        type="button"
        class="proj-card surface-card"
        :class="{ active: activeProject.id === proj.id }"
        @click="selectProject(proj)"
      >
        <div class="pc-top">
          <span class="badge badge-cyan">{{ proj.level }}</span>
          <span class="tabular-nums">{{ completedCount(proj.id) }} من {{ proj.stages.length }} محطة</span>
        </div>
        <h3>{{ proj.title }}</h3>
        <p>{{ proj.subtitle }}</p>
      </button>
    </div>

    <!-- Active Project Workspace -->
    <div v-if="activeStage" class="proj-workspace">
      <!-- Stages Timeline Sidebar -->
      <aside class="stages-sidebar surface-card">
        <h3>محطات {{ activeProject.title }}</h3>
        <div class="stages-list">
          <button
            v-for="st in activeProject.stages"
            :key="st.id"
            type="button"
            class="stage-btn"
            :class="{
              active: activeStage.id === st.id,
              done: isStageDone(activeProject.id, st.id)
            }"
            @click="selectStage(st)"
          >
            <CheckCircle2 v-if="isStageDone(activeProject.id, st.id)" :size="15" class="text-ok" />
            <Circle v-else :size="15" class="text-muted" />
            <span>{{ st.title }}</span>
          </button>
        </div>
      </aside>

      <!-- Stage Main Workbench -->
      <main class="stage-main">
        <section class="surface-card pad-box">
          <div class="st-head">
            <div>
              <span class="badge badge-purple">{{ activeStage.conceptFocus }}</span>
              <h2>{{ activeStage.title }}</h2>
            </div>
            <div v-if="!scratchMode" class="st-actions">
              <button type="button" class="btn btn-sm" @click="showRef = !showRef">
                {{ showRef ? 'إخفاء الحل المرجعي' : 'معاينة الحل المرجعي' }}
              </button>
            </div>
          </div>

          <div class="why-grid">
            <div class="why-box">
              <strong>لماذا نستخدم هذا المفهوم هنا؟</strong>
              <p>{{ activeStage.whyHere }}</p>
            </div>
            <div class="why-box">
              <strong>كيف استفاد المشروع؟</strong>
              <p>{{ activeStage.projectBenefit }}</p>
            </div>
            <div v-if="activeStage.previousSummary" class="why-box evolution">
              <strong>التطور عن المحطة السابقة:</strong>
              <p>{{ activeStage.previousSummary }}</p>
            </div>
          </div>

          <div v-if="showRef && !scratchMode" class="ref-box">
            <div class="ref-head">
              <strong>الكود المرجعي للمحطة:</strong>
              <button type="button" class="btn btn-sm" @click="stageCode = activeStage.referenceCode">تطبيق في المحرر</button>
            </div>
            <pre class="ltr-code"><code>{{ activeStage.referenceCode }}</code></pre>
          </div>

          <CodeSimulator
            ref="projSimRef"
            v-model="stageCode"
            :language="activeStage.language"
            :starter-code="activeStage.starterCode"
            :draft-key="`proj-${activeProject.id}-${activeStage.id}`"
          />

          <div class="hints-bar">
            <button type="button" class="btn btn-sm" @click="hintIdx = Math.min(activeStage.hints.length, hintIdx + 1)">
              كشف تلميح ({{ hintIdx }}/{{ activeStage.hints.length }})
            </button>
            <div v-for="(h, i) in activeStage.hints.slice(0, hintIdx)" :key="i" class="hint-chip">💡 {{ h }}</div>
          </div>

          <!-- Self-Explanation Check (Section 18: able to explain code to another person!) -->
          <div class="reflect-box">
            <label :for="`reflect-${activeStage.id}`">
              <strong>اشرح ما كتبته لنفسك بكلماتك ({{ activeStage.selfExplainPrompt }}):</strong>
            </label>
            <textarea
              :id="`reflect-${activeStage.id}`"
              v-model="reflection"
              rows="2"
              placeholder="اكتب شرحاً موجزاً يثبت فهمك لدور هذا الكود في المشروع..."
            ></textarea>
          </div>

          <div class="stage-footer">
            <button type="button" class="btn btn-primary" @click="verifyAndCompleteStage">
              <CheckCircle2 :size="16" />
              فحص وتأكيد إتمام المحطة
            </button>

            <button v-if="nextStage" type="button" class="btn" @click="selectStage(nextStage)">
              المحطة التالية: {{ nextStage.title }} ←
            </button>
          </div>

          <div v-if="evalReport" class="eval-box" :class="evalReport.allPassed ? 'ok' : 'fail'">
            <strong>{{ evalReport.summaryArabic }}</strong>
            <ul>
              <li v-for="r in evalReport.results" :key="r.id">
                {{ r.passed ? '✓' : '✕' }} {{ r.label }} — <small>{{ r.detail }}</small>
              </li>
            </ul>
          </div>
        </section>
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { CheckCircle2, Circle } from 'lucide-vue-next'
import CodeSimulator from '@/components/simulator/CodeSimulator.vue'
import { ALL_PROJECTS } from '@/data/projects'
import { evaluateBehavioralChecks, type ExerciseEvaluationReport } from '@/engine/evaluator'
import { usePlatformStore } from '@/stores/platformStore'
import { useToastStore } from '@/stores/toastStore'
import type { ProjectDefinition, ProjectStage } from '@/types'

const route = useRoute()
const store = usePlatformStore()
const toast = useToastStore()

const scratchMode = ref(false)
const activeProject = ref<ProjectDefinition>(ALL_PROJECTS[0])
const activeStage = ref<ProjectStage>(ALL_PROJECTS[0].stages[0])
const stageCode = ref('')
const reflection = ref('')
const showRef = ref(false)
const hintIdx = ref(0)
const evalReport = ref<ExerciseEvaluationReport | null>(null)
const projSimRef = ref<InstanceType<typeof CodeSimulator> | null>(null)

watch(
  () => route.query.project,
  (pid) => {
    if (typeof pid === 'string') {
      const found = ALL_PROJECTS.find((p) => p.id === pid)
      if (found) selectProject(found)
    }
  },
  { immediate: true }
)

function loadStage(): void {
  const st = activeStage.value
  const draft = store.getDraft(`proj-${activeProject.value.id}-${st.id}`)
  stageCode.value = draft ?? (scratchMode.value ? '' : st.starterCode)
  reflection.value = store.projectExplanations[st.id] || ''
  showRef.value = false
  hintIdx.value = 0
  evalReport.value = null
}

watch(activeStage, loadStage, { immediate: true })

function selectProject(proj: ProjectDefinition): void {
  activeProject.value = proj
  activeStage.value = proj.stages[0]
}

function selectStage(st: ProjectStage): void {
  activeStage.value = st
}

function completedCount(projectId: string): number {
  return (store.projectStagesCompleted[projectId] || []).length
}

function isStageDone(projectId: string, stageId: string): boolean {
  return (store.projectStagesCompleted[projectId] || []).includes(stageId)
}

const nextStage = computed(() => {
  const list = activeProject.value.stages
  const idx = list.findIndex((s) => s.id === activeStage.value.id)
  return idx >= 0 && idx + 1 < list.length ? list[idx + 1] : null
})

async function verifyAndCompleteStage(): Promise<void> {
  if (projSimRef.value) {
    await projSimRef.value.runCode()
  }
  setTimeout(() => {
    const snap = projSimRef.value?.latestSnapshot || null
    const report = evaluateBehavioralChecks(stageCode.value, activeStage.value.language, activeStage.value.checks, snap)
    evalReport.value = report
    if (report.allPassed) {
      store.completeProjectStage(activeProject.value.id, activeStage.value.id, reflection.value)
      toast.push('تم اجتياز المحطة بنجاح!', 'success', activeStage.value.title)
    } else {
      toast.push('راجع المعايير أسفل المحطة', 'warning')
    }
  }, 240)
}
</script>

<style scoped>
.projects-page {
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

.projects-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 12px;
}

.proj-card {
  padding: 14px;
  text-align: right;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.proj-card.active {
  border-color: var(--cyan);
  background: var(--accent-soft);
}

.pc-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.8rem;
  color: var(--text-secondary);
}

.proj-card h3 { margin: 4px 0 2px; font-size: 0.98rem; }
.proj-card p { margin: 0; font-size: 0.8rem; color: var(--text-secondary); }

.proj-workspace {
  display: grid;
  grid-template-columns: 280px minmax(0, 1fr);
  gap: 14px;
  align-items: start;
}

@media (max-width: 960px) {
  .proj-workspace {
    grid-template-columns: minmax(0, 1fr);
  }
}

.stages-sidebar {
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  max-height: 700px;
}

.stages-sidebar h3 { margin: 0; font-size: 0.96rem; }

.stages-list {
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.stage-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 10px;
  border-radius: 10px;
  border: 1px solid transparent;
  background: transparent;
  text-align: right;
  font-size: 0.82rem;
  color: var(--text-secondary);
}

.stage-btn.active {
  background: var(--accent-soft);
  border-color: rgba(86, 139, 255, 0.36);
  color: var(--text-primary);
  font-weight: 600;
}

.stage-btn.done { color: var(--text-primary); }
.text-ok { color: var(--success); flex-shrink: 0; }
.text-muted { color: var(--text-muted); flex-shrink: 0; }

.pad-box {
  padding: 18px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.st-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 10px;
  flex-wrap: wrap;
}

.st-head h2 { margin: 6px 0 0; font-size: 1.25rem; }

.why-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 10px;
}

.why-box {
  padding: 12px;
  border-radius: 12px;
  background: var(--bg-surface-elevated);
  border: 1px solid var(--border-subtle);
}

.why-box strong { font-size: 0.82rem; color: var(--cyan); }
.why-box p { margin: 4px 0 0; font-size: 0.85rem; color: var(--text-secondary); }
.why-box.evolution { border-color: rgba(154, 120, 255, 0.3); }

.ref-box {
  padding: 12px;
  border-radius: 12px;
  background: var(--bg-code);
  border: 1px solid var(--border-subtle);
}

.ref-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.ref-box pre {
  margin: 0;
  color: #e2e8f0;
  overflow-x: auto;
  font-size: 0.8rem;
}

.hints-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.hint-chip {
  padding: 6px 10px;
  border-radius: 8px;
  background: rgba(234, 196, 92, 0.12);
  font-size: 0.82rem;
}

.reflect-box {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.reflect-box textarea {
  padding: 10px;
  border-radius: 10px;
  border: 1px solid var(--border-subtle);
  background: var(--bg-main);
  resize: vertical;
}

.stage-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.eval-box {
  padding: 12px;
  border-radius: 12px;
  border: 1px solid;
}

.eval-box.ok { border-color: var(--success); background: rgba(61, 220, 151, 0.1); }
.eval-box.fail { border-color: var(--error); background: rgba(255, 100, 124, 0.1); }
.eval-box ul { margin: 8px 0 0; padding-inline-start: 18px; font-size: 0.85rem; }
</style>

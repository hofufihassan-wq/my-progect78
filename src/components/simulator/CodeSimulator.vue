<template>
  <div class="simulator-root" :class="{ 'is-fullscreen': isFullscreen }">
    <!-- Unified Simulator Toolbar -->
    <div class="sim-toolbar">
      <div class="toolbar-right">
        <span class="badge" :class="langBadgeClass">{{ language.toUpperCase() }}</span>
        <span v-if="draftKey" class="save-pill" :class="`st-${store.saveStatus}`">
          {{ store.saveStatus === 'saving' ? 'جاري الحفظ...' : 'محفوظ تلقائياً ✓' }}
        </span>
        <span class="status-pill" :class="`run-${runState}`">
          <span class="status-dot"></span>
          {{ statusText }}
        </span>
      </div>

      <div class="toolbar-actions">
        <button
          v-if="language === 'javascript'"
          type="button"
          class="btn btn-sm"
          :class="{ 'btn-primary': stepMode }"
          @click="toggleStepMode"
        >
          <Footprints :size="15" />
          خطوة بخطوة
        </button>

        <button type="button" class="btn btn-ghost btn-sm" title="بحث في الكود (Ctrl+F)" @click="editorRef?.triggerSearch()">
          <Search :size="15" />
        </button>
        <button type="button" class="btn btn-ghost btn-sm" title="تراجع" @click="editorRef?.triggerUndo()">
          <Undo2 :size="15" />
        </button>
        <button type="button" class="btn btn-ghost btn-sm" title="إعادة" @click="editorRef?.triggerRedo()">
          <Redo2 :size="15" />
        </button>

        <button type="button" class="btn btn-sm" @click="copyCode">
          <Check v-if="copied" :size="15" class="text-ok" />
          <Copy v-else :size="15" />
          {{ copied ? 'تم النسخ' : 'نسخ' }}
        </button>

        <button type="button" class="btn btn-sm" @click="resetToStarter">
          <RotateCcw :size="15" />
          إعادة ضبط
        </button>

        <button
          v-if="runState === 'running'"
          type="button"
          class="btn btn-danger btn-sm"
          @click="stopExecution"
        >
          <Square :size="14" />
          إيقاف
        </button>

        <button type="button" class="btn btn-primary btn-sm" @click="runCode">
          <Play :size="15" />
          تشغيل
        </button>

        <button
          type="button"
          class="btn btn-ghost btn-sm"
          :title="isFullscreen ? 'إنهاء ملء الشاشة' : 'ملء الشاشة'"
          @click="isFullscreen = !isFullscreen"
        >
          <Minimize2 v-if="isFullscreen" :size="15" />
          <Maximize2 v-else :size="15" />
        </button>
      </div>
    </div>

    <!-- Mobile Pane Switcher -->
    <div class="mobile-tabs">
      <button type="button" class="m-tab" :class="{ active: mobilePane === 'code' }" @click="mobilePane = 'code'">
        محرر الكود
      </button>
      <button type="button" class="m-tab" :class="{ active: mobilePane === 'output' }" @click="mobilePane = 'output'">
        المعاينة و Console
      </button>
      <button
        v-if="stepMode"
        type="button"
        class="m-tab"
        :class="{ active: mobilePane === 'trace' }"
        @click="mobilePane = 'trace'"
      >
        تتبع المتغيرات
      </button>
    </div>

    <!-- Main Adaptive Split Workspace -->
    <div
      ref="gridRef"
      class="sim-workspace"
      :class="[`mobile-show-${mobilePane}`]"
      :style="desktopSplitStyle"
    >
      <!-- Pane 1: Editor (LTR) -->
      <section class="sim-pane editor-pane">
        <CodeEditor
          ref="editorRef"
          :model-value="code"
          :language="language"
          :show-line-numbers="store.settings.showLineNumbers"
          :active-line="activeStepLine"
          :min-height="minHeight"
          @update:model-value="onCodeChange"
          @run="runCode"
        />

        <!-- Step-by-Step Controls Strip when Step Mode is active -->
        <div v-if="stepMode" class="step-controls-bar">
          <div class="step-btns">
            <button type="button" class="btn btn-sm" :disabled="currentStepIdx <= 0" @click="prevStep">
              <SkipBack :size="14" />
              السابق
            </button>
            <button
              type="button"
              class="btn btn-primary btn-sm"
              :disabled="!traceData?.steps.length"
              @click="toggleAutoPlay"
            >
              <Pause v-if="isPlayingSteps" :size="14" />
              <Play v-else :size="14" />
              {{ isPlayingSteps ? 'إيقاف مؤقت' : 'تشغيل متتابع' }}
            </button>
            <button
              type="button"
              class="btn btn-sm"
              :disabled="!traceData || currentStepIdx >= traceData.steps.length - 1"
              @click="nextStep"
            >
              التالي
              <SkipForward :size="14" />
            </button>
          </div>

          <div class="step-meta">
            <span v-if="traceData?.steps.length" class="tabular-nums">
              خطوة {{ currentStepIdx + 1 }} / {{ traceData.steps.length }}
            </span>
            <label class="speed-select">
              <span>السرعة:</span>
              <select v-model="speed" aria-label="سرعة التنفيذ خطوة بخطوة">
                <option value="slow">بطيء</option>
                <option value="normal">متوسط</option>
                <option value="fast">سريع</option>
              </select>
            </label>
          </div>
        </div>
      </section>

      <!-- Desktop Resizer Handle -->
      <div
        class="split-resizer"
        role="separator"
        aria-orientation="vertical"
        aria-label="تعديل حجم اللوحتين"
        tabindex="0"
        @pointerdown="startResize"
        @keydown.left.prevent="adjustRatio(5)"
        @keydown.right.prevent="adjustRatio(-5)"
      >
        <div class="resizer-grip"></div>
      </div>

      <!-- Pane 2: Preview + Console + Step Trace State -->
      <section class="sim-pane output-pane">
        <!-- Step Trace Variables & Data Flow View -->
        <div v-if="stepMode" class="trace-inspector">
          <div v-if="traceData && !traceData.supported" class="trace-notice">
            <strong>ملاحظة حول التتبع:</strong>
            <p>{{ traceData.unsupportedReason }}</p>
            <small>التنفيذ المعزول أدناه يعرض النتيجة الحقيقية الكاملة.</small>
          </div>

          <div v-else-if="traceData?.error" class="error-banner">
            <strong>{{ translateRuntimeError(traceData.error.raw).arabicTitle }}</strong>
            <code class="ltr-code">{{ traceData.error.raw }}</code>
            <p>{{ traceData.error.arabicExplanation }}</p>
          </div>

          <template v-else-if="activeStep">
            <div class="step-summary-bar">
              <div class="summary-left">
                <span class="badge badge-blue">سطر {{ activeStep.line }}</span>
                <span class="summary-text">{{ activeStep.statementSummary }}</span>
              </div>
              <div class="summary-badges">
                <span v-if="activeStep.loopIteration" class="badge badge-purple">
                  دورة #{{ activeStep.loopIteration }}
                </span>
                <span
                  v-if="activeStep.conditionResult !== undefined"
                  class="badge"
                  :class="activeStep.conditionResult ? 'badge-success' : 'badge-error'"
                >
                  الشرط: {{ activeStep.conditionResult ? 'true ✓' : 'false ✕' }}
                </span>
              </div>
            </div>

            <!-- Call Stack -->
            <div class="stack-strip">
              <small>مكدس التنفيذ (Call Stack):</small>
              <div class="stack-pills ltr-code">
                <span v-for="(frame, fIdx) in activeStep.callStack" :key="fIdx" class="stack-pill">
                  {{ frame }}
                </span>
              </div>
            </div>

            <!-- Live Variables Table with Before -> After -->
            <div class="vars-box">
              <div class="vars-title">حالة المتغيرات في الذاكرة:</div>
              <div v-if="activeStep.variables.length === 0" class="vars-empty">لا توجد متغيرات مهيأة بعد.</div>
              <div v-else class="vars-grid">
                <div
                  v-for="v in activeStep.variables"
                  :key="v.name"
                  class="var-card"
                  :class="{ 'value-flash is-changed': v.changed }"
                >
                  <div class="var-head ltr-code">
                    <span class="var-name">{{ v.name }}</span>
                    <span class="var-type">{{ v.type }}</span>
                  </div>
                  <div class="var-val ltr-code">
                    <span v-if="v.changed && v.previousValue !== undefined" class="prev-val">
                      {{ v.previousValue }} →
                    </span>
                    <span class="cur-val">{{ v.value }}</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Data Flow Visual Animation for Arrays & Returns -->
            <DataFlowVisualizer :event="activeStep.arrayEvent" />
          </template>
        </div>

        <!-- Sandboxed Live Output Frame -->
        <div v-if="!stepMode || showPreviewInStepMode" class="preview-box">
          <div class="box-header">
            <span>المعاينة المعزولة الحية</span>
            <small class="sandbox-badge">Sandbox آمن</small>
          </div>
          <iframe
            :key="iframeKey"
            ref="iframeRef"
            class="sandbox-frame"
            sandbox="allow-scripts"
            :srcdoc="currentSrcdoc"
            title="معاينة تنفيذ الكود المعزولة"
          ></iframe>
        </div>

        <!-- Console & Arabic Error Translator -->
        <div class="console-box">
          <div class="box-header">
            <span>سجل Console ({{ consoleLogs.length }})</span>
            <button type="button" class="btn btn-ghost btn-sm" @click="consoleLogs = []">مسح</button>
          </div>

          <div v-if="latestTranslatedError" class="error-banner">
            <div class="err-head">
              <strong>{{ latestTranslatedError.arabicTitle }}</strong>
              <button
                type="button"
                class="btn btn-sm"
                @click="assistant.openAssistant({ latestError: latestTranslatedError.original, title: 'تحليل الخطأ' })"
              >
                اشرح لي في المساعد
              </button>
            </div>
            <code class="ltr-code">{{ latestTranslatedError.original }}</code>
            <p>{{ latestTranslatedError.arabicExplanation }}</p>
            <small>💡 {{ latestTranslatedError.suggestedFix }}</small>
          </div>

          <div class="console-lines ltr-code">
            <div v-if="consoleLogs.length === 0" class="console-empty">
              لا توجد مخرجات Console بعد — اضغط "تشغيل" لتنفيذ الكود.
            </div>
            <div
              v-for="(entry, idx) in consoleLogs"
              :key="idx"
              class="console-line"
              :class="`lvl-${entry.level}`"
            >
              <span class="c-time">{{ entry.timestamp }}</span>
              <span class="c-msg">{{ entry.message }}</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import {
  Check,
  Copy,
  Footprints,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  Redo2,
  RotateCcw,
  Search,
  SkipBack,
  SkipForward,
  Square,
  Undo2
} from 'lucide-vue-next'
import CodeEditor from '@/components/editor/CodeEditor.vue'
import DataFlowVisualizer from '@/components/simulator/DataFlowVisualizer.vue'
import { buildSandboxSrcdoc, runJsInWorker, type SandboxSnapshot } from '@/engine/sandboxRunner'
import { traceJavaScriptExecution } from '@/engine/stepInterpreter'
import { translateRuntimeError } from '@/engine/errorTranslator'
import { usePlatformStore } from '@/stores/platformStore'
import { useAssistantStore } from '@/stores/assistantStore'
import { audioEngine } from '@/services/audioEngine'
import type { CodeLanguage, SandboxConsoleEntry, TraceResult } from '@/types'

const props = withDefaults(
  defineProps<{
    modelValue: string
    language: CodeLanguage
    starterCode: string
    draftKey?: string
    extraCss?: string
    extraHtml?: string
    initialStepMode?: boolean
    minHeight?: string
    autoRunOnMount?: boolean
  }>(),
  {
    initialStepMode: false,
    minHeight: '280px',
    autoRunOnMount: true
  }
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
  (e: 'snapshot', snapshot: SandboxSnapshot): void
  (e: 'ran'): void
}>()

const store = usePlatformStore()
const assistant = useAssistantStore()

const editorRef = ref<InstanceType<typeof CodeEditor> | null>(null)
const gridRef = ref<HTMLElement | null>(null)
const iframeRef = ref<HTMLIFrameElement | null>(null)

const code = ref(props.modelValue)
const stepMode = ref(props.initialStepMode && props.language === 'javascript')
const isFullscreen = ref(false)
const copied = ref(false)
const mobilePane = ref<'code' | 'output' | 'trace'>('code')
const splitPercent = ref(52)

const runState = ref<'idle' | 'running' | 'ready' | 'error' | 'stopped'>('idle')
const currentSrcdoc = ref('')
const iframeKey = ref(0)
const consoleLogs = ref<SandboxConsoleEntry[]>([])
const latestSnapshot = ref<SandboxSnapshot | null>(null)

const traceData = ref<TraceResult | null>(null)
const currentStepIdx = ref(0)
const isPlayingSteps = ref(false)
const speed = ref<'slow' | 'normal' | 'fast'>(store.settings.simulatorSpeed)

let activeRunId = ''
let activeWorkerAbort: (() => void) | null = null
let stepTimer: ReturnType<typeof setInterval> | null = null

const langBadgeClass = computed(() => {
  const map: Record<CodeLanguage, string> = {
    html: 'badge-cyan',
    css: 'badge-purple',
    javascript: 'badge-gold',
    vue: 'badge-success'
  }
  return map[props.language]
})

const statusText = computed(() => {
  switch (runState.value) {
    case 'running':
      return 'جارٍ التنفيذ...'
    case 'ready':
      return 'التشغيل مكتمل'
    case 'error':
      return 'يوجد خطأ'
    case 'stopped':
      return 'تم الإيقاف'
    default:
      return 'جاهز'
  }
})

const showPreviewInStepMode = computed(() => Boolean(traceData.value && !traceData.value.supported))

const activeStep = computed(() => {
  if (!traceData.value || !traceData.value.steps.length) return null
  return traceData.value.steps[currentStepIdx.value] || null
})

const activeStepLine = computed(() => (stepMode.value && activeStep.value ? activeStep.value.line : null))

const latestTranslatedError = computed(() => {
  if (stepMode.value && traceData.value?.error) return null
  const errSnap = latestSnapshot.value?.errorMessage
  const errTrace = traceData.value?.error?.raw
  const errLog = consoleLogs.value.find((c) => c.level === 'error')?.message
  const raw = errTrace || errSnap || errLog
  return raw ? translateRuntimeError(raw) : null
})

const desktopSplitStyle = computed(() => ({
  '--split-left': `${splitPercent.value}%`,
  '--split-right': `${100 - splitPercent.value}%`
}))

watch(
  () => props.modelValue,
  (val) => {
    if (val !== code.value) {
      code.value = val
    }
  }
)

watch(
  () => props.language,
  (lang) => {
    if (lang !== 'javascript') stepMode.value = false
  }
)

function onCodeChange(next: string): void {
  code.value = next
  emit('update:modelValue', next)
  if (props.draftKey) {
    store.saveDraft(props.draftKey, next)
  }
}

async function runCode(): Promise<void> {
  stopStepAutoPlay()
  activeWorkerAbort?.()
  activeWorkerAbort = null

  const runId = `run-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
  activeRunId = runId
  runState.value = 'running'
  consoleLogs.value = []
  emit('ran')

  if (store.settings.uiSounds) {
    audioEngine.playClick(store.settings.soundVolume)
  }

  // Step trace if JS
  if (props.language === 'javascript') {
    traceData.value = traceJavaScriptExecution(code.value)
    currentStepIdx.value = 0
  }

  // For pure JS without DOM/browser APIs, also run inside Worker for true CPU timeout isolation
  const usesDomOrApi = /\b(document|window|fetch|localStorage|XMLHttpRequest)\b/.test(code.value)
  if (props.language === 'javascript' && !usesDomOrApi) {
    const workerExec = runJsInWorker(code.value, 2200)
    activeWorkerAbort = workerExec.abort
    const res = await workerExec.promise
    if (activeRunId !== runId) return
    activeWorkerAbort = null
    consoleLogs.value = res.logs
    if (!res.ok) {
      runState.value = 'error'
      if (res.error) {
        consoleLogs.value.push({
          level: 'error',
          message: res.error,
          timestamp: new Date().toLocaleTimeString('ar-SA')
        })
      }
      const errSnap: SandboxSnapshot = {
        runId,
        status: 'error',
        console: consoleLogs.value,
        domSummary: { tags: [], htmlLength: 0, textContent: '', computedStyles: {} },
        errorMessage: res.error
      }
      latestSnapshot.value = errSnap
      emit('snapshot', errSnap)
      return
    }
  }

  // Build isolated srcdoc iframe for visual HTML/CSS/JS/Vue preview
  const srcdoc = await buildSandboxSrcdoc({
    runId,
    language: props.language,
    code: code.value,
    extraCss: props.extraCss,
    extraHtml: props.extraHtml
  })
  if (activeRunId !== runId) return
  currentSrcdoc.value = srcdoc
  iframeKey.value++
}

function stopExecution(): void {
  activeRunId = `stopped-${Date.now()}`
  activeWorkerAbort?.()
  activeWorkerAbort = null
  stopStepAutoPlay()
  currentSrcdoc.value = '<!DOCTYPE html><html lang="ar" dir="rtl"><body style="background:#0d111a;color:#a0a9ba;font-family:sans-serif;padding:16px;">تم إيقاف التنفيذ وعزل الإطار.</body></html>'
  iframeKey.value++
  runState.value = 'stopped'
}

function resetToStarter(): void {
  stopStepAutoPlay()
  code.value = props.starterCode
  emit('update:modelValue', props.starterCode)
  if (props.draftKey) store.clearDraft(props.draftKey)
  runCode()
}

async function copyCode(): Promise<void> {
  try {
    await navigator.clipboard.writeText(code.value)
    copied.value = true
    setTimeout(() => (copied.value = false), 1800)
  } catch {
    copied.value = false
  }
}

function toggleStepMode(): void {
  stepMode.value = !stepMode.value
  if (stepMode.value) {
    traceData.value = traceJavaScriptExecution(code.value)
    currentStepIdx.value = 0
    mobilePane.value = 'trace'
  } else {
    stopStepAutoPlay()
  }
}

function nextStep(): void {
  if (!traceData.value) return
  if (currentStepIdx.value < traceData.value.steps.length - 1) {
    currentStepIdx.value++
  } else {
    stopStepAutoPlay()
  }
}

function prevStep(): void {
  if (currentStepIdx.value > 0) currentStepIdx.value--
}

function stopStepAutoPlay(): void {
  if (stepTimer) {
    clearInterval(stepTimer)
    stepTimer = null
  }
  isPlayingSteps.value = false
}

function toggleAutoPlay(): void {
  if (isPlayingSteps.value) {
    stopStepAutoPlay()
    return
  }
  if (!traceData.value?.steps.length) return
  if (currentStepIdx.value >= traceData.value.steps.length - 1) {
    currentStepIdx.value = 0
  }
  isPlayingSteps.value = true
  const intervalMs = speed.value === 'slow' ? 1100 : speed.value === 'fast' ? 320 : 650
  stepTimer = setInterval(() => {
    if (!traceData.value || currentStepIdx.value >= traceData.value.steps.length - 1) {
      stopStepAutoPlay()
      return
    }
    currentStepIdx.value++
  }, intervalMs)
}

watch(speed, () => {
  if (isPlayingSteps.value) {
    stopStepAutoPlay()
    toggleAutoPlay()
  }
})

// Listen to postMessage snapshots strictly scoped by activeRunId
function handleMessage(event: MessageEvent): void {
  const data = event.data
  if (!data || typeof data !== 'object' || data.source !== 'madar-sandbox') return
  if (data.runId !== activeRunId) return

  const snap: SandboxSnapshot = {
    runId: data.runId,
    status: data.status === 'error' ? 'error' : 'ready',
    console: Array.isArray(data.console) ? data.console : [],
    domSummary: data.domSummary || { tags: [], htmlLength: 0, textContent: '', computedStyles: {} },
    errorMessage: data.errorMessage || undefined
  }
  latestSnapshot.value = snap
  if (snap.console.length > 0 || props.language !== 'javascript') {
    consoleLogs.value = snap.console
  }
  runState.value = snap.status === 'error' ? 'error' : 'ready'
  emit('snapshot', snap)
}

// Resizable split divider
function startResize(e: PointerEvent): void {
  const container = gridRef.value
  if (!container) return
  const rect = container.getBoundingClientRect()
  const onMove = (ev: PointerEvent) => {
    // RTL aware: left side vs right side
    const relX = rect.right - ev.clientX
    const pct = Math.max(30, Math.min(72, Math.round((relX / rect.width) * 100)))
    splitPercent.value = pct
  }
  const onUp = () => {
    window.removeEventListener('pointermove', onMove)
    window.removeEventListener('pointerup', onUp)
  }
  window.addEventListener('pointermove', onMove)
  window.addEventListener('pointerup', onUp)
}

function adjustRatio(delta: number): void {
  splitPercent.value = Math.max(30, Math.min(72, splitPercent.value + delta))
}

onMounted(() => {
  window.addEventListener('message', handleMessage)
  if (props.autoRunOnMount) {
    runCode()
  }
})

onUnmounted(() => {
  window.removeEventListener('message', handleMessage)
  stopStepAutoPlay()
  activeWorkerAbort?.()
})

defineExpose({
  runCode,
  latestSnapshot,
  consoleLogs
})
</script>

<style scoped>
.simulator-root {
  display: flex;
  flex-direction: column;
  gap: 12px;
  border-radius: 18px;
  background: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  padding: 14px;
  box-shadow: var(--shadow-sm), var(--inner-highlight);
}

.simulator-root.is-fullscreen {
  position: fixed;
  inset: 12px;
  z-index: 88;
  overflow-y: auto;
  background: var(--bg-main);
  box-shadow: var(--shadow-lg);
}

.sim-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.toolbar-right,
.toolbar-actions {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}

.save-pill,
.status-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border-radius: 99px;
  font-size: 0.76rem;
  border: 1px solid var(--border-subtle);
  background: var(--bg-surface-elevated);
  color: var(--text-secondary);
}

.status-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--text-muted);
}

.run-running .status-dot { background: var(--gold); }
.run-ready .status-dot { background: var(--success); }
.run-error .status-dot { background: var(--error); }
.run-stopped .status-dot { background: var(--text-muted); }

.text-ok {
  color: var(--success);
}

.mobile-tabs {
  display: none;
  gap: 6px;
}

.m-tab {
  flex: 1;
  padding: 8px;
  border-radius: 10px;
  border: 1px solid var(--border-subtle);
  background: var(--bg-surface-elevated);
  font-size: 0.84rem;
  font-weight: 600;
}

.m-tab.active {
  background: var(--accent-soft);
  border-color: var(--accent-primary);
}

.sim-workspace {
  display: grid;
  grid-template-columns: minmax(280px, var(--split-left, 52%)) 10px minmax(260px, 1fr);
  gap: 8px;
  align-items: stretch;
}

.split-resizer {
  display: grid;
  place-items: center;
  cursor: col-resize;
  border-radius: 6px;
}

.split-resizer:hover .resizer-grip {
  background: var(--accent-primary);
}

.resizer-grip {
  width: 3px;
  height: 44px;
  border-radius: 99px;
  background: var(--border-hover);
  transition: background-color 150ms ease;
}

@media (max-width: 960px) {
  .mobile-tabs {
    display: flex;
  }
  .split-resizer {
    display: none;
  }
  .sim-workspace {
    grid-template-columns: 1fr;
  }
  .sim-workspace.mobile-show-code .output-pane {
    display: none;
  }
  .sim-workspace.mobile-show-output .editor-pane,
  .sim-workspace.mobile-show-trace .editor-pane {
    display: none;
  }
}

.sim-pane {
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-width: 0;
}

.step-controls-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  padding: 10px 12px;
  border-radius: 12px;
  background: var(--bg-surface-elevated);
  border: 1px solid var(--border-subtle);
}

.step-btns,
.step-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  font-size: 0.82rem;
}

.speed-select {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  color: var(--text-secondary);
}

.speed-select select {
  padding: 4px 8px;
  border-radius: 8px;
  background: var(--bg-main);
  border: 1px solid var(--border-subtle);
}

.trace-inspector {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 12px;
  border-radius: 14px;
  background: var(--bg-surface-elevated);
  border: 1px solid var(--border-subtle);
}

.trace-notice {
  padding: 10px;
  border-radius: 10px;
  background: rgba(234, 196, 92, 0.1);
  border: 1px solid rgba(234, 196, 92, 0.3);
  font-size: 0.84rem;
}

.trace-notice p { margin: 4px 0; }

.step-summary-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.summary-left,
.summary-badges {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.summary-text {
  font-weight: 600;
  font-size: 0.88rem;
}

.stack-strip {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  font-size: 0.78rem;
  color: var(--text-secondary);
}

.stack-pills {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.stack-pill {
  padding: 2px 8px;
  border-radius: 6px;
  background: var(--bg-main);
  border: 1px solid var(--border-subtle);
  color: var(--cyan);
}

.vars-box {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.vars-title {
  font-size: 0.8rem;
  color: var(--text-secondary);
}

.vars-empty {
  font-size: 0.8rem;
  color: var(--text-muted);
}

.vars-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 7px;
}

.var-card {
  padding: 8px 10px;
  border-radius: 10px;
  background: var(--bg-main);
  border: 1px solid var(--border-subtle);
}

.var-card.is-changed {
  border-color: rgba(98, 217, 232, 0.5);
}

.var-head {
  display: flex;
  justify-content: space-between;
  font-size: 0.74rem;
  margin-bottom: 3px;
}

.var-name { color: var(--cyan); font-weight: 700; }
.var-type { color: var(--text-muted); }

.var-val {
  font-size: 0.8rem;
  word-break: break-all;
}

.prev-val {
  color: var(--text-muted);
  margin-inline-end: 4px;
}

.cur-val {
  color: var(--text-primary);
  font-weight: 600;
}

.preview-box,
.console-box {
  border-radius: 12px;
  border: 1px solid var(--border-subtle);
  background: #0B0E17;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.box-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 12px;
  background: rgba(255, 255, 255, 0.03);
  border-bottom: 1px solid var(--border-subtle);
  font-size: 0.8rem;
  color: var(--text-secondary);
}

.sandbox-badge {
  color: var(--success);
  font-size: 0.74rem;
}

.sandbox-frame {
  width: 100%;
  min-height: 220px;
  border: none;
  background: #0D111A;
}

.console-lines {
  max-height: 170px;
  overflow-y: auto;
  padding: 8px 12px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 0.8rem;
}

.console-empty {
  direction: rtl;
  text-align: right;
  font-family: var(--font-sans);
  color: var(--text-muted);
}

.console-line {
  display: flex;
  gap: 10px;
  padding: 3px 6px;
  border-radius: 6px;
}

.c-time {
  color: var(--text-muted);
  flex-shrink: 0;
}

.c-msg {
  color: #E2E8F0;
  white-space: pre-wrap;
  word-break: break-word;
}

.lvl-error .c-msg { color: #FF8FA1; }
.lvl-warn .c-msg { color: #EAC45C; }

.error-banner {
  margin: 8px;
  padding: 10px 12px;
  border-radius: 10px;
  background: rgba(255, 100, 124, 0.12);
  border: 1px solid rgba(255, 100, 124, 0.35);
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 0.84rem;
}

.err-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.error-banner p {
  margin: 0;
  color: var(--text-primary);
}
</style>

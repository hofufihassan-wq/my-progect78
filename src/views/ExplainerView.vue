<template>
  <div class="explainer-studio-page">
    <!-- Luxurious Hero Header -->
    <header class="studio-hero glass-panel">
      <div class="hero-main">
        <div class="hero-kicker">
          <span class="badge badge-cyan">
            <Sparkles :size="13" />
            مختبرك الشخصي لفهم أي كود
          </span>
          <span class="badge badge-purple">HTML • CSS • JS • Vue 3</span>
        </div>
        <h1>استوديو <span class="text-gradient">شرح الكود سطراً بسطر</span></h1>
        <p class="hero-sub">
          الصق أي كود عندك — أو فرّغ الخانات الافتراضية وحط تصميم CSS وصفحتك الخاصة — واضغط <strong>«اشرح لي»</strong> لتشوف بجانب كل سطر وظيفته الدقيقة بالعربي مع رابط يودّيك للقاموس لأي مصطلح.
        </p>
      </div>

      <div class="hero-stats-grid" aria-label="إحصائيات التحليل الحالي">
        <div class="stat-tile">
          <strong class="tabular-nums">{{ statsSummary.explainedLines }}</strong>
          <span>سطر مشروح</span>
        </div>
        <div class="stat-tile">
          <strong class="tabular-nums">{{ uniqueTermsList.length }}</strong>
          <span>مصطلح في القاموس</span>
        </div>
        <div class="stat-tile">
          <strong>{{ detectedLanguageLabel }}</strong>
          <span>اللغة المكتشفة</span>
        </div>
      </div>
    </header>

    <!-- Mode Switcher & Presets Toolbar -->
    <section class="toolbar-card surface-card">
      <div class="toolbar-row">
        <div class="mode-pills" role="tablist" aria-label="طريقة إدخال الكود">
          <button
            type="button"
            role="tab"
            :aria-selected="workspaceMode === 'unified'"
            class="mode-btn"
            :class="{ active: workspaceMode === 'unified' }"
            @click="workspaceMode = 'unified'"
          >
            <Code2 :size="16" />
            لصق حر موحّد (كل اللغات / ملف واحد)
          </button>
          <button
            type="button"
            role="tab"
            :aria-selected="workspaceMode === 'tri'"
            class="mode-btn"
            :class="{ active: workspaceMode === 'tri' }"
            @click="workspaceMode = 'tri'"
          >
            <Columns3 :size="16" />
            وضع التصميم الثلاثي (HTML + CSS + JS)
          </button>
        </div>

        <div class="presets-wrap">
          <span class="presets-label">نماذج جاهزة:</span>
          <button
            v-for="preset in PRESETS"
            :key="preset.id"
            type="button"
            class="preset-chip"
            :class="{ active: activePresetId === preset.id }"
            @click="applyPreset(preset)"
          >
            {{ preset.label }}
          </button>
        </div>
      </div>

      <div class="actions-bar">
        <div class="lang-select-wrap" v-if="workspaceMode === 'unified'">
          <label for="explainer-lang-mode" class="lang-label">تحديد اللغة:</label>
          <select id="explainer-lang-mode" v-model="unifiedLangMode" class="lang-select">
            <option value="auto">تلقائي ذكي (Auto Detect)</option>
            <option value="css">CSS فقط</option>
            <option value="html">HTML (مع style/script)</option>
            <option value="javascript">JavaScript فقط</option>
            <option value="vue">Vue 3 مكوّن</option>
          </select>
        </div>

        <div class="editor-quick-actions">
          <button type="button" class="btn btn-sm" @click="pasteFromClipboard">
            <ClipboardPaste :size="15" />
            لصق من الحافظة
          </button>
          <button type="button" class="btn btn-sm btn-ghost-danger" @click="clearEditorForPaste">
            <Trash2 :size="15" />
            مسح الكود للّصق كودك
          </button>
          <button type="button" class="btn btn-sm" @click="togglePreview">
            <Eye :size="15" />
            {{ showPreview ? 'إخفاء المعاينة الحية' : 'معاينة التصميم حياً' }}
          </button>
          <button
            type="button"
            class="btn btn-primary explain-cta"
            data-testid="explain-submit-btn"
            @click="runFullExplanation(true)"
          >
            <Sparkles :size="17" />
            اشرح لي الكود كامل سطراً بسطر
          </button>
        </div>
      </div>

      <!-- Unified Editor or 3-Pane Design Mode -->
      <div class="workspace-grid" :class="{ 'with-preview': showPreview }">
        <div class="editors-col">
          <div v-if="workspaceMode === 'unified'" class="editor-card">
            <div class="editor-card-head">
              <div class="ec-title">
                <span class="dot dot-cyan"></span>
                <span>محرر الكود الموحد — الصق أي كود HTML أو CSS أو JavaScript أو Vue</span>
              </div>
              <span class="badge">{{ unifiedCode.split('\n').length }} سطر</span>
            </div>
            <CodeEditor
              v-model="unifiedCode"
              :language="unifiedEditorLang"
              :show-line-numbers="store.settings.showLineNumbers"
              :active-line="focusedLine"
              min-height="210px"
              @line-click="(ln) => jumpToExplainedLine(ln)"
            />
          </div>

          <div v-else class="tri-editor-wrap">
            <div class="tri-tabs" role="tablist" aria-label="أقسام التصميم الثلاثي">
              <button
                type="button"
                role="tab"
                :aria-selected="activeTriTab === 'html'"
                class="tri-tab"
                :class="{ active: activeTriTab === 'html' }"
                @click="activeTriTab = 'html'"
              >
                <span class="dot dot-orange"></span>
                HTML الهيكل
                <small class="tabular-nums">({{ triHtml.split('\n').length }})</small>
              </button>
              <button
                type="button"
                role="tab"
                :aria-selected="activeTriTab === 'css'"
                class="tri-tab"
                :class="{ active: activeTriTab === 'css' }"
                @click="activeTriTab = 'css'"
              >
                <span class="dot dot-blue"></span>
                CSS التصميم
                <small class="tabular-nums">({{ triCss.split('\n').length }})</small>
              </button>
              <button
                type="button"
                role="tab"
                :aria-selected="activeTriTab === 'javascript'"
                class="tri-tab"
                :class="{ active: activeTriTab === 'javascript' }"
                @click="activeTriTab = 'javascript'"
              >
                <span class="dot dot-gold"></span>
                JavaScript التفاعل
                <small class="tabular-nums">({{ triJs.split('\n').length }})</small>
              </button>
              <button type="button" class="btn btn-sm tri-clear-current" @click="clearCurrentTriPane">
                تفريغ هذا التبويب فقط
              </button>
            </div>

            <div class="editor-card">
              <CodeEditor
                v-if="activeTriTab === 'html'"
                v-model="triHtml"
                language="html"
                :show-line-numbers="store.settings.showLineNumbers"
                min-height="210px"
              />
              <CodeEditor
                v-else-if="activeTriTab === 'css'"
                v-model="triCss"
                language="css"
                :show-line-numbers="store.settings.showLineNumbers"
                min-height="210px"
              />
              <CodeEditor
                v-else
                v-model="triJs"
                language="javascript"
                :show-line-numbers="store.settings.showLineNumbers"
                min-height="210px"
              />
            </div>
          </div>

          <div v-if="isDirtySinceLastRun" class="dirty-notice" role="status">
            <span>قمت بتعديل الكود — اضغط <strong>«اشرح لي الكود كامل»</strong> لتحديث جميع التفسيرات.</span>
            <button type="button" class="btn btn-sm btn-primary" @click="runFullExplanation(true)">تحديث الشرح الآن</button>
          </div>
        </div>

        <!-- Optional Live Isolated Preview -->
        <aside v-if="showPreview" class="preview-col surface-card">
          <div class="preview-head">
            <span>المعاينة الحية المعزولة</span>
            <button type="button" class="btn btn-sm" @click="refreshPreview">تحديث العرض</button>
          </div>
          <div class="preview-frame-wrap">
            <iframe
              class="preview-iframe"
              title="معاينة التصميم الحي"
              sandbox="allow-scripts"
              :srcdoc="previewSrcdoc"
            ></iframe>
          </div>
        </aside>
      </div>
    </section>

    <!-- Line-by-Line Explanation Results Section -->
    <section ref="resultsSectionRef" class="results-section surface-card" aria-label="نتائج شرح الكود سطراً بسطر">
      <div class="results-top">
        <div>
          <h2>الشرح التفصيلي سطراً بسطر</h2>
          <p class="results-subtitle">
            كل سطر مرقم على اليمين أو اليسار وبجانبه مباشرة دوره الفعلي في الصفحة، مع رابط للقاموس لأي مفهوم تحتاج تفصيله.
          </p>
        </div>

        <div class="results-controls">
          <div class="search-mini-wrap">
            <Search :size="15" class="search-mini-icon" />
            <input
              v-model="searchFilter"
              type="search"
              class="search-mini-input"
              placeholder="ابحث داخل الشرح (مثل: padding أو .card أو دالة)..."
            />
          </div>

          <button type="button" class="btn btn-sm" @click="toggleExpandAll">
            {{ expandAll ? 'طي التفاصيل الإضافية' : 'توسيع كل التفاصيل' }}
          </button>
        </div>
      </div>

      <!-- Language & Empty Filters -->
      <div class="filter-chips-row">
        <button
          type="button"
          class="filter-chip"
          :class="{ active: sectionFilter === 'all' }"
          @click="sectionFilter = 'all'"
        >
          الكل ({{ allExplainedRows.length }})
        </button>
        <button
          v-if="hasLangCount.html > 0"
          type="button"
          class="filter-chip chip-html"
          :class="{ active: sectionFilter === 'html' }"
          @click="sectionFilter = 'html'"
        >
          HTML ({{ hasLangCount.html }})
        </button>
        <button
          v-if="hasLangCount.css > 0"
          type="button"
          class="filter-chip chip-css"
          :class="{ active: sectionFilter === 'css' }"
          @click="sectionFilter = 'css'"
        >
          CSS ({{ hasLangCount.css }})
        </button>
        <button
          v-if="hasLangCount.javascript > 0"
          type="button"
          class="filter-chip chip-js"
          :class="{ active: sectionFilter === 'javascript' }"
          @click="sectionFilter = 'javascript'"
        >
          JavaScript ({{ hasLangCount.javascript }})
        </button>
        <button
          v-if="hasLangCount.vue > 0"
          type="button"
          class="filter-chip chip-vue"
          :class="{ active: sectionFilter === 'vue' }"
          @click="sectionFilter = 'vue'"
        >
          Vue 3 ({{ hasLangCount.vue }})
        </button>

        <label class="hide-empty-toggle">
          <input v-model="hideEmptyLines" type="checkbox" />
          <span>إخفاء الأسطر الفارغة</span>
        </label>
      </div>

      <div v-if="syntaxWarning" class="syntax-warning-banner" role="alert">
        <AlertTriangle :size="17" />
        <span>{{ syntaxWarning }}</span>
      </div>

      <div v-if="filteredRows.length === 0" class="empty-results-box">
        <p>لا توجد أسطر لعرضها بهذه التصفية. جرّب كتابة كود في المحرر أعلاه واضغط «اشرح لي الكود كامل سطراً بسطر».</p>
      </div>

      <!-- Side-by-Side Line -> Arabic Responsibility Matrix -->
      <div v-else class="matrix-list">
        <article
          v-for="row in filteredRows"
          :key="row.uid"
          class="matrix-row"
          :class="{
            'is-empty': row.explanation.isEmpty,
            'is-expanded': isRowExpanded(row.uid),
            'is-focused': focusedLine === row.explanation.lineNumber && row.sectionTag === focusedSection
          }"
          :data-line="row.explanation.lineNumber"
        >
          <div class="row-main" @click="selectAndToggleRow(row)">
            <!-- Code Cell (Left/Start visual badge + LTR monospace code) -->
            <div class="code-side">
              <div class="line-meta">
                <span class="line-num-pill tabular-nums" :title="`السطر رقم ${row.explanation.lineNumber}`">
                  سطر {{ row.explanation.lineNumber }}
                </span>
                <span class="lang-tag" :class="`tag-${row.explanation.detectedLang || row.sectionTag}`">
                  {{ formatLangBadge(row.explanation.detectedLang || row.sectionTag) }}
                </span>
              </div>
              <pre class="code-snippet ltr-code"><code>{{ row.explanation.code || ' ' }}</code></pre>
            </div>

            <!-- Responsibility & Arabic Explanation Side -->
            <div class="explain-side">
              <div class="explain-head">
                <span v-if="row.explanation.responsibilityBadge" class="resp-badge">
                  {{ row.explanation.responsibilityBadge }}
                </span>
                <span v-if="row.explanation.scopeContext" class="scope-pill ltr-code">
                  {{ row.explanation.scopeContext }}
                </span>
                <h3 class="row-title">{{ row.explanation.title }}</h3>
              </div>

              <p class="row-summary">{{ row.explanation.summary }}</p>

              <div class="row-footer-actions" @click.stop>
                <div class="dict-links-inline">
                  <template v-for="termId in getRowTermIds(row.explanation)" :key="termId">
                    <button
                      type="button"
                      class="dict-quick-btn"
                      @click="assistant.openQuickTerm(termId)"
                    >
                      <BookOpen :size="13" />
                      <span>ما فهمت؟ {{ getTermTitle(termId) }}</span>
                    </button>
                    <RouterLink
                      :to="{ path: '/dictionary', query: { term: termId } }"
                      class="dict-full-link"
                      title="فتح المصطلح في صفحة القاموس الكاملة مع أمثلة حية"
                    >
                      <span>صفحة القاموس</span>
                      <ExternalLink :size="12" />
                    </RouterLink>
                  </template>
                </div>

                <button
                  type="button"
                  class="expand-toggle-btn"
                  @click="toggleRow(row.uid)"
                >
                  <span>{{ isRowExpanded(row.uid) ? 'إخفاء التفصيل' : 'تحليل أعمق' }}</span>
                  <ChevronDown :size="15" :class="{ rotated: isRowExpanded(row.uid) }" />
                </button>
              </div>
            </div>
          </div>

          <!-- Expandable Deep Breakdown -->
          <div v-if="isRowExpanded(row.uid)" class="row-deep-drawer">
            <div v-if="row.explanation.tokens.length" class="deep-tokens">
              <div class="deep-label">تفكيك أجزاء السطر:</div>
              <div class="deep-tokens-grid">
                <div v-for="(tok, tIdx) in row.explanation.tokens" :key="tIdx" class="deep-tok-card">
                  <div class="dt-head">
                    <code class="ltr-code">{{ tok.token }}</code>
                    <span>{{ tok.role }}</span>
                  </div>
                  <p>{{ tok.meaning }}</p>
                  <button
                    v-if="tok.termId"
                    type="button"
                    class="dict-quick-btn compact"
                    @click="assistant.openQuickTerm(tok.termId)"
                  >
                    <BookOpen :size="12" />
                    شرح {{ getTermTitle(tok.termId) }}
                  </button>
                </div>
              </div>
            </div>

            <div class="deep-insights">
              <div class="deep-box">
                <strong>لماذا كُتب بهذه الطريقة؟</strong>
                <p>{{ row.explanation.whyNameOrPattern }}</p>
              </div>
              <div class="deep-box">
                <strong>ماذا يفعل المتصفح عند التشغيل؟</strong>
                <p>{{ row.explanation.runtimeEffect }}</p>
              </div>
              <div class="deep-box is-warn">
                <strong>ماذا لو تغيّر أو حُذف هذا السطر؟</strong>
                <p>{{ row.explanation.whatIfChanged }}</p>
              </div>
            </div>
          </div>
        </article>
      </div>

      <!-- Bottom Dictionary Reference Strip for All Concepts Used in Pasted Code -->
      <aside v-if="uniqueTermsList.length" class="concepts-footer">
        <div class="cf-head">
          <BookOpen :size="18" />
          <div>
            <strong>قاموس المفاهيم المكتشفة في كودك ({{ uniqueTermsList.length }})</strong>
            <p>أي مفهوم حسّيته غريب أو تبي تجرب أمثلة عليه، اضغط عليه ويفتح لك فوراً أو ينقلك للقاموس الذكي:</p>
          </div>
        </div>
        <div class="cf-chips">
          <div v-for="term in uniqueTermsList" :key="term.id" class="cf-term-group">
            <button type="button" class="cf-btn" @click="assistant.openQuickTerm(term.id)">
              <code class="ltr-code">{{ term.term }}</code>
              <span>{{ term.arabicTitle }}</span>
            </button>
            <RouterLink
              :to="{ path: '/dictionary', query: { term: term.id } }"
              class="cf-go"
              title="الانتقال إلى صفحة القاموس الكاملة"
            >
              ↗
            </RouterLink>
          </div>
        </div>
      </aside>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { RouterLink } from 'vue-router'
import {
  AlertTriangle,
  BookOpen,
  ChevronDown,
  ClipboardPaste,
  Code2,
  Columns3,
  ExternalLink,
  Eye,
  Search,
  Sparkles,
  Trash2
} from 'lucide-vue-next'
import CodeEditor from '@/components/editor/CodeEditor.vue'
import { detectCodeLanguage, explainDocumentLines } from '@/engine/codeExplainer'
import { buildSandboxSrcdoc } from '@/engine/sandboxRunner'
import { getTermById } from '@/data/dictionary'
import { usePlatformStore } from '@/stores/platformStore'
import { useAssistantStore } from '@/stores/assistantStore'
import { useToastStore } from '@/stores/toastStore'
import { audioEngine } from '@/services/audioEngine'
import type { CodeLanguage, CodeLineExplanation, DictionaryTerm } from '@/types'

interface ExplainerPreset {
  id: string
  label: string
  mode: 'unified' | 'tri'
  unifiedLang?: CodeLanguage | 'auto'
  unifiedCode: string
  html: string
  css: string
  js: string
}

const PRESETS: ExplainerPreset[] = [
  {
    id: 'full-card',
    label: 'صفحة متكاملة (HTML + CSS + JS)',
    mode: 'unified',
    unifiedLang: 'html',
    unifiedCode: `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <title>بطاقة منتج تفاعلية</title>
  <style>
    .promo-card {
      padding: 24px;
      margin: 20px auto;
      max-width: 380px;
      background: linear-gradient(135deg, #131c31, #1e293b);
      border: 1px solid #38bdf8;
      border-radius: 18px;
      color: #f8fafc;
    }
    .buy-btn {
      padding: 12px 20px;
      background: #38bdf8;
      color: #09111e;
      border-radius: 10px;
      cursor: pointer;
    }
  </style>
</head>
<body>
  <section class="promo-card">
    <h2>باقة الانطلاق البرمجية</h2>
    <p>تعلّم تصميم الواجهات والتفاعل خطوة بخطوة.</p>
    <button id="orderBtn" class="buy-btn">تفعيل الباقة</button>
  </section>

  <script>
    const orderBtn = document.querySelector('#orderBtn');
    orderBtn.addEventListener('click', () => {
      console.log('تم تفعيل الباقة بنجاح');
    });
  <\/script>
</body>
</html>`,
    html: `<section class="promo-card">
  <h2>باقة الانطلاق البرمجية</h2>
  <p>تعلّم تصميم الواجهات والتفاعل خطوة بخطوة.</p>
  <button id="orderBtn" class="buy-btn">تفعيل الباقة</button>
</section>`,
    css: `.promo-card {
  padding: 24px;
  margin: 20px auto;
  max-width: 380px;
  background: linear-gradient(135deg, #131c31, #1e293b);
  border: 1px solid #38bdf8;
  border-radius: 18px;
  color: #f8fafc;
}

.buy-btn {
  padding: 12px 20px;
  background: #38bdf8;
  color: #09111e;
  border-radius: 10px;
  cursor: pointer;
}`,
    js: `const orderBtn = document.querySelector('#orderBtn');
orderBtn.addEventListener('click', () => {
  orderBtn.classList.toggle('is-active');
  console.log('تم الضغط على الزر!');
});`
  },
  {
    id: 'css-design',
    label: 'تصميم CSS احترافي',
    mode: 'unified',
    unifiedLang: 'css',
    unifiedCode: `.glass-card {
  padding: 20px 24px;
  margin: 0 auto;
  max-width: 460px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  background: rgba(17, 25, 45, 0.85);
  border: 1px solid rgba(98, 217, 232, 0.35);
  border-radius: 16px;
  box-shadow: 0 18px 40px rgba(0, 0, 0, 0.35);
  transition: transform 0.25s ease;
}

.glass-card:hover {
  transform: translateY(-4px);
}`,
    html: `<div class="glass-card">
  <div>
    <h3>بطاقة زجاجية أنيقة</h3>
    <p>مثال عملي لتجربة الحشوة والظل والحركة.</p>
  </div>
  <button class="buy-btn">جرّب</button>
</div>`,
    css: `.glass-card {
  padding: 20px 24px;
  margin: 0 auto;
  max-width: 460px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  background: rgba(17, 25, 45, 0.85);
  border: 1px solid rgba(98, 217, 232, 0.35);
  border-radius: 16px;
  transition: transform 0.25s ease;
}`,
    js: ''
  },
  {
    id: 'js-logic',
    label: 'منطق JavaScript',
    mode: 'unified',
    unifiedLang: 'javascript',
    unifiedCode: `const products = [
  { name: 'لوحة تحكم', price: 120, active: true },
  { name: 'قالب متجر', price: 90, active: false },
  { name: 'تطبيق مهام', price: 150, active: true }
];

const activeProducts = products.filter((item) => item.active === true);
const totalCost = activeProducts.reduce((sum, item) => sum + item.price, 0);
console.log('الإجمالي للمشاريع الفعّالة:', totalCost);`,
    html: `<div id="resultBox">اضغط اشرح لي لفهم المنطق</div>`,
    css: '',
    js: `const products = [
  { name: 'لوحة تحكم', price: 120, active: true },
  { name: 'قالب متجر', price: 90, active: false }
];
const activeProducts = products.filter((item) => item.active === true);
console.log(activeProducts);`
  },
  {
    id: 'vue-sfc',
    label: 'مكوّن Vue 3 تفاعلي',
    mode: 'unified',
    unifiedLang: 'vue',
    unifiedCode: `<template>
  <section class="counter-box">
    <h3>المهام المنجزة: {{ count }}</h3>
    <button @click="addTask">إضافة مهمة</button>
  </section>
</template>

<script setup>
import { ref } from 'vue'
const count = ref(0)
function addTask() {
  count.value = count.value + 1
}
<\/script>

<style scoped>
.counter-box {
  padding: 20px;
  border-radius: 14px;
  background: #141b2d;
}
</style>`,
    html: `<section class="counter-box">
  <h3>واجهة تفاعلية</h3>
</section>`,
    css: `.counter-box {
  padding: 20px;
  border-radius: 14px;
}`,
    js: `let count = 0;
console.log(count);`
  }
]

interface ExplainedRowItem {
  uid: string
  sectionTag: CodeLanguage
  explanation: CodeLineExplanation
}

const store = usePlatformStore()
const assistant = useAssistantStore()
const toast = useToastStore()

const defaultPreset = PRESETS[0]
const savedUnified = store.getDraft('explainer:unified')
const savedHtml = store.getDraft('explainer:tri-html')
const savedCss = store.getDraft('explainer:tri-css')
const savedJs = store.getDraft('explainer:tri-js')

const workspaceMode = ref<'unified' | 'tri'>('unified')
const activeTriTab = ref<'html' | 'css' | 'javascript'>('css')
const activePresetId = ref<string>(savedUnified !== null ? '' : defaultPreset.id)
const unifiedLangMode = ref<CodeLanguage | 'auto'>('auto')

const unifiedCode = ref(savedUnified ?? defaultPreset.unifiedCode)
const triHtml = ref(savedHtml ?? defaultPreset.html)
const triCss = ref(savedCss ?? defaultPreset.css)
const triJs = ref(savedJs ?? defaultPreset.js)

const showPreview = ref(false)
const previewSrcdoc = ref('')
const resultsSectionRef = ref<HTMLElement | null>(null)

const searchFilter = ref('')
const sectionFilter = ref<'all' | CodeLanguage>('all')
const hideEmptyLines = ref(true)
const expandAll = ref(false)
const expandedUids = ref<Set<string>>(new Set())
const focusedLine = ref<number | null>(null)
const focusedSection = ref<CodeLanguage | null>(null)

// Snapshot that powers the displayed explanations (explicitly refreshed on mount, preset, or "اشرح لي")
const analyzedRows = ref<ExplainedRowItem[]>([])
const analyzedStats = ref({
  totalLines: 0,
  explainedLines: 0,
  emptyOrCommentLines: 0,
  htmlLines: 0,
  cssLines: 0,
  jsLines: 0,
  vueLines: 0
})
const analyzedLang = ref<CodeLanguage>('html')
const syntaxWarning = ref<string | null>(null)
const lastAnalyzedSignature = ref('')

const currentSignature = computed(() =>
  workspaceMode.value === 'unified'
    ? `u|${unifiedLangMode.value}|${unifiedCode.value}`
    : `t|${triHtml.value}|${triCss.value}|${triJs.value}`
)

const isDirtySinceLastRun = computed(
  () => Boolean(lastAnalyzedSignature.value) && currentSignature.value !== lastAnalyzedSignature.value
)

const unifiedEditorLang = computed<CodeLanguage>(() =>
  unifiedLangMode.value === 'auto' ? detectCodeLanguage(unifiedCode.value) : unifiedLangMode.value
)

const detectedLanguageLabel = computed(() => {
  if (workspaceMode.value === 'tri') return 'HTML + CSS + JS'
  const map: Record<CodeLanguage, string> = {
    html: 'HTML متكامل',
    css: 'CSS تنسيقات',
    javascript: 'JavaScript',
    vue: 'Vue 3 SFC'
  }
  return map[analyzedLang.value]
})

const statsSummary = computed(() => analyzedStats.value)
const allExplainedRows = computed(() => analyzedRows.value)

const hasLangCount = computed(() => {
  const counts = { html: 0, css: 0, javascript: 0, vue: 0 }
  for (const row of allExplainedRows.value) {
    if (hideEmptyLines.value && row.explanation.isEmpty) continue
    const lang = row.explanation.detectedLang || row.sectionTag
    counts[lang]++
  }
  return counts
})

const filteredRows = computed(() => {
  const q = searchFilter.value.trim().toLowerCase()
  return allExplainedRows.value.filter((row) => {
    const lang = row.explanation.detectedLang || row.sectionTag
    if (hideEmptyLines.value && row.explanation.isEmpty) return false
    if (sectionFilter.value !== 'all' && lang !== sectionFilter.value) return false
    if (!q) return true
    const hay = `${row.explanation.code} ${row.explanation.title} ${row.explanation.summary} ${row.explanation.responsibilityBadge || ''} ${row.explanation.scopeContext || ''}`.toLowerCase()
    return hay.includes(q)
  })
})

const uniqueTermsList = computed<DictionaryTerm[]>(() => {
  const seen = new Set<string>()
  const list: DictionaryTerm[] = []
  for (const row of allExplainedRows.value) {
    for (const id of getRowTermIds(row.explanation)) {
      if (seen.has(id)) continue
      const found = getTermById(id)
      if (found) {
        seen.add(id)
        list.push(found)
      }
    }
  }
  return list
})

watch(unifiedCode, (val) => store.saveDraft('explainer:unified', val))
watch(triHtml, (val) => store.saveDraft('explainer:tri-html', val))
watch(triCss, (val) => store.saveDraft('explainer:tri-css', val))
watch(triJs, (val) => store.saveDraft('explainer:tri-js', val))

function getRowTermIds(exp: CodeLineExplanation): string[] {
  const ids: string[] = []
  if (exp.primaryTermId && getTermById(exp.primaryTermId)) {
    ids.push(exp.primaryTermId)
  }
  for (const tok of exp.tokens) {
    if (tok.termId && !ids.includes(tok.termId) && getTermById(tok.termId)) {
      ids.push(tok.termId)
    }
  }
  return ids.slice(0, 3)
}

function getTermTitle(termId: string): string {
  return getTermById(termId)?.term || termId
}

function formatLangBadge(lang: CodeLanguage): string {
  const map: Record<CodeLanguage, string> = {
    html: 'HTML',
    css: 'CSS',
    javascript: 'JS',
    vue: 'Vue'
  }
  return map[lang]
}

function isRowExpanded(uid: string): boolean {
  return expandAll.value || expandedUids.value.has(uid)
}

function toggleRow(uid: string): void {
  const next = new Set(expandedUids.value)
  if (next.has(uid)) next.delete(uid)
  else next.add(uid)
  expandedUids.value = next
}

function selectAndToggleRow(row: ExplainedRowItem): void {
  focusedLine.value = row.explanation.lineNumber
  focusedSection.value = row.sectionTag
  toggleRow(row.uid)
}

function toggleExpandAll(): void {
  expandAll.value = !expandAll.value
  if (!expandAll.value) expandedUids.value = new Set()
}

function jumpToExplainedLine(lineNumber: number): void {
  focusedLine.value = lineNumber
  const el = resultsSectionRef.value?.querySelector(`[data-line="${lineNumber}"]`)
  if (el) {
    el.scrollIntoView({ behavior: store.settings.reduceMotion ? 'auto' : 'smooth', block: 'center' })
  }
}

async function refreshPreview(): Promise<void> {
  if (!showPreview.value) return
  const runId = `exp-${Date.now()}`
  if (workspaceMode.value === 'tri') {
    const combinedHtml = `${triHtml.value}\n<script>\n${triJs.value}\n<\/script>`
    previewSrcdoc.value = await buildSandboxSrcdoc({
      runId,
      language: 'html',
      code: combinedHtml,
      extraCss: triCss.value
    })
    return
  }

  const lang = unifiedEditorLang.value
  if (lang === 'css') {
    previewSrcdoc.value = await buildSandboxSrcdoc({
      runId,
      language: 'css',
      code: unifiedCode.value,
      extraHtml: `
        <div class="glass-card promo-card card box" style="margin-top:16px">
          <h2>معاينة عناصر CSS</h2>
          <p>هذا صندوق تجريبي لمعاينة تنسيقات CSS التي تلصقها هنا.</p>
          <button class="buy-btn btn button">زر تجريبي</button>
        </div>`
    })
  } else {
    previewSrcdoc.value = await buildSandboxSrcdoc({
      runId,
      language: lang,
      code: unifiedCode.value
    })
  }
}

function togglePreview(): void {
  showPreview.value = !showPreview.value
  if (showPreview.value) {
    void refreshPreview()
  }
}

function runFullExplanation(interactive = false): void {
  if (workspaceMode.value === 'unified') {
    const result = explainDocumentLines(unifiedCode.value, unifiedLangMode.value)
    analyzedLang.value = result.detectedLanguage
    analyzedStats.value = result.stats
    syntaxWarning.value = result.syntaxWarning
    analyzedRows.value = result.lines.map((line) => ({
      uid: `u-${line.lineNumber}`,
      sectionTag: line.detectedLang || result.detectedLanguage,
      explanation: line
    }))
  } else {
    const htmlRes = triHtml.value.trim() ? explainDocumentLines(triHtml.value, 'html') : null
    const cssRes = triCss.value.trim() ? explainDocumentLines(triCss.value, 'css') : null
    const jsRes = triJs.value.trim() ? explainDocumentLines(triJs.value, 'javascript') : null

    const rows: ExplainedRowItem[] = []
    if (htmlRes) {
      for (const l of htmlRes.lines) {
        rows.push({ uid: `html-${l.lineNumber}`, sectionTag: 'html', explanation: l })
      }
    }
    if (cssRes) {
      for (const l of cssRes.lines) {
        rows.push({ uid: `css-${l.lineNumber}`, sectionTag: 'css', explanation: l })
      }
    }
    if (jsRes) {
      for (const l of jsRes.lines) {
        rows.push({ uid: `js-${l.lineNumber}`, sectionTag: 'javascript', explanation: l })
      }
    }

    analyzedRows.value = rows
    analyzedLang.value = 'html'
    analyzedStats.value = {
      totalLines: (htmlRes?.stats.totalLines || 0) + (cssRes?.stats.totalLines || 0) + (jsRes?.stats.totalLines || 0),
      explainedLines:
        (htmlRes?.stats.explainedLines || 0) + (cssRes?.stats.explainedLines || 0) + (jsRes?.stats.explainedLines || 0),
      emptyOrCommentLines:
        (htmlRes?.stats.emptyOrCommentLines || 0) +
        (cssRes?.stats.emptyOrCommentLines || 0) +
        (jsRes?.stats.emptyOrCommentLines || 0),
      htmlLines: htmlRes?.stats.htmlLines || 0,
      cssLines: cssRes?.stats.cssLines || 0,
      jsLines: jsRes?.stats.jsLines || 0,
      vueLines: 0
    }
    syntaxWarning.value = jsRes?.syntaxWarning || null
  }

  sectionFilter.value = 'all'
  lastAnalyzedSignature.value = currentSignature.value
  if (showPreview.value) {
    void refreshPreview()
  }

  if (interactive) {
    if (store.settings.uiSounds) {
      audioEngine.playClick(store.settings.soundVolume)
    }
    const count = analyzedStats.value.explainedLines
    toast.push(
      `تم شرح ${count} سطر بنجاح`,
      'success',
      'اضغط على أي رابط قاموس بجانب السطر إذا أردت التعمق في مفهومه.'
    )
    nextTick(() => {
      resultsSectionRef.value?.scrollIntoView({
        behavior: store.settings.reduceMotion ? 'auto' : 'smooth',
        block: 'start'
      })
    })
  }
}

function applyPreset(preset: ExplainerPreset): void {
  activePresetId.value = preset.id
  workspaceMode.value = preset.mode
  if (preset.unifiedLang) unifiedLangMode.value = preset.unifiedLang
  unifiedCode.value = preset.unifiedCode
  triHtml.value = preset.html
  triCss.value = preset.css
  triJs.value = preset.js
  runFullExplanation(false)
}

function clearEditorForPaste(): void {
  activePresetId.value = ''
  if (workspaceMode.value === 'unified') {
    unifiedCode.value = ''
  } else {
    triHtml.value = ''
    triCss.value = ''
    triJs.value = ''
  }
  toast.push('تم تفريغ المحرر', 'info', 'الصق كودك الآن ثم اضغط «اشرح لي الكود كامل».')
}

function clearCurrentTriPane(): void {
  if (activeTriTab.value === 'html') triHtml.value = ''
  else if (activeTriTab.value === 'css') triCss.value = ''
  else triJs.value = ''
}

async function pasteFromClipboard(): Promise<void> {
  try {
    const clip = await navigator.clipboard.readText()
    if (!clip.trim()) {
      toast.push('الحافظة فارغة حالياً', 'warning')
      return
    }
    if (workspaceMode.value === 'unified') {
      unifiedCode.value = clip
      unifiedLangMode.value = 'auto'
    } else if (activeTriTab.value === 'html') {
      triHtml.value = clip
    } else if (activeTriTab.value === 'css') {
      triCss.value = clip
    } else {
      triJs.value = clip
    }
    runFullExplanation(true)
  } catch {
    toast.push('استخدم Ctrl+V داخل المحرر للصق الكود', 'info', 'المتصفح لم يمنح صلاحية قراءة الحافظة مباشرة.')
  }
}

onMounted(() => {
  runFullExplanation(false)
})
</script>

<style scoped>
.explainer-studio-page {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.studio-hero {
  display: grid;
  grid-template-columns: minmax(0, 1.6fr) minmax(250px, 0.9fr);
  gap: 18px;
  padding: 22px 24px;
  align-items: center;
}

.hero-kicker {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 10px;
}

.studio-hero h1 {
  margin: 0 0 8px;
  font-size: clamp(1.38rem, 2.5vw, 1.9rem);
}

.hero-sub {
  margin: 0;
  color: var(--text-secondary);
  line-height: 1.75;
  max-width: 68ch;
}

.hero-stats-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
}

.stat-tile {
  padding: 14px 10px;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.035);
  border: 1px solid var(--border-subtle);
  text-align: center;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.stat-tile strong {
  font-size: 1.05rem;
  color: var(--cyan);
}

.stat-tile span {
  font-size: 0.75rem;
  color: var(--text-muted);
}

.toolbar-card {
  padding: 18px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.toolbar-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}

.mode-pills {
  display: inline-flex;
  flex-wrap: wrap;
  gap: 6px;
  padding: 4px;
  border-radius: 14px;
  background: var(--bg-surface-elevated);
  border: 1px solid var(--border-subtle);
}

.mode-btn {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 8px 13px;
  border-radius: 10px;
  border: 1px solid transparent;
  background: transparent;
  color: var(--text-secondary);
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
}

.mode-btn.active {
  background: rgba(139, 92, 246, 0.2);
  border-color: rgba(139, 92, 246, 0.45);
  color: var(--text-primary);
}

.presets-wrap {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
}

.presets-label {
  font-size: 0.8rem;
  color: var(--text-muted);
}

.preset-chip {
  padding: 6px 11px;
  border-radius: 999px;
  background: var(--bg-surface-elevated);
  border: 1px solid var(--border-subtle);
  color: var(--text-secondary);
  font-size: 0.78rem;
  cursor: pointer;
}

.preset-chip.active,
.preset-chip:hover {
  border-color: var(--cyan);
  color: var(--cyan);
  background: rgba(98, 217, 232, 0.1);
}

.actions-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}

.lang-select-wrap {
  display: flex;
  align-items: center;
  gap: 8px;
}

.lang-label {
  font-size: 0.82rem;
  color: var(--text-muted);
}

.lang-select {
  padding: 7px 12px;
  border-radius: 10px;
  background: var(--bg-surface-elevated);
  border: 1px solid var(--border-subtle);
  color: var(--text-primary);
  font-family: inherit;
  font-size: 0.84rem;
}

.editor-quick-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-inline-start: auto;
}

.btn-ghost-danger {
  border-color: rgba(244, 63, 94, 0.3);
  color: #fda4af;
}

.btn-ghost-danger:hover {
  background: rgba(244, 63, 94, 0.12);
}

.explain-cta {
  padding-inline: 18px;
  font-weight: 700;
  box-shadow: 0 10px 26px rgba(98, 217, 232, 0.24);
}

.workspace-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 14px;
}

.workspace-grid.with-preview {
  grid-template-columns: minmax(0, 1.35fr) minmax(280px, 0.85fr);
}

.editors-col {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.editor-card {
  border-radius: 14px;
  overflow: hidden;
  border: 1px solid var(--border-subtle);
  background: #0b0e17;
}

.editor-card-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  padding: 9px 14px;
  background: rgba(255, 255, 255, 0.03);
  border-bottom: 1px solid var(--border-subtle);
  font-size: 0.8rem;
  color: var(--text-secondary);
}

.ec-title {
  display: flex;
  align-items: center;
  gap: 8px;
}

.dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  flex-shrink: 0;
}

.dot-cyan { background: #38bdf8; }
.dot-orange { background: #fb923c; }
.dot-blue { background: #60a5fa; }
.dot-gold { background: #facc15; }

.tri-tabs {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.tri-tab {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 8px 14px;
  border-radius: 10px;
  background: var(--bg-surface-elevated);
  border: 1px solid var(--border-subtle);
  color: var(--text-secondary);
  font-weight: 600;
  font-size: 0.84rem;
  cursor: pointer;
}

.tri-tab.active {
  border-color: var(--cyan);
  background: rgba(98, 217, 232, 0.12);
  color: var(--text-primary);
}

.tri-clear-current {
  margin-inline-start: auto;
}

.dirty-notice {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  padding: 10px 14px;
  border-radius: 12px;
  background: rgba(250, 204, 21, 0.1);
  border: 1px solid rgba(250, 204, 21, 0.35);
  color: #fde68a;
  font-size: 0.84rem;
}

.preview-col {
  display: flex;
  flex-direction: column;
  padding: 12px;
  gap: 10px;
}

.preview-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.85rem;
  font-weight: 600;
}

.preview-frame-wrap {
  flex: 1;
  min-height: 290px;
  border-radius: 12px;
  overflow: hidden;
  border: 1px solid var(--border-subtle);
  background: #0f172a;
}

.preview-iframe {
  width: 100%;
  height: 100%;
  min-height: 290px;
  border: none;
  display: block;
}

.results-section {
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.results-top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  flex-wrap: wrap;
  gap: 12px;
}

.results-top h2 {
  margin: 0 0 4px;
  font-size: 1.2rem;
}

.results-subtitle {
  margin: 0;
  color: var(--text-secondary);
  font-size: 0.88rem;
}

.results-controls {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.search-mini-wrap {
  position: relative;
  display: flex;
  align-items: center;
}

.search-mini-icon {
  position: absolute;
  inset-inline-start: 11px;
  color: var(--text-muted);
  pointer-events: none;
}

.search-mini-input {
  padding-block: 7px;
  padding-inline-start: 34px;
  padding-inline-end: 12px;
  border-radius: 10px;
  background: var(--bg-surface-elevated);
  border: 1px solid var(--border-subtle);
  color: var(--text-primary);
  font-family: inherit;
  font-size: 0.84rem;
  min-width: 240px;
}

.editor-card :deep(.cm-scroller) {
  max-height: 255px;
}

.filter-chips-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.filter-chip {
  padding: 6px 12px;
  border-radius: 999px;
  background: var(--bg-surface-elevated);
  border: 1px solid var(--border-subtle);
  color: var(--text-secondary);
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
}

.filter-chip.active {
  background: rgba(98, 217, 232, 0.16);
  border-color: var(--cyan);
  color: var(--cyan);
}

.hide-empty-toggle {
  margin-inline-start: auto;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 0.82rem;
  color: var(--text-secondary);
  cursor: pointer;
}

.syntax-warning-banner {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 10px 14px;
  border-radius: 12px;
  background: rgba(245, 158, 11, 0.12);
  border: 1px solid rgba(245, 158, 11, 0.35);
  color: #fcd34d;
  font-size: 0.86rem;
}

.empty-results-box {
  padding: 28px;
  text-align: center;
  border-radius: 14px;
  border: 1px dashed var(--border-subtle);
  color: var(--text-secondary);
}

.matrix-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.matrix-row {
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.025);
  border: 1px solid var(--border-subtle);
  overflow: hidden;
  transition: border-color 0.2s ease, background 0.2s ease;
}

.matrix-row:hover {
  border-color: rgba(98, 217, 232, 0.32);
  background: rgba(255, 255, 255, 0.04);
}

.matrix-row.is-focused,
.matrix-row.is-expanded {
  border-color: rgba(139, 92, 246, 0.5);
  background: rgba(139, 92, 246, 0.05);
}

.matrix-row.is-empty {
  opacity: 0.65;
}

.row-main {
  display: grid;
  grid-template-columns: minmax(260px, 0.95fr) minmax(0, 1.35fr);
  gap: 14px;
  padding: 13px 15px;
  align-items: start;
  cursor: pointer;
}

.code-side {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 10px 12px;
  border-radius: 11px;
  background: #0a0d16;
  border: 1px solid rgba(255, 255, 255, 0.06);
  min-width: 0;
}

.line-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.line-num-pill {
  padding: 2px 8px;
  border-radius: 6px;
  background: rgba(98, 217, 232, 0.14);
  color: var(--cyan);
  font-size: 0.74rem;
  font-weight: 700;
}

.lang-tag {
  padding: 2px 7px;
  border-radius: 6px;
  font-size: 0.69rem;
  font-weight: 700;
  letter-spacing: 0.03em;
}

.tag-html { background: rgba(251, 146, 60, 0.16); color: #fdba74; }
.tag-css { background: rgba(96, 165, 250, 0.16); color: #93c5fd; }
.tag-javascript { background: rgba(250, 204, 21, 0.16); color: #fde047; }
.tag-vue { background: rgba(52, 211, 153, 0.16); color: #6ee7b7; }

.code-snippet {
  margin: 0;
  font-family: var(--font-mono);
  font-size: 0.85rem;
  line-height: 1.55;
  color: #e2e8f0;
  white-space: pre-wrap;
  word-break: break-word;
}

.explain-side {
  display: flex;
  flex-direction: column;
  gap: 7px;
  min-width: 0;
}

.explain-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 7px;
}

.resp-badge {
  padding: 3px 9px;
  border-radius: 999px;
  background: rgba(139, 92, 246, 0.16);
  border: 1px solid rgba(139, 92, 246, 0.3);
  color: #ddd6fe;
  font-size: 0.73rem;
  font-weight: 700;
}

.scope-pill {
  padding: 2px 8px;
  border-radius: 6px;
  background: rgba(255, 255, 255, 0.06);
  color: #93c5fd;
  font-size: 0.74rem;
}

.row-title {
  margin: 0;
  font-size: 0.96rem;
  color: var(--text-primary);
}

.row-summary {
  margin: 0;
  color: var(--text-secondary);
  font-size: 0.9rem;
  line-height: 1.72;
}

.row-footer-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 2px;
}

.dict-links-inline {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
}

.dict-quick-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 9px;
  border-radius: 8px;
  background: rgba(98, 217, 232, 0.12);
  border: 1px solid rgba(98, 217, 232, 0.28);
  color: var(--cyan);
  font-size: 0.75rem;
  font-weight: 600;
  cursor: pointer;
}

.dict-quick-btn:hover {
  background: rgba(98, 217, 232, 0.22);
}

.dict-full-link {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 8px;
  border-radius: 8px;
  border: 1px solid var(--border-subtle);
  color: var(--text-muted);
  font-size: 0.73rem;
  text-decoration: none;
}

.dict-full-link:hover {
  border-color: var(--cyan);
  color: var(--cyan);
}

.expand-toggle-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 10px;
  border-radius: 8px;
  border: 1px solid var(--border-subtle);
  background: transparent;
  color: var(--text-secondary);
  font-size: 0.76rem;
  cursor: pointer;
  margin-inline-start: auto;
}

.expand-toggle-btn svg {
  transition: transform 0.2s ease;
}

.expand-toggle-btn svg.rotated {
  transform: rotate(180deg);
}

.row-deep-drawer {
  padding: 14px 16px 16px;
  border-top: 1px solid var(--border-subtle);
  background: rgba(9, 13, 24, 0.55);
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.deep-label {
  font-size: 0.78rem;
  color: var(--text-muted);
  margin-bottom: 6px;
}

.deep-tokens-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(195px, 1fr));
  gap: 8px;
}

.deep-tok-card {
  padding: 10px;
  border-radius: 10px;
  background: var(--bg-surface-elevated);
  border: 1px solid var(--border-subtle);
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.dt-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 6px;
}

.dt-head code {
  font-weight: 700;
  font-size: 0.82rem;
}

.dt-head span {
  font-size: 0.71rem;
  color: var(--text-muted);
}

.deep-tok-card p {
  margin: 0;
  font-size: 0.8rem;
  color: var(--text-secondary);
}

.deep-insights {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 10px;
}

.deep-box {
  padding: 10px 12px;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid var(--border-subtle);
}

.deep-box.is-warn {
  border-color: rgba(245, 158, 11, 0.28);
  background: rgba(245, 158, 11, 0.05);
}

.deep-box strong {
  display: block;
  font-size: 0.8rem;
  margin-bottom: 4px;
}

.deep-box p {
  margin: 0;
  font-size: 0.82rem;
  color: var(--text-secondary);
  line-height: 1.6;
}

.concepts-footer {
  margin-top: 8px;
  padding: 16px;
  border-radius: 14px;
  background: rgba(98, 217, 232, 0.06);
  border: 1px solid rgba(98, 217, 232, 0.2);
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.cf-head {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  color: var(--cyan);
}

.cf-head p {
  margin: 3px 0 0;
  color: var(--text-secondary);
  font-size: 0.84rem;
}

.cf-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.cf-term-group {
  display: inline-flex;
  align-items: stretch;
  border-radius: 10px;
  overflow: hidden;
  border: 1px solid rgba(98, 217, 232, 0.3);
  background: var(--bg-surface-elevated);
}

.cf-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 10px;
  border: none;
  background: transparent;
  color: var(--text-primary);
  font-size: 0.78rem;
  cursor: pointer;
}

.cf-btn code {
  color: var(--cyan);
  font-weight: 700;
}

.cf-go {
  display: inline-flex;
  align-items: center;
  padding: 0 8px;
  border-inline-start: 1px solid rgba(98, 217, 232, 0.2);
  color: var(--text-muted);
  text-decoration: none;
  font-size: 0.82rem;
}

.cf-go:hover {
  color: var(--cyan);
  background: rgba(98, 217, 232, 0.12);
}

@media (max-width: 980px) {
  .studio-hero,
  .workspace-grid.with-preview,
  .row-main {
    grid-template-columns: 1fr;
  }

  .search-mini-input {
    min-width: 0;
    width: 100%;
  }

  .results-controls {
    width: 100%;
  }

  .search-mini-wrap {
    flex: 1;
  }
}

@media (max-width: 600px) {
  .studio-hero,
  .toolbar-card,
  .results-section {
    padding: 14px;
  }

  .hero-stats-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .explain-cta {
    width: 100%;
    justify-content: center;
  }
}
</style>

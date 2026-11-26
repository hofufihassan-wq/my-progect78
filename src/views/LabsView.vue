<template>
  <div class="labs-page">
    <header class="page-head glass-panel">
      <div>
        <h1>مختبرات البرمجة التفاعلية</h1>
        <p>اختر المختبر المناسب للتجربة الحرة والمرئية مع معاينة معزولة وآمنة 100%.</p>
      </div>

      <div class="lab-tabs" role="tablist">
        <button
          v-for="tab in labTabs"
          :key="tab.id"
          type="button"
          role="tab"
          :aria-selected="activeLab === tab.id"
          class="btn btn-sm"
          :class="{ 'btn-primary': activeLab === tab.id }"
          @click="activeLab = tab.id"
        >
          {{ tab.label }}
        </button>
      </div>
    </header>

    <!-- 1. HTML Lab + Live DOM Element Tree Inspector -->
    <section v-if="activeLab === 'html'" class="lab-panel">
      <div class="lab-grid">
        <div class="surface-card pad-box">
          <h3>مختبر HTML5 وفاحص العناصر الحي (DOM Inspector)</h3>
          <CodeSimulator
            v-model="htmlLabCode"
            language="html"
            :starter-code="defaultHtmlLab"
            draft-key="lab-html"
            @snapshot="onHtmlSnap"
          />
        </div>

        <aside class="surface-card pad-box dom-tree-panel">
          <h4>شجرة العناصر المكتشفة ({{ htmlTags.length }})</h4>
          <p class="muted-sub">تحقق من الوسوم الدلالية والسمات وإمكانية الوصول في الكود الحالي:</p>
          <div v-if="htmlWarnings.length" class="a11y-warnings">
            <div v-for="w in htmlWarnings" :key="w" class="warn-item">⚠️ {{ w }}</div>
          </div>
          <div class="tags-list">
            <div v-for="(tag, idx) in htmlTags" :key="idx" class="tag-row ltr-code">
              <span class="t-name">&lt;{{ tag.tag }}&gt;</span>
              <span v-if="tag.id" class="t-id">#{{ tag.id }}</span>
              <span v-if="tag.classes" class="t-cls">.{{ tag.classes }}</span>
              <span v-if="tag.text" class="t-txt">"{{ tag.text }}"</span>
            </div>
          </div>
        </aside>
      </div>
    </section>

    <!-- 2. CSS Visual Studio Lab (Bidirectional Sync + Smooth Animated Elements!) -->
    <section v-else-if="activeLab === 'css'" class="lab-panel">
      <div class="css-lab-layout">
        <!-- Interactive Visual Controls synced directly with CSS -->
        <aside class="surface-card pad-box css-controls">
          <div class="ctrl-head">
            <h3>أدوات التحكم البصرية الحية</h3>
            <button type="button" class="btn btn-ghost btn-sm" @click="resetCssStudio">إعادة ضبط</button>
          </div>

          <div class="ctrl-group">
            <label for="ctrl-display">نظام التخطيط (Display)</label>
            <select id="ctrl-display" v-model="cssState.display">
              <option value="flex">Flexbox (display: flex)</option>
              <option value="grid">CSS Grid (display: grid)</option>
              <option value="block">تكديس عمودي (block)</option>
            </select>
          </div>

          <template v-if="cssState.display === 'flex'">
            <div class="ctrl-group">
              <label for="ctrl-fdir">اتجاه العناصر (flex-direction)</label>
              <select id="ctrl-fdir" v-model="cssState.flexDirection">
                <option value="row">صف أفقي (row)</option>
                <option value="column">عمود رأسي (column)</option>
              </select>
            </div>
            <div class="ctrl-group">
              <label for="ctrl-jc">التوزيع الرئيسي (justify-content)</label>
              <select id="ctrl-jc" v-model="cssState.justifyContent">
                <option value="flex-start">البداية (flex-start)</option>
                <option value="center">المنتصف (center)</option>
                <option value="space-between">تباعد للأطراف (space-between)</option>
                <option value="space-around">مسافات متساوية (space-around)</option>
              </select>
            </div>
            <div class="ctrl-group">
              <label for="ctrl-ai">المحاذاة العرضية (align-items)</label>
              <select id="ctrl-ai" v-model="cssState.alignItems">
                <option value="stretch">تمدد (stretch)</option>
                <option value="center">منتصف (center)</option>
                <option value="flex-start">أعلى (flex-start)</option>
                <option value="flex-end">أسفل (flex-end)</option>
              </select>
            </div>
          </template>

          <div v-if="cssState.display === 'grid'" class="ctrl-group">
            <label for="ctrl-cols">عدد أعمدة الشبكة: {{ cssState.gridCols }}</label>
            <input id="ctrl-cols" v-model.number="cssState.gridCols" type="range" min="1" max="3" />
          </div>

          <div class="ctrl-group">
            <label for="ctrl-gap">المسافة بين العناصر (gap): {{ cssState.gap }}px</label>
            <input id="ctrl-gap" v-model.number="cssState.gap" type="range" min="0" max="36" />
          </div>

          <div class="ctrl-group">
            <label for="ctrl-pad">الحشو الداخلي (padding): {{ cssState.padding }}px</label>
            <input id="ctrl-pad" v-model.number="cssState.padding" type="range" min="4" max="44" />
          </div>

          <div class="ctrl-group">
            <label for="ctrl-rad">استدارة الزوايا (border-radius): {{ cssState.borderRadius }}px</label>
            <input id="ctrl-rad" v-model.number="cssState.borderRadius" type="range" min="0" max="32" />
          </div>

          <div class="ctrl-group">
            <label for="ctrl-rot">تدوير العناصر (transform rotate): {{ cssState.rotateDeg }}deg</label>
            <input id="ctrl-rot" v-model.number="cssState.rotateDeg" type="range" min="-15" max="15" />
          </div>

          <div class="ctrl-colors">
            <label>
              لون البطاقة
              <input v-model="cssState.itemBg" type="color" aria-label="لون البطاقة" />
            </label>
            <label>
              لون الحدود
              <input v-model="cssState.borderColor" type="color" aria-label="لون الحدود" />
            </label>
          </div>
        </aside>

        <!-- Real-Time Animated CSS Stage + Synced Code Editor -->
        <div class="surface-card pad-box css-stage-wrap">
          <div class="animated-stage-box">
            <div class="stage-label">معاينة تفاعلية متحركة فورية (تتحرك العناصر بسلاسة عند تغيير كل قيمة!)</div>
            <div class="css-live-canvas">
              <div id="css-live-target" :style="liveContainerStyle">
                <div v-for="n in 3" :key="n" class="css-live-item" :style="liveItemStyle">
                  عنصر {{ n }}
                </div>
              </div>
            </div>
          </div>

          <div class="css-code-mirror-wrap">
            <div class="stage-label">كود CSS الناتج الفعلي (قابل للنسخ والتعديل والاختبار في الإطار المعزول):</div>
            <CodeSimulator
              v-model="cssCode"
              language="css"
              :starter-code="generatedCss"
              min-height="220px"
            />
          </div>
        </div>
      </div>
    </section>

    <!-- 3. JavaScript Lab -->
    <section v-else-if="activeLab === 'javascript'" class="lab-panel">
      <div class="surface-card pad-box">
        <div class="lab-subhead">
          <div>
            <h3>مختبر JavaScript والتتبع الحي</h3>
            <p>جرّب المصفوفات والدوال و DOM والوعود في بيئة معزولة بـ Web Worker + متتبع خطوة بخطوة.</p>
          </div>
          <div class="sub-pills">
            <button type="button" class="btn btn-sm" @click="jsLabCode = jsSamples.arrays">تجربة المصفوفات</button>
            <button type="button" class="btn btn-sm" @click="jsLabCode = jsSamples.objects">الكائنات والتفكيك</button>
            <button type="button" class="btn btn-sm" @click="jsLabCode = jsSamples.async">Async & Fetch</button>
          </div>
        </div>
        <CodeSimulator
          v-model="jsLabCode"
          language="javascript"
          :starter-code="jsSamples.arrays"
          draft-key="lab-js"
          :initial-step-mode="true"
        />
      </div>
    </section>

    <!-- 4. Vue 3 SFC Lab -->
    <section v-else class="lab-panel">
      <div class="surface-card pad-box">
        <div class="lab-subhead">
          <div>
            <h3>مختبر Vue 3 SFC الحقيقي</h3>
            <p>مترجم @vue/compiler-sfc فعلي معزول بالكامل لتجربة ref و v-model و v-for و computed.</p>
          </div>
          <div class="sub-pills">
            <button type="button" class="btn btn-sm" @click="vueLabCode = vueSamples.counter">ref و @click</button>
            <button type="button" class="btn btn-sm" @click="vueLabCode = vueSamples.form">v-model و computed</button>
            <button type="button" class="btn btn-sm" @click="vueLabCode = vueSamples.list">v-for و :key</button>
          </div>
        </div>
        <CodeSimulator
          v-model="vueLabCode"
          language="vue"
          :starter-code="vueSamples.form"
          draft-key="lab-vue"
        />
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import CodeSimulator from '@/components/simulator/CodeSimulator.vue'
import type { SandboxSnapshot } from '@/engine/sandboxRunner'
import { usePlatformStore } from '@/stores/platformStore'

const store = usePlatformStore()

const labTabs = [
  { id: 'css' as const, label: 'مختبر CSS البصري' },
  { id: 'html' as const, label: 'مختبر HTML + DOM' },
  { id: 'javascript' as const, label: 'مختبر JavaScript' },
  { id: 'vue' as const, label: 'مختبر Vue 3 SFC' }
]

const activeLab = ref<'html' | 'css' | 'javascript' | 'vue'>('css')

// 1. HTML Lab
const defaultHtmlLab = `<header>\n  <h1>بطاقة تجربة HTML</h1>\n</header>\n<main>\n  <article id="demo-article" class="card">\n    <h2>عنصر دلالي</h2>\n    <p>جرّب إضافة نموذج <button> أو <img> هنا.</p>\n  </article>\n</main>`
const htmlLabCode = ref(store.getDraft('lab-html') ?? defaultHtmlLab)
const htmlTags = ref<SandboxSnapshot['domSummary']['tags']>([])

function onHtmlSnap(snap: SandboxSnapshot): void {
  htmlTags.value = snap.domSummary.tags
}

const htmlWarnings = computed(() => {
  const warns: string[] = []
  const imgsWithoutAlt = htmlTags.value.filter(
    (t) => t.tag === 'img' && !t.attrs.some((a) => a.startsWith('alt=') && !a.endsWith('=""'))
  )
  if (imgsWithoutAlt.length > 0) warns.push('توجد صورة <img> بدون نص بديل alt.')
  const hasMain = htmlTags.value.some((t) => t.tag === 'main')
  if (htmlTags.value.length > 0 && !hasMain) warns.push('يُفضّل تغليف المحتوى الرئيسي داخل وسم <main>.')
  return warns
})

// 2. CSS Lab (Animated Interactive Visual Studio)
const cssState = reactive({
  display: 'flex' as 'flex' | 'grid' | 'block',
  flexDirection: 'row' as 'row' | 'column',
  justifyContent: 'space-between',
  alignItems: 'center',
  gridCols: 3,
  gap: 14,
  padding: 20,
  borderRadius: 16,
  rotateDeg: 0,
  itemBg: '#1c253b',
  borderColor: '#62d9e8'
})

const generatedCss = computed(() => {
  const layoutLines =
    cssState.display === 'flex'
      ? `  display: flex;\n  flex-direction: ${cssState.flexDirection};\n  justify-content: ${cssState.justifyContent};\n  align-items: ${cssState.alignItems};\n  flex-wrap: wrap;`
      : cssState.display === 'grid'
      ? `  display: grid;\n  grid-template-columns: repeat(${cssState.gridCols}, 1fr);`
      : `  display: block;`

  return `#lab-target {\n${layoutLines}\n  gap: ${cssState.gap}px;\n  padding: ${cssState.padding}px;\n  border-radius: ${cssState.borderRadius}px;\n  border: 1px solid ${cssState.borderColor};\n}\n.lab-item {\n  background-color: ${cssState.itemBg};\n  border-radius: ${Math.max(6, cssState.borderRadius - 4)}px;\n  border: 1px solid ${cssState.borderColor};\n  transform: rotate(${cssState.rotateDeg}deg);\n  transition: all 300ms cubic-bezier(0.22, 1, 0.36, 1);\n}`
})

const cssCode = ref(generatedCss.value)

watch(generatedCss, (val) => {
  cssCode.value = val
})

const liveContainerStyle = computed(() => ({
  display: cssState.display,
  flexDirection: cssState.flexDirection,
  justifyContent: cssState.justifyContent,
  alignItems: cssState.alignItems,
  gridTemplateColumns: cssState.display === 'grid' ? `repeat(${cssState.gridCols}, 1fr)` : undefined,
  gap: `${cssState.gap}px`,
  padding: `${cssState.padding}px`,
  borderRadius: `${cssState.borderRadius}px`,
  border: `1px solid ${cssState.borderColor}`
}))

const liveItemStyle = computed(() => ({
  backgroundColor: cssState.itemBg,
  borderRadius: `${Math.max(6, cssState.borderRadius - 4)}px`,
  border: `1px solid ${cssState.borderColor}`,
  transform: `rotate(${cssState.rotateDeg}deg)`
}))

function resetCssStudio(): void {
  Object.assign(cssState, {
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gridCols: 3,
    gap: 14,
    padding: 20,
    borderRadius: 16,
    rotateDeg: 0,
    itemBg: '#1c253b',
    borderColor: '#62d9e8'
  })
}

// 3. JS Lab
const jsSamples = {
  arrays: `const skills = ["HTML", "CSS", "JS"];\nskills.push("Vue 3");\nconst upper = skills.map(s => s.toUpperCase());\nconsole.log("المهارات:", upper);`,
  objects: `const user = { name: "سالم", score: 80 };\nconst { name } = user;\nconst boosted = { ...user, score: user.score + 20 };\nconsole.log(name, "بعد الترقية:", boosted.score);`,
  async: `async function checkApi() {\n  const res = await fetch('/api/tasks');\n  const data = await res.json();\n  console.log("المهام الجاهزة:", data.filter(t => t.done).length);\n}\ncheckApi();`
}
const jsLabCode = ref(store.getDraft('lab-js') ?? jsSamples.arrays)

// 4. Vue Lab
const vueSamples = {
  counter: `<template>\n  <div class="card">\n    <h3>مختبر Vue 3: {{ count }}</h3>\n    <button @click="count++">زيادة +1</button>\n  </div>\n</template>\n<script setup>\nimport { ref } from 'vue'\nconst count = ref(1)\n<\/script>`,
  form: `<template>\n  <div class="card">\n    <input v-model.trim="name" placeholder="اكتب اسم المشروع..." />\n    <p>الطول: {{ lengthCount }} حرفاً</p>\n  </div>\n</template>\n<script setup>\nimport { ref, computed } from 'vue'\nconst name = ref('مَدار')\nconst lengthCount = computed(() => name.value.length)\n<\/script>`,
  list: `<template>\n  <ul>\n    <li v-for="t in items" :key="t.id">{{ t.title }}</li>\n  </ul>\n</template>\n<script setup>\nimport { ref } from 'vue'\nconst items = ref([{ id: 1, title: 'مكون أول' }, { id: 2, title: 'مكون ثانٍ' }])\n<\/script>`
}
const vueLabCode = ref(store.getDraft('lab-vue') ?? vueSamples.form)
</script>

<style scoped>
.labs-page {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.page-head {
  padding: 18px 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 14px;
  flex-wrap: wrap;
}

.page-head h1 { margin: 0 0 4px; font-size: 1.45rem; }
.page-head p { margin: 0; color: var(--text-secondary); font-size: 0.9rem; }

.lab-tabs {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.pad-box {
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.lab-grid {
  display: grid;
  grid-template-columns: 1.5fr 1fr;
  gap: 14px;
  align-items: start;
}

@media (max-width: 960px) {
  .lab-grid,
  .css-lab-layout {
    grid-template-columns: 1fr !important;
  }
}

.muted-sub {
  margin: 0;
  font-size: 0.84rem;
  color: var(--text-secondary);
}

.a11y-warnings {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.warn-item {
  padding: 8px 10px;
  border-radius: 8px;
  background: rgba(234, 196, 92, 0.12);
  border: 1px solid rgba(234, 196, 92, 0.34);
  font-size: 0.82rem;
}

.tags-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
  max-height: 400px;
  overflow-y: auto;
}

.tag-row {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  padding: 7px 10px;
  border-radius: 8px;
  background: var(--bg-main);
  border: 1px solid var(--border-subtle);
  font-size: 0.8rem;
}

.t-name { color: var(--cyan); font-weight: 700; }
.t-id { color: var(--gold); }
.t-cls { color: var(--purple); }
.t-txt { color: var(--text-secondary); }

.css-lab-layout {
  display: grid;
  grid-template-columns: 310px minmax(0, 1fr);
  gap: 14px;
  align-items: start;
}

.ctrl-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.ctrl-head h3 { margin: 0; font-size: 1rem; }

.ctrl-group {
  display: flex;
  flex-direction: column;
  gap: 5px;
  font-size: 0.84rem;
}

.ctrl-group select {
  padding: 8px;
  border-radius: 9px;
  background: var(--bg-main);
  border: 1px solid var(--border-subtle);
}

.ctrl-group input[type='range'] {
  accent-color: var(--accent-primary);
}

.ctrl-colors {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  font-size: 0.82rem;
}

.ctrl-colors label {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 6px 10px;
  border-radius: 8px;
  background: var(--bg-main);
  border: 1px solid var(--border-subtle);
}

.stage-label {
  font-size: 0.82rem;
  color: var(--text-secondary);
  margin-bottom: 8px;
}

.css-live-canvas {
  padding: 18px;
  border-radius: 14px;
  background: #090A0F;
  border: 1px solid var(--border-subtle);
  min-height: 170px;
}

#css-live-target {
  min-height: 120px;
  transition: all 320ms cubic-bezier(0.22, 1, 0.36, 1);
}

.css-live-item {
  padding: 14px 20px;
  color: #F2F4F8;
  font-weight: 700;
  transition: all 320ms cubic-bezier(0.22, 1, 0.36, 1);
}

.lab-subhead {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.lab-subhead h3 { margin: 0 0 2px; }
.lab-subhead p { margin: 0; font-size: 0.86rem; color: var(--text-secondary); }

.sub-pills {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}
</style>

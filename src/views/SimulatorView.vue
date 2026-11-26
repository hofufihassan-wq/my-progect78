<template>
  <div class="simulator-view">
    <header class="page-head glass-panel">
      <div>
        <h1>المحاكي البرمجي المتقدم والتنفيذ خطوة بخطوة</h1>
        <p>اكتب أو اختر مثالاً لمشاهدة تنفيذ الكود سطراً بسطر، تغيّر المتغيرات، وتصور حركة المصفوفات والدوال.</p>
      </div>
      <div class="preset-pills">
        <button
          v-for="p in presets"
          :key="p.id"
          type="button"
          class="btn btn-sm"
          :class="{ 'btn-primary': activePresetId === p.id }"
          @click="selectPreset(p)"
        >
          {{ p.label }}
        </button>
      </div>
    </header>

    <div class="lang-bar surface-card">
      <div class="lang-tabs">
        <button
          v-for="l in langs"
          :key="l.id"
          type="button"
          class="btn btn-sm"
          :class="{ 'btn-primary': language === l.id }"
          @click="switchLanguage(l.id)"
        >
          {{ l.label }}
        </button>
      </div>

      <button type="button" class="btn btn-sm" @click="toggleExplainer = !toggleExplainer">
        {{ toggleExplainer ? 'إخفاء الشرح سطراً بسطر' : 'تحليل الكود الحالي سطراً بسطر' }}
      </button>
    </div>

    <CodeSimulator
      v-model="currentCode"
      :language="language"
      :starter-code="starterCode"
      :draft-key="`sim-free-${language}-${activePresetId}`"
      :initial-step-mode="language === 'javascript'"
      min-height="320px"
    />

    <Transition name="modal-glass">
      <section v-if="toggleExplainer" class="surface-card explainer-wrap">
        <h3>تحليل السطور الحالية</h3>
        <LineExplainerPanel :code="currentCode" :language="language" />
      </section>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import CodeSimulator from '@/components/simulator/CodeSimulator.vue'
import LineExplainerPanel from '@/components/lessons/LineExplainerPanel.vue'
import { usePlatformStore } from '@/stores/platformStore'
import type { CodeLanguage } from '@/types'

const store = usePlatformStore()

interface SimPreset {
  id: string
  label: string
  language: CodeLanguage
  code: string
}

const presets: SimPreset[] = [
  {
    id: 'loop-sum',
    label: 'تتبع حلقة for والعداد',
    language: 'javascript',
    code: `let count = 0;\n\nfor (let i = 0; i < 5; i++) {\n  count += i;\n}\n\nconsole.log("النتيجة النهائية:", count);`
  },
  {
    id: 'array-flow',
    label: 'تصور filter و map و push',
    language: 'javascript',
    code: `const prices = [10, 30, 50];\nprices.push(80);\n\nconst filtered = prices.filter(p => p >= 30);\nconst withDiscount = filtered.map(p => p - 5);\nconst total = withDiscount.reduce((s, n) => s + n, 0);\n\nconsole.log("بعد التصفية:", filtered);\nconsole.log("بعد الخصم:", withDiscount);\nconsole.log("المجموع:", total);`
  },
  {
    id: 'func-return',
    label: 'تتبع الدوال و return',
    language: 'javascript',
    code: `function calcBonus(score) {\n  if (score >= 80) {\n    return score + 10;\n  }\n  return score + 2;\n}\n\nconst finalScore = calcBonus(85);\nconsole.log("الدرجة بعد المكافأة:", finalScore);`
  },
  {
    id: 'vue-reactive',
    label: 'تفاعلية Vue 3 SFC',
    language: 'vue',
    code: `<template>\n  <div class="box">\n    <h3>عداد المهام: {{ tasks.length }}</h3>\n    <form @submit.prevent="add" style="display:flex;gap:8px;margin-bottom:10px;">\n      <input v-model.trim="text" placeholder="أضف مهمة..." />\n      <button type="submit">إضافة</button>\n    </form>\n    <ul>\n      <li v-for="t in tasks" :key="t.id">\n        {{ t.title }}\n        <button @click="remove(t.id)">حذف</button>\n      </li>\n    </ul>\n  </div>\n</template>\n\n<script setup>\nimport { ref } from 'vue'\nconst text = ref('')\nconst tasks = ref([{ id: 1, title: 'تجربة المحاكي الحي' }])\nfunction add() {\n  if (!text.value) return\n  tasks.value.push({ id: Date.now(), title: text.value })\n  text.value = ''\n}\nfunction remove(id) {\n  tasks.value = tasks.value.filter(t => t.id !== id)\n}\n<\/script>`
  }
]

const langs: { id: CodeLanguage; label: string }[] = [
  { id: 'javascript', label: 'JavaScript' },
  { id: 'vue', label: 'Vue 3 SFC' },
  { id: 'html', label: 'HTML5' },
  { id: 'css', label: 'CSS3' }
]

const activePresetId = ref(presets[0].id)
const language = ref<CodeLanguage>(presets[0].language)
const starterCode = ref(presets[0].code)
const currentCode = ref(store.getDraft(`sim-free-${presets[0].language}-${presets[0].id}`) ?? presets[0].code)
const toggleExplainer = ref(false)

function selectPreset(p: SimPreset): void {
  activePresetId.value = p.id
  language.value = p.language
  starterCode.value = p.code
  currentCode.value = store.getDraft(`sim-free-${p.language}-${p.id}`) ?? p.code
}

function switchLanguage(lang: CodeLanguage): void {
  language.value = lang
  activePresetId.value = 'custom'
  const defaults: Record<CodeLanguage, string> = {
    html: `<main>\n  <h1>تجربة HTML حية</h1>\n  <p>عدّل العناصر وشاهد النتيجة فوراً.</p>\n</main>`,
    css: `#lab-target {\n  display: flex;\n  justify-content: center;\n  gap: 12px;\n  padding: 20px;\n}\n.lab-item { border-radius: 14px; }`,
    javascript: presets[0].code,
    vue: presets[3].code
  }
  starterCode.value = defaults[lang]
  currentCode.value = store.getDraft(`sim-free-${lang}-custom`) ?? defaults[lang]
}
</script>

<style scoped>
.simulator-view {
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

.preset-pills {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.lang-bar {
  padding: 10px 14px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.lang-tabs {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.explainer-wrap {
  padding: 16px;
}

.explainer-wrap h3 {
  margin: 0 0 10px;
}
</style>

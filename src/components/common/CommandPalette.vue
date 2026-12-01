<template>
  <Teleport to="body">
    <Transition name="modal-glass">
      <div
        v-if="assistant.commandPaletteOpen"
        class="palette-overlay"
        role="dialog"
        aria-modal="true"
        aria-label="لوحة الأوامر والبحث الشامل"
        @click.self="close"
      >
        <div class="palette-box glass-panel">
          <div class="palette-header">
            <Search :size="18" class="search-icon" />
            <input
              ref="inputRef"
              v-model="query"
              type="text"
              class="palette-input"
              placeholder="ابحث عن درس، مصطلح، مختبر، مشروع، أو أمر (مثل: filter، Vue، الإعدادات)..."
              @keydown="onKeydown"
            />
            <button class="esc-chip" type="button" @click="close">ESC</button>
          </div>

          <div class="palette-results" role="listbox">
            <div v-if="results.length === 0" class="palette-empty">
              <p>لم نجد نتائج مطابقة لـ "{{ query }}"</p>
              <small>جرّب البحث بكلمة مثل: مصفوفة، ref، filter، Flexbox، أو مشروع المهام.</small>
            </div>

            <button
              v-for="(item, idx) in results"
              :key="item.id"
              type="button"
              class="palette-item"
              :class="{ 'is-active': idx === activeIndex }"
              role="option"
              :aria-selected="idx === activeIndex"
              @mouseenter="activeIndex = idx"
              @click="executeItem(item)"
            >
              <span class="item-badge" :class="item.badgeClass">{{ item.groupLabel }}</span>
              <div class="item-main">
                <div class="item-title">{{ item.title }}</div>
                <div class="item-sub">{{ item.subtitle }}</div>
              </div>
              <CornerDownLeft :size="15" class="item-enter-icon" />
            </button>
          </div>

          <div class="palette-footer">
            <span><kbd>↑</kbd> <kbd>↓</kbd> للتنقل</span>
            <span><kbd>Enter</kbd> للانتقال</span>
            <span><kbd>Esc</kbd> للإغلاق</span>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { CornerDownLeft, Search } from 'lucide-vue-next'
import { useAssistantStore } from '@/stores/assistantStore'
import { usePlatformStore } from '@/stores/platformStore'
import { ALL_LESSONS } from '@/data/curriculum'
import { ALL_DICTIONARY_TERMS } from '@/data/dictionary'
import { ALL_PROJECTS } from '@/data/projects'
import { DEBUG_CASES } from '@/data/debugCases'
import { searchDictionary, normalizeArabic } from '@/utils/dictionarySearch'

interface PaletteItem {
  id: string
  groupLabel: string
  badgeClass: string
  title: string
  subtitle: string
  action: () => void
}

const router = useRouter()
const assistant = useAssistantStore()
const store = usePlatformStore()

const inputRef = ref<HTMLInputElement | null>(null)
const query = ref('')
const activeIndex = ref(0)

function close(): void {
  assistant.toggleCommandPalette(false)
}

watch(
  () => assistant.commandPaletteOpen,
  (open) => {
    if (open) {
      query.value = ''
      activeIndex.value = 0
      nextTick(() => inputRef.value?.focus())
    }
  }
)

const staticCommands = computed<PaletteItem[]>(() => [
  {
    id: 'cmd-continue',
    groupLabel: 'متابعة',
    badgeClass: 'badge-cyan',
    title: `العودة إلى آخر درس: ${store.activeLesson.title}`,
    subtitle: `${store.activeLesson.track.toUpperCase()} — متابعة التعلم فوراً`,
    action: () => router.push(`/lessons/${store.activeLesson.id}`)
  },
  {
    id: 'cmd-roadmap',
    groupLabel: 'صفحة',
    badgeClass: 'badge-blue',
    title: 'خريطة التعلم التفاعلية',
    subtitle: 'عرض المسار الكامل من HTML حتى Vue 3 والمشروع النهائي',
    action: () => router.push('/roadmap')
  },
  {
    id: 'cmd-sim',
    groupLabel: 'أداة',
    badgeClass: 'badge-gold',
    title: 'المحاكي البرمجي المتقدم والتنفيذ خطوة بخطوة',
    subtitle: 'محرر حي + تتبع المتغيرات + تصور حركة البيانات',
    action: () => router.push('/simulator')
  },
  {
    id: 'cmd-explainer',
    groupLabel: 'أداة',
    badgeClass: 'badge-cyan',
    title: 'استوديو شرح الكود سطراً بسطر (HTML / CSS / JS)',
    subtitle: 'الصق أي كود أو تصميم CSS واحصل على شرح مباشر بجانب كل سطر مع روابط القاموس',
    action: () => router.push('/explainer')
  },
  {
    id: 'cmd-labs',
    groupLabel: 'مختبرات',
    badgeClass: 'badge-purple',
    title: 'المختبرات التفاعلية (HTML / CSS / JS / Vue)',
    subtitle: 'مختبرات مرئية حرة لتجربة التخطيط والمكونات',
    action: () => router.push('/labs')
  },
  {
    id: 'cmd-thinking',
    groupLabel: 'تفكير',
    badgeClass: 'badge-success',
    title: 'التدريب على التفكير البرمجي (من الفكرة للكود)',
    subtitle: 'تفكيك المشكلة وكتابة الخوارزمية قبل البرمجة',
    action: () => router.push('/thinking')
  },
  {
    id: 'cmd-debug',
    groupLabel: 'تحدي',
    badgeClass: 'badge-error',
    title: 'وضع اكتشاف الأخطاء Debug Mode',
    subtitle: 'إصلاح أخطاء شائعة وفهم رسائل الخطأ الإنجليزية',
    action: () => router.push('/debug')
  },
  {
    id: 'cmd-settings',
    groupLabel: 'إعداد',
    badgeClass: 'badge-blue',
    title: 'الإعدادات والتخصيص والنسخ الاحتياطي',
    subtitle: 'تبديل الثيم، الخطوط، تقليل الحركة، الصوت، التصدير والاستيراد',
    action: () => router.push('/settings')
  }
])

const results = computed<PaletteItem[]>(() => {
  const q = query.value.trim()
  if (!q) {
    return staticCommands.value
  }
  const qNorm = normalizeArabic(q)
  const items: PaletteItem[] = []

  for (const cmd of staticCommands.value) {
    if (normalizeArabic(cmd.title + ' ' + cmd.subtitle).includes(qNorm)) {
      items.push(cmd)
    }
  }

  for (const lesson of ALL_LESSONS) {
    const hay = normalizeArabic(`${lesson.title} ${lesson.subtitle} ${lesson.concepts.join(' ')} ${lesson.track}`)
    if (hay.includes(qNorm)) {
      items.push({
        id: `lesson-${lesson.id}`,
        groupLabel: `درس ${lesson.track.toUpperCase()}`,
        badgeClass: 'badge-blue',
        title: lesson.title,
        subtitle: lesson.subtitle,
        action: () => router.push(`/lessons/${lesson.id}`)
      })
    }
  }

  const dictHits = searchDictionary(ALL_DICTIONARY_TERMS, q, 'all').slice(0, 6)
  for (const hit of dictHits) {
    items.push({
      id: `term-${hit.term.id}`,
      groupLabel: 'قاموس',
      badgeClass: 'badge-cyan',
      title: `${hit.term.term} — ${hit.term.arabicTitle}`,
      subtitle: hit.term.simpleDefinition,
      action: () => router.push({ path: '/dictionary', query: { term: hit.term.id } })
    })
  }

  for (const proj of ALL_PROJECTS) {
    if (normalizeArabic(proj.title + ' ' + proj.subtitle).includes(qNorm)) {
      items.push({
        id: `proj-${proj.id}`,
        groupLabel: 'مشروع',
        badgeClass: 'badge-success',
        title: proj.title,
        subtitle: proj.subtitle,
        action: () => router.push({ path: '/projects', query: { project: proj.id } })
      })
    }
  }

  for (const dbg of DEBUG_CASES) {
    if (normalizeArabic(dbg.title + ' ' + dbg.bugCategory).includes(qNorm)) {
      items.push({
        id: `dbg-${dbg.id}`,
        groupLabel: 'Debug',
        badgeClass: 'badge-error',
        title: dbg.title,
        subtitle: dbg.englishError,
        action: () => router.push({ path: '/debug', query: { case: dbg.id } })
      })
    }
  }

  return items.slice(0, 14)
})

watch(results, () => {
  activeIndex.value = 0
})

function executeItem(item: PaletteItem): void {
  item.action()
  close()
}

function onKeydown(e: KeyboardEvent): void {
  if (e.isComposing || e.keyCode === 229) return
  if (e.key === 'ArrowDown') {
    e.preventDefault()
    if (results.value.length > 0) {
      activeIndex.value = (activeIndex.value + 1) % results.value.length
    }
  } else if (e.key === 'ArrowUp') {
    e.preventDefault()
    if (results.value.length > 0) {
      activeIndex.value = (activeIndex.value - 1 + results.value.length) % results.value.length
    }
  } else if (e.key === 'Enter') {
    e.preventDefault()
    const item = results.value[activeIndex.value]
    if (item) executeItem(item)
  } else if (e.key === 'Escape') {
    e.preventDefault()
    close()
  }
}
</script>

<style scoped>
.palette-overlay {
  position: fixed;
  inset: 0;
  z-index: 100;
  display: grid;
  place-items: start center;
  padding: min(12vh, 96px) 16px 24px;
  background: rgba(5, 7, 12, 0.68);
  backdrop-filter: blur(8px);
}

.palette-box {
  width: min(680px, 100%);
  overflow: hidden;
  border-color: var(--border-hover);
  box-shadow: var(--shadow-lg), 0 0 40px var(--accent-glow);
}

.palette-header {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 14px 16px;
  border-bottom: 1px solid var(--border-subtle);
}

.search-icon {
  color: var(--accent-primary);
  flex-shrink: 0;
}

.palette-input {
  flex: 1;
  background: transparent;
  border: none;
  outline: none;
  font-size: 0.98rem;
  color: var(--text-primary);
}

.esc-chip {
  padding: 4px 8px;
  border-radius: 6px;
  border: 1px solid var(--border-subtle);
  background: var(--bg-surface-elevated);
  font-size: 0.72rem;
  color: var(--text-secondary);
}

.palette-results {
  max-height: 410px;
  overflow-y: auto;
  padding: 8px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.palette-item {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  border: 1px solid transparent;
  border-radius: 12px;
  background: transparent;
  text-align: right;
  transition: background-color 140ms ease, border-color 140ms ease;
}

.palette-item.is-active {
  background: var(--accent-soft);
  border-color: rgba(86, 139, 255, 0.34);
}

.item-badge {
  padding: 3px 9px;
  border-radius: 99px;
  font-size: 0.72rem;
  font-weight: 700;
  flex-shrink: 0;
}

.item-main {
  flex: 1;
  min-width: 0;
}

.item-title {
  font-size: 0.92rem;
  font-weight: 600;
  color: var(--text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.item-sub {
  font-size: 0.78rem;
  color: var(--text-secondary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.item-enter-icon {
  color: var(--text-muted);
  opacity: 0;
}

.palette-item.is-active .item-enter-icon {
  opacity: 1;
  color: var(--accent-primary);
}

.palette-empty {
  padding: 28px 16px;
  text-align: center;
  color: var(--text-secondary);
}

.palette-footer {
  display: flex;
  justify-content: flex-start;
  gap: 16px;
  padding: 10px 16px;
  border-top: 1px solid var(--border-subtle);
  font-size: 0.76rem;
  color: var(--text-muted);
}
</style>

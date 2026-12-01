<template>
  <div class="app-shell" :class="{ 'is-focus': store.settings.focusMode, 'rail-expanded': railExpanded }">
    <AmbientBackdrop :calm="isCalmRoute" />

    <!-- Desktop Right Primary Navigation Rail (RTL start edge) -->
    <aside
      v-if="!store.settings.focusMode"
      class="primary-rail glass-panel"
      aria-label="التنقل الرئيسي"
    >
      <div class="rail-top">
        <RouterLink to="/" class="brand-btn" aria-label="العودة للرئيسية">
          <MadarLogo size="sm" :show-text="railExpanded" />
        </RouterLink>
        <button
          type="button"
          class="rail-collapse-btn"
          :title="railExpanded ? 'طي القائمة' : 'توسيع القائمة'"
          :aria-label="railExpanded ? 'طي القائمة' : 'توسيع القائمة'"
          @click="railExpanded = !railExpanded"
        >
          <PanelRightClose v-if="railExpanded" :size="16" />
          <PanelRightOpen v-else :size="16" />
        </button>
      </div>

      <!-- Primary Quick Continue CTA (like reference Image 1) -->
      <RouterLink
        :to="`/lessons/${store.activeLesson.id}`"
        class="rail-cta"
        :title="`متابعة: ${store.activeLesson.title}`"
      >
        <Play :size="16" />
        <span v-if="railExpanded">متابعة الدرس</span>
      </RouterLink>

      <!-- Main Navigation Links with Active Luminous Pill -->
      <nav class="rail-nav">
        <RouterLink
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          class="rail-link"
          :class="{ active: isNavActive(item) }"
          :title="!railExpanded ? item.label : undefined"
        >
          <span class="rail-icon-wrap">
            <component :is="item.icon" :size="18" />
          </span>
          <span v-if="railExpanded" class="rail-label">{{ item.label }}</span>
          <span v-if="!railExpanded" class="rail-tooltip">{{ item.label }}</span>
        </RouterLink>
      </nav>

      <div class="rail-bottom">
        <RouterLink
          to="/settings"
          class="rail-link"
          :class="{ active: route.path === '/settings' }"
          :title="!railExpanded ? 'الإعدادات' : undefined"
        >
          <span class="rail-icon-wrap">
            <Settings :size="18" />
          </span>
          <span v-if="railExpanded" class="rail-label">الإعدادات</span>
          <span v-if="!railExpanded" class="rail-tooltip">الإعدادات</span>
        </RouterLink>

        <div v-if="railExpanded" class="rail-progress-mini">
          <div class="mini-row">
            <span>الإتقان العام</span>
            <strong class="tabular-nums">{{ store.overallMasteryPercent }}%</strong>
          </div>
          <div class="mini-bar">
            <div class="mini-fill" :style="{ width: `${store.overallMasteryPercent}%` }"></div>
          </div>
        </div>
      </div>
    </aside>

    <!-- Main Column: Top Bar + Route Content -->
    <div class="main-column">
      <header class="top-bar glass-panel">
        <div class="top-right">
          <button
            type="button"
            class="mobile-brand-btn"
            aria-label="فتح القائمة"
            @click="mobileMenuOpen = true"
          >
            <Menu :size="19" />
          </button>

          <div class="crumb-pill">
            <span class="crumb-dot"></span>
            <span>{{ currentSectionTitle }}</span>
          </div>
        </div>

        <!-- Centered Command Palette Trigger Pill -->
        <button
          type="button"
          class="command-trigger"
          aria-label="فتح البحث الشامل Ctrl+K"
          @click="assistant.toggleCommandPalette(true)"
        >
          <Search :size="15" />
          <span class="cmd-placeholder">بحث سريع عن درس أو مصطلح أو أمر...</span>
          <kbd class="cmd-kbd">Ctrl+K</kbd>
        </button>

        <!-- Right-to-Left Left Utilities -->
        <div class="top-actions">
          <button
            type="button"
            class="icon-pill"
            title="القاموس السريع (Ctrl+Shift+D)"
            aria-label="فتح القاموس السريع"
            @click="assistant.openQuickTerm()"
          >
            <BookOpen :size="16" />
            <span class="hide-sm">القاموس السريع</span>
          </button>

          <button
            type="button"
            class="icon-pill"
            :class="{ 'is-on': store.settings.welcomeChime || store.settings.uiSounds }"
            :title="soundActive ? 'كتم الأصوات' : 'تشغيل الصوت الترحيبي والمؤثرات'"
            aria-label="التحكم بالصوت"
            @click="toggleAudioQuick"
          >
            <Volume2 v-if="soundActive" :size="16" />
            <VolumeX v-else :size="16" />
          </button>

          <button
            type="button"
            class="icon-pill"
            :class="{ 'is-on': store.settings.focusMode }"
            title="وضع التركيز"
            aria-label="تبديل وضع التركيز"
            @click="store.updateSettings({ focusMode: !store.settings.focusMode })"
          >
            <Maximize v-if="!store.settings.focusMode" :size="16" />
            <Minimize v-else :size="16" />
          </button>

          <button
            type="button"
            class="icon-pill assistant-btn"
            title="المساعد التعليمي السياقي"
            aria-label="فتح المساعد التعليمي"
            @click="assistant.openAssistant()"
          >
            <Sparkles :size="16" />
            <span class="hide-sm">المساعد</span>
          </button>
        </div>
      </header>

      <!-- Route Storage Warning Banner if any -->
      <div v-if="store.storageError" class="storage-alert" role="alert">
        <span>⚠️ {{ store.storageError }}</span>
        <RouterLink to="/settings" class="btn btn-sm">إدارة النسخ الاحتياطي</RouterLink>
      </div>

      <!-- Page Viewport with Smooth RTL Transition -->
      <main class="workspace-canvas" id="main-content">
        <slot />
      </main>
    </div>

    <!-- Mobile Bottom Glass Navigation Dock -->
    <nav v-if="!store.settings.focusMode" class="mobile-dock glass-panel" aria-label="التنقل على الجوال">
      <RouterLink
        v-for="item in mobileNavItems"
        :key="item.to"
        :to="item.to"
        class="dock-link"
        :class="{ active: isNavActive(item) }"
      >
        <component :is="item.icon" :size="18" />
        <span>{{ item.shortLabel }}</span>
      </RouterLink>
      <button type="button" class="dock-link" @click="mobileMenuOpen = true">
        <LayoutGrid :size="18" />
        <span>المزيد</span>
      </button>
    </nav>

    <!-- Mobile Full Drawer Menu -->
    <Teleport to="body">
      <Transition name="drawer-rtl">
        <div v-if="mobileMenuOpen" class="mobile-drawer-overlay" @click.self="mobileMenuOpen = false">
          <div class="mobile-drawer glass-panel">
            <div class="m-drawer-head">
              <MadarLogo size="sm" />
              <button class="btn btn-ghost btn-sm" aria-label="إغلاق القائمة" @click="mobileMenuOpen = false">
                <X :size="18" />
              </button>
            </div>
            <nav class="m-drawer-links">
              <RouterLink
                v-for="item in [...navItems, { to: '/settings', label: 'الإعدادات والنسخ الاحتياطي', shortLabel: 'الإعدادات', icon: Settings }]"
                :key="item.to"
                :to="item.to"
                class="m-drawer-item"
                :class="{ active: isNavActive(item) }"
                @click="mobileMenuOpen = false"
              >
                <component :is="item.icon" :size="18" />
                <span>{{ item.label }}</span>
              </RouterLink>
            </nav>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- Global Modals & Drawers -->
    <CommandPalette />
    <QuickDictionaryModal />
    <LearningAssistantDrawer />
    <ToastContainer />
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, RouterLink } from 'vue-router'
import {
  BookOpen,
  Bug,
  Code2,
  Compass,
  FlaskConical,
  FolderKanban,
  Home,
  LayoutGrid,
  Lightbulb,
  Map,
  Maximize,
  Menu,
  Minimize,
  PanelRightClose,
  PanelRightOpen,
  Play,
  Search,
  Settings,
  Sparkles,
  Volume2,
  VolumeX,
  X
} from 'lucide-vue-next'
import AmbientBackdrop from './AmbientBackdrop.vue'
import MadarLogo from '@/components/brand/MadarLogo.vue'
import CommandPalette from '@/components/common/CommandPalette.vue'
import QuickDictionaryModal from '@/components/common/QuickDictionaryModal.vue'
import LearningAssistantDrawer from '@/components/common/LearningAssistantDrawer.vue'
import ToastContainer from '@/components/common/ToastContainer.vue'
import { usePlatformStore } from '@/stores/platformStore'
import { useAssistantStore } from '@/stores/assistantStore'
import { audioEngine } from '@/services/audioEngine'

const route = useRoute()
const store = usePlatformStore()
const assistant = useAssistantStore()

const railExpanded = ref(false)
const mobileMenuOpen = ref(false)

const navItems = [
  { to: '/', label: 'لوحة التحكم', shortLabel: 'الرئيسية', icon: Home },
  { to: '/roadmap', label: 'خريطة التعلم', shortLabel: 'الخريطة', icon: Map },
  { to: `/lessons/${store.activeLesson.id}`, matchPrefix: '/lessons', label: 'الدروس التفاعلية', shortLabel: 'الدروس', icon: Compass },
  { to: '/simulator', label: 'المحاكي المتقدم', shortLabel: 'المحاكي', icon: Code2 },
  { to: '/explainer', label: 'شرح سطر بسطر', shortLabel: 'اشرح لي', icon: Sparkles },
  { to: '/labs', label: 'مختبرات البرمجة', shortLabel: 'المختبرات', icon: FlaskConical },
  { to: '/dictionary', label: 'القاموس الذكي', shortLabel: 'القاموس', icon: BookOpen },
  { to: '/projects', label: 'المشاريع العملية', shortLabel: 'المشاريع', icon: FolderKanban },
  { to: '/thinking', label: 'التفكير البرمجي', shortLabel: 'التفكير', icon: Lightbulb },
  { to: '/debug', label: 'اكتشاف الأخطاء', shortLabel: 'الأخطاء', icon: Bug }
]

const mobileNavItems = [navItems[0], navItems[2], navItems[4], navItems[6]]

function isNavActive(item: { to: string; matchPrefix?: string }): boolean {
  if (item.to === '/') return route.path === '/'
  const prefix = item.matchPrefix || item.to
  return route.path.startsWith(prefix)
}

const currentSectionTitle = computed(() => {
  const matched = navItems.find((i) => isNavActive(i))
  if (route.path === '/settings') return 'الإعدادات والتخصيص'
  return matched ? matched.label : 'مَدار كود'
})

const isCalmRoute = computed(() => {
  return (
    store.settings.focusMode ||
    route.path.startsWith('/lessons') ||
    route.path.startsWith('/simulator') ||
    route.path.startsWith('/explainer') ||
    route.path.startsWith('/debug')
  )
})

const soundActive = computed(() => store.settings.welcomeChime || store.settings.uiSounds)

function toggleAudioQuick(): void {
  const next = !soundActive.value
  store.updateSettings({ welcomeChime: next, uiSounds: next })
  if (next) {
    audioEngine.playWelcomeChime(store.settings.soundVolume, true)
  }
}
</script>

<style scoped>
.app-shell {
  position: relative;
  display: flex;
  min-height: 100vh;
  padding: 14px;
  gap: 14px;
}

.primary-rail {
  position: sticky;
  top: 14px;
  height: calc(100vh - 28px);
  width: 72px;
  flex-shrink: 0;
  padding: 12px 10px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  z-index: 20;
  transition: width 240ms var(--ease-smooth);
}

.rail-expanded .primary-rail {
  width: 222px;
}

.rail-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
}

.rail-collapse-btn {
  width: 28px;
  height: 28px;
  display: grid;
  place-items: center;
  border-radius: 8px;
  background: transparent;
  border: 1px solid transparent;
  color: var(--text-muted);
}

.rail-collapse-btn:hover {
  color: var(--text-primary);
  background: rgba(255, 255, 255, 0.06);
}

.rail-cta {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 40px;
  border-radius: 12px;
  background: var(--active-pill-gradient);
  color: #090C14;
  font-weight: 700;
  font-size: 0.86rem;
  box-shadow: 0 6px 20px var(--accent-glow);
  transition: transform 160ms ease, filter 160ms ease;
}

.rail-cta:hover {
  transform: translateY(-1px);
  filter: brightness(1.06);
}

.rail-nav {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
  overflow-y: auto;
  overflow-x: hidden;
}

.rail-link {
  position: relative;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 9px 12px;
  border-radius: 12px;
  color: var(--text-secondary);
  font-size: 0.88rem;
  font-weight: 500;
  transition: color 180ms ease, background-color 180ms ease, box-shadow 180ms ease;
}

.rail-link:hover {
  color: var(--text-primary);
  background: rgba(255, 255, 255, 0.05);
}

.rail-link.active {
  color: var(--text-primary);
  background: var(--accent-soft);
  box-shadow: inset 0 0 0 1px rgba(98, 217, 232, 0.28), 0 4px 18px var(--accent-glow);
}

.rail-link.active .rail-icon-wrap {
  color: var(--cyan);
}

.rail-icon-wrap {
  display: grid;
  place-items: center;
  flex-shrink: 0;
}

.rail-label {
  white-space: nowrap;
}

.rail-tooltip {
  position: fixed;
  opacity: 0;
  pointer-events: none;
  padding: 5px 10px;
  border-radius: 8px;
  background: var(--bg-surface-elevated);
  border: 1px solid var(--border-hover);
  font-size: 0.78rem;
  white-space: nowrap;
  transform: translateX(-16px);
  transition: opacity 150ms ease;
  z-index: 60;
}

.rail-link:hover .rail-tooltip {
  opacity: 0; /* Keep clean native title tooltip without fixed position drift */
}

.rail-bottom {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding-top: 8px;
  border-top: 1px solid var(--border-subtle);
}

.rail-progress-mini {
  padding: 8px 10px;
  border-radius: 10px;
  background: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  font-size: 0.76rem;
}

.mini-row {
  display: flex;
  justify-content: space-between;
  margin-bottom: 5px;
}

.mini-bar {
  height: 5px;
  border-radius: 99px;
  background: rgba(255, 255, 255, 0.08);
  overflow: hidden;
}

.mini-fill {
  height: 100%;
  background: var(--active-pill-gradient);
  border-radius: 99px;
  transition: width 300ms var(--ease-smooth);
}

.main-column {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.top-bar {
  position: sticky;
  top: 14px;
  z-index: 18;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 14px;
  min-height: 58px;
}

.top-right,
.top-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.mobile-brand-btn {
  display: none;
  width: 36px;
  height: 36px;
  place-items: center;
  border-radius: 10px;
  background: var(--bg-surface-elevated);
  border: 1px solid var(--border-subtle);
}

.crumb-pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 5px 12px;
  border-radius: 99px;
  background: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  font-size: 0.85rem;
  font-weight: 600;
}

.crumb-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--active-pill-gradient);
}

.command-trigger {
  flex: 1;
  max-width: 400px;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 14px;
  border-radius: 99px;
  background: var(--bg-main);
  border: 1px solid var(--border-subtle);
  color: var(--text-muted);
  font-size: 0.85rem;
  transition: border-color 180ms ease, box-shadow 180ms ease;
}

.command-trigger:hover {
  border-color: var(--border-hover);
  color: var(--text-secondary);
}

.cmd-placeholder {
  flex: 1;
  text-align: right;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.icon-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 36px;
  padding: 0 11px;
  border-radius: 99px;
  background: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  color: var(--text-secondary);
  font-size: 0.82rem;
  font-weight: 600;
  transition: all 160ms ease;
}

.icon-pill:hover {
  color: var(--text-primary);
  border-color: var(--border-hover);
}

.icon-pill.is-on {
  background: var(--accent-soft);
  border-color: rgba(86, 139, 255, 0.36);
  color: var(--cyan);
}

.assistant-btn {
  border-color: rgba(154, 120, 255, 0.32);
  color: var(--purple);
}

.storage-alert {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 14px;
  border-radius: 12px;
  background: rgba(234, 196, 92, 0.12);
  border: 1px solid rgba(234, 196, 92, 0.36);
  font-size: 0.86rem;
}

.workspace-canvas {
  flex: 1;
  min-width: 0;
  padding-bottom: 28px;
}

.mobile-dock {
  display: none;
}

@media (max-width: 900px) {
  .app-shell {
    padding: 10px;
    gap: 10px;
  }
  .primary-rail {
    display: none;
  }
  .mobile-brand-btn {
    display: grid;
    width: 34px;
    height: 34px;
  }
  .top-bar {
    padding: 8px 10px;
    gap: 6px;
    min-height: 52px;
  }
  .top-right,
  .top-actions {
    gap: 5px;
    min-width: 0;
  }
  .crumb-pill {
    padding: 4px 9px;
    font-size: 0.76rem;
    white-space: nowrap;
    max-width: 112px;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .cmd-placeholder,
  .cmd-kbd,
  .hide-sm {
    display: none;
  }
  .command-trigger {
    flex: 0 0 34px;
    width: 34px;
    height: 34px;
    max-width: 34px;
    justify-content: center;
    padding: 0;
  }
  .icon-pill {
    min-height: 34px;
    min-width: 34px;
    padding: 0 8px;
    justify-content: center;
  }
  .mobile-dock {
    position: fixed;
    bottom: 10px;
    left: 12px;
    right: 12px;
    z-index: 40;
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    padding: 6px;
    border-radius: 18px;
  }
  .dock-link {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 2px;
    padding: 6px 4px;
    border-radius: 12px;
    font-size: 0.7rem;
    color: var(--text-secondary);
    background: transparent;
    border: none;
  }
  .dock-link.active {
    color: var(--cyan);
    background: var(--accent-soft);
  }
  .workspace-canvas {
    padding-bottom: 84px;
  }
}

.mobile-drawer-overlay {
  position: fixed;
  inset: 0;
  z-index: 95;
  background: rgba(5, 7, 12, 0.65);
  display: flex;
  justify-content: flex-start;
}

.mobile-drawer {
  width: min(300px, 85vw);
  height: 100%;
  border-radius: 0;
  padding: 18px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  overflow-y: auto;
}

.m-drawer-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.m-drawer-links {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.m-drawer-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 11px 12px;
  border-radius: 12px;
  color: var(--text-secondary);
  font-weight: 600;
}

.m-drawer-item.active {
  background: var(--accent-soft);
  color: var(--text-primary);
}
</style>

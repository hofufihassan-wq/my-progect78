<template>
  <div class="settings-page">
    <header class="page-head glass-panel">
      <div>
        <h1>الإعدادات والتخصيص والنسخ الاحتياطي</h1>
        <p>خصص المظهر والخطوط والحركة والصوت واحفظ تقدمك محلياً في ملف JSON آمن ومفحوص.</p>
      </div>
      <span class="badge badge-cyan">التخزين المستقل: madar_code_platform_v1</span>
    </header>

    <div class="settings-grid">
      <!-- Appearance & Accent -->
      <section class="surface-card pad-box">
        <h2>المظهر والألوان</h2>

        <div class="setting-row">
          <div>
            <strong>نمط الإضاءة (Theme)</strong>
            <small>اختر بين الواجهة الداكنة العميقة أو النهارية عالية التباين</small>
          </div>
          <div class="seg-btns">
            <button
              type="button"
              class="btn btn-sm"
              :class="{ 'btn-primary': store.settings.theme === 'dark' }"
              @click="store.updateSettings({ theme: 'dark' })"
            >
              الداكن الفخم
            </button>
            <button
              type="button"
              class="btn btn-sm"
              :class="{ 'btn-primary': store.settings.theme === 'light' }"
              @click="store.updateSettings({ theme: 'light' })"
            >
              الفاتح المريح
            </button>
          </div>
        </div>

        <div class="setting-row">
          <div>
            <strong>لون التمييز والإضاءات</strong>
            <small>ينعكس على الأزرار النشطة ومؤشرات التقدم والوهج المحيطي</small>
          </div>
          <div class="accent-dots">
            <button
              v-for="acc in accentOptions"
              :key="acc.id"
              type="button"
              class="accent-dot"
              :class="{ active: store.settings.accent === acc.id }"
              :style="{ background: acc.color }"
              :aria-label="acc.label"
              :title="acc.label"
              @click="store.updateSettings({ accent: acc.id })"
            ></button>
          </div>
        </div>

        <div class="setting-row">
          <div>
            <strong>حجم نص الواجهة</strong>
            <small>تناسب مريح لمختلف الشاشات</small>
          </div>
          <div class="seg-btns">
            <button
              v-for="sc in scales"
              :key="sc.id"
              type="button"
              class="btn btn-sm"
              :class="{ 'btn-primary': store.settings.uiScale === sc.id }"
              @click="store.updateSettings({ uiScale: sc.id })"
            >
              {{ sc.label }}
            </button>
          </div>
        </div>
      </section>

      <!-- Editor & Simulator Settings -->
      <section class="surface-card pad-box">
        <h2>محرر الأكواد والمحاكي</h2>

        <div class="setting-row">
          <div>
            <strong>حجم خط المحرر ({{ store.settings.editorFontSize }}px)</strong>
            <small>ينطبق على CodeMirror وأكواد الشرح</small>
          </div>
          <input
            :value="store.settings.editorFontSize"
            type="range"
            min="12"
            max="20"
            aria-label="حجم خط المحرر"
            @input="store.updateSettings({ editorFontSize: Number(($event.target as HTMLInputElement).value) })"
          />
        </div>

        <div class="setting-row">
          <div>
            <strong>خط المحرر</strong>
          </div>
          <select
            :value="store.settings.editorFontFamily"
            class="set-select"
            aria-label="نوع خط المحرر"
            @change="store.updateSettings({ editorFontFamily: ($event.target as HTMLSelectElement).value as EditorFontFamily })"
          >
            <option value="jetbrains">JetBrains Mono (الافتراضي)</option>
            <option value="consolas">Consolas / Cascadia</option>
            <option value="system">System Monospace</option>
          </select>
        </div>

        <div class="setting-row">
          <div>
            <strong>إظهار أرقام الأسطر</strong>
          </div>
          <button
            type="button"
            class="btn btn-sm"
            :class="{ 'btn-primary': store.settings.showLineNumbers }"
            @click="store.updateSettings({ showLineNumbers: !store.settings.showLineNumbers })"
          >
            {{ store.settings.showLineNumbers ? 'مفعّل ✓' : 'مخفي' }}
          </button>
        </div>

        <div class="setting-row">
          <div>
            <strong>سرعة التتبع التلقائي الافتراضية</strong>
          </div>
          <select
            :value="store.settings.simulatorSpeed"
            class="set-select"
            aria-label="سرعة المحاكي"
            @change="store.updateSettings({ simulatorSpeed: ($event.target as HTMLSelectElement).value as 'slow' | 'normal' | 'fast' })"
          >
            <option value="slow">بطيء</option>
            <option value="normal">متوسط</option>
            <option value="fast">سريع</option>
          </select>
        </div>
      </section>

      <!-- Motion & Ambient Sound -->
      <section class="surface-card pad-box">
        <h2>الحركة والصوت الترحيبي</h2>

        <div class="setting-row">
          <div>
            <strong>تقليل الحركات (Reduce Motion)</strong>
            <small>يلغي الانتقالات والحركات الكبيرة للراحة أو الأجهزة المتوسطة</small>
          </div>
          <button
            type="button"
            class="btn btn-sm"
            :class="{ 'btn-primary': store.settings.reduceMotion }"
            @click="store.updateSettings({ reduceMotion: !store.settings.reduceMotion })"
          >
            {{ store.settings.reduceMotion ? 'مفعّل ✓' : 'معطّل' }}
          </button>
        </div>

        <div class="setting-row">
          <div>
            <strong>الخلفية المحيطية المتحركة</strong>
            <small>جزيئات وتوهج هادئ في الترحيب ولوحة التحكم</small>
          </div>
          <button
            type="button"
            class="btn btn-sm"
            :class="{ 'btn-primary': store.settings.ambientMotion }"
            @click="store.updateSettings({ ambientMotion: !store.settings.ambientMotion })"
          >
            {{ store.settings.ambientMotion ? 'مفعّلة ✓' : 'متوقفة' }}
          </button>
        </div>

        <div class="setting-row">
          <div>
            <strong>الصوت الترحيبي الخفيف عند الدخول</strong>
            <small>نغمة افتتاحية هادئة بأسلوب Comet عند بدء الجلسة</small>
          </div>
          <div class="seg-btns">
            <button
              type="button"
              class="btn btn-sm"
              :class="{ 'btn-primary': store.settings.welcomeChime }"
              @click="store.updateSettings({ welcomeChime: !store.settings.welcomeChime })"
            >
              {{ store.settings.welcomeChime ? 'مفعّل ✓' : 'صامت' }}
            </button>
            <button type="button" class="btn btn-sm" @click="testChime">
              <Volume2 :size="14" />
              تجربة الصوت
            </button>
          </div>
        </div>

        <div class="setting-row">
          <div>
            <strong>مؤثرات صوتية خفيفة للتفاعل</strong>
            <small>عند النجاح في التمرين أو اكتشاف خطأ</small>
          </div>
          <button
            type="button"
            class="btn btn-sm"
            :class="{ 'btn-primary': store.settings.uiSounds }"
            @click="store.updateSettings({ uiSounds: !store.settings.uiSounds })"
          >
            {{ store.settings.uiSounds ? 'مفعّلة ✓' : 'مغلقة' }}
          </button>
        </div>
      </section>

      <!-- Data Backup, Import & Reset -->
      <section class="surface-card pad-box">
        <h2>إدارة البيانات والنسخ الاحتياطي</h2>
        <p class="honest-box">
          تُحفظ بياناتك محلياً في متصفحك فقط ولا توجد مزامنة سحابية بين الأجهزة حالياً؛ ننصح بتصدير نسخة JSON دورياً للاحتفاظ بأعمالك.
        </p>

        <div class="backup-actions">
          <button type="button" class="btn btn-primary" @click="downloadBackup">
            <Download :size="16" />
            تصدير نسخة احتياطية JSON
          </button>

          <label class="btn import-label">
            <Upload :size="16" />
            استيراد نسخة احتياطية JSON
            <input type="file" accept=".json,application/json" hidden @change="handleImport" />
          </label>

          <button type="button" class="btn" @click="reopenOnboarding">
            إعادة عرض شاشة الترحيب وتقييم المستوى
          </button>
        </div>

        <div v-if="importError" class="err-box">{{ importError }}</div>

        <div class="danger-zone">
          <div>
            <strong>إعادة ضبط جميع البيانات</strong>
            <small>يمسح التقدم والمسودات والمفضلة من التخزين المحلي.</small>
          </div>
          <button
            v-if="!confirmReset"
            type="button"
            class="btn btn-danger btn-sm"
            @click="confirmReset = true"
          >
            مسح البيانات
          </button>
          <div v-else class="seg-btns">
            <button type="button" class="btn btn-danger btn-sm" @click="executeReset">تأكيد المسح النهائي</button>
            <button type="button" class="btn btn-sm" @click="confirmReset = false">إلغاء</button>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { Download, Upload, Volume2 } from 'lucide-vue-next'
import { usePlatformStore } from '@/stores/platformStore'
import { useToastStore } from '@/stores/toastStore'
import { audioEngine } from '@/services/audioEngine'
import type { AccentPreset, EditorFontFamily } from '@/types'

const store = usePlatformStore()
const toast = useToastStore()

const confirmReset = ref(false)
const importError = ref('')

const accentOptions: { id: AccentPreset; label: string; color: string }[] = [
  { id: 'electric', label: 'أزرق مداري', color: '#568BFF' },
  { id: 'purple', label: 'بنفسجي مضيء', color: '#9A78FF' },
  { id: 'cyan', label: 'سماوي صافي', color: '#62D9E8' },
  { id: 'gold', label: 'ذهبي دافئ', color: '#EAC45C' },
  { id: 'emerald', label: 'أخضر زمردي', color: '#3DDC97' }
]

const scales = [
  { id: 'sm' as const, label: 'صغير' },
  { id: 'md' as const, label: 'قياسي' },
  { id: 'lg' as const, label: 'كبير' }
]

function testChime(): void {
  audioEngine.playWelcomeChime(store.settings.soundVolume, true)
}

function downloadBackup(): void {
  const json = store.exportBackupJson()
  const blob = new Blob([json], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `madar-code-backup-${new Date().toISOString().slice(0, 10)}.json`
  a.click()
  URL.revokeObjectURL(url)
  toast.push('تم تصدير النسخة الاحتياطية بنجاح', 'success')
}

async function handleImport(event: Event): Promise<void> {
  importError.value = ''
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  try {
    const text = await file.text()
    const res = store.importBackupJson(text)
    if (res.ok) {
      toast.push('تم استيراد البيانات واستعادتها بأمان!', 'success')
    } else {
      importError.value = res.error || 'ملف غير صالح'
      toast.push('رُفض ملف الاستيراد', 'error', importError.value)
    }
  } catch {
    importError.value = 'تعذر قراءة الملف المختار.'
  } finally {
    input.value = ''
  }
}

function reopenOnboarding(): void {
  store.profile.onboardingCompleted = false
  store.persist(true)
}

function executeReset(): void {
  store.resetAllData()
  confirmReset.value = false
  toast.push('تم تصفير جميع البيانات المحلية', 'info')
}
</script>

<style scoped>
.settings-page {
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

.settings-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
  gap: 14px;
}

.pad-box {
  padding: 18px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.pad-box h2 {
  margin: 0;
  font-size: 1.1rem;
  border-bottom: 1px solid var(--border-subtle);
  padding-bottom: 8px;
}

.setting-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.setting-row strong { display: block; font-size: 0.9rem; }
.setting-row small { display: block; font-size: 0.78rem; color: var(--text-secondary); }

.seg-btns {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.accent-dots {
  display: flex;
  gap: 8px;
}

.accent-dot {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  border: 2px solid transparent;
  transition: transform 150ms ease;
}

.accent-dot.active {
  border-color: #fff;
  transform: scale(1.16);
  box-shadow: 0 0 14px rgba(255, 255, 255, 0.35);
}

.set-select {
  padding: 7px 10px;
  border-radius: 9px;
  background: var(--bg-main);
  border: 1px solid var(--border-subtle);
  font-size: 0.86rem;
}

.honest-box {
  margin: 0;
  padding: 10px 12px;
  border-radius: 10px;
  background: rgba(86, 139, 255, 0.08);
  border: 1px solid rgba(86, 139, 255, 0.22);
  font-size: 0.83rem;
  color: var(--text-secondary);
}

.backup-actions {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.import-label {
  cursor: pointer;
}

.err-box {
  padding: 10px;
  border-radius: 10px;
  background: rgba(255, 100, 124, 0.12);
  border: 1px solid rgba(255, 100, 124, 0.34);
  color: var(--error);
  font-size: 0.84rem;
}

.danger-zone {
  margin-top: 6px;
  padding: 12px;
  border-radius: 12px;
  border: 1px solid rgba(255, 100, 124, 0.28);
  background: rgba(255, 100, 124, 0.06);
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.danger-zone strong { display: block; font-size: 0.88rem; color: var(--error); }
.danger-zone small { font-size: 0.78rem; color: var(--text-secondary); }
</style>

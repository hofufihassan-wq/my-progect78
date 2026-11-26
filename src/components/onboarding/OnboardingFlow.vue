<template>
  <div class="onboarding-screen" role="dialog" aria-modal="true" aria-label="تجربة الترحيب والانطلاق">
    <AmbientBackdrop />

    <div class="onboarding-shell glass-panel">
      <!-- Top Bar with Sound Toggle & Skip -->
      <div class="onboard-top">
        <button
          type="button"
          class="sound-chip"
          :class="{ active: store.settings.welcomeChime }"
          @click="toggleAndTestWelcomeAudio"
        >
          <Volume2 v-if="store.settings.welcomeChime" :size="15" />
          <VolumeX v-else :size="15" />
          <span>{{ soundLabel }}</span>
        </button>

        <button type="button" class="btn btn-ghost btn-sm" @click="skipOnboarding">
          تخطي والاستكشاف مباشرة
          <ArrowLeft :size="15" />
        </button>
      </div>

      <Transition name="page-orbit" mode="out-in">
        <!-- Step 0: Sleek Futuristic Welcome Splash -->
        <div v-if="step === 0" key="welcome" class="welcome-stage">
          <div class="emblem-halo">
            <MadarLogo size="lg" :show-text="false" animated />
          </div>
          <h1 class="welcome-title">
            مرحباً بك في <span class="text-gradient">مَدار كود</span>
          </h1>
          <p class="welcome-subtitle">
            بيئة عربية تفاعلية تعلّمك البرمجة من الصفر — خطوة بخطوة مع محاكي تنفيذ حي، مختبرات بصرية، وقاموس برمجي ذكي حتى بناء مشاريع حقيقية.
          </p>

          <div class="tech-pills">
            <span class="badge badge-cyan">HTML5</span>
            <span class="badge badge-purple">CSS3</span>
            <span class="badge badge-gold">JavaScript</span>
            <span class="badge badge-success">Vue 3</span>
          </div>

          <div class="welcome-cta">
            <button type="button" class="btn btn-primary btn-lg start-btn" @click="startAssessment">
              <Sparkles :size="18" />
              ابدأ رحلة التعلّم
            </button>
            <button type="button" class="btn btn-lg" @click="skipOnboarding">
              الدخول إلى المنصة مباشرة
            </button>
          </div>
        </div>

        <!-- Step 1: Quick Assessment (4 short optional choices) -->
        <div v-else-if="step === 1" key="questions" class="assess-stage">
          <div class="assess-head">
            <h2>خصص مسارك خلال 20 ثانية</h2>
            <p>اختياري — تساعدنا إجاباتك في اقتراح نقطة البداية الأنسب لك.</p>
          </div>

          <div class="questions-grid">
            <!-- Q1 Name & Experience -->
            <div class="q-block">
              <label class="q-label" for="learner-name">ما اسمك؟ (اختياري)</label>
              <input
                id="learner-name"
                v-model.trim="name"
                type="text"
                class="text-input"
                placeholder="مثلاً: سارة أو أحمد"
              />
            </div>

            <div class="q-block">
              <span class="q-label">1. هل سبق لك تعلم البرمجة؟</span>
              <div class="choice-row">
                <button
                  v-for="opt in expOptions"
                  :key="opt.id"
                  type="button"
                  class="choice-chip"
                  :class="{ selected: experience === opt.id }"
                  @click="experience = opt.id"
                >
                  {{ opt.label }}
                </button>
              </div>
            </div>

            <!-- Q2 Known tech -->
            <div class="q-block">
              <span class="q-label">2. ما التقنيات التي لديك فكرة عنها؟</span>
              <div class="choice-row">
                <button
                  v-for="tech in techOptions"
                  :key="tech.id"
                  type="button"
                  class="choice-chip"
                  :class="{ selected: knownTech.includes(tech.id) }"
                  @click="toggleTech(tech.id)"
                >
                  {{ tech.label }}
                </button>
              </div>
            </div>

            <!-- Q3 Goal -->
            <div class="q-block">
              <span class="q-label">3. ما هدفك الأساسي من التعلّم؟</span>
              <div class="choice-row">
                <button
                  v-for="g in goalOptions"
                  :key="g.id"
                  type="button"
                  class="choice-chip"
                  :class="{ selected: goal === g.id }"
                  @click="goal = g.id"
                >
                  {{ g.label }}
                </button>
              </div>
            </div>

            <!-- Q4 Daily Time -->
            <div class="q-block">
              <span class="q-label">4. كم وقتاً تستطيع تخصيصه يومياً؟</span>
              <div class="choice-row">
                <button
                  v-for="t in timeOptions"
                  :key="t.val"
                  type="button"
                  class="choice-chip"
                  :class="{ selected: dailyMinutes === t.val }"
                  @click="dailyMinutes = t.val"
                >
                  {{ t.label }}
                </button>
              </div>
            </div>
          </div>

          <div class="assess-footer">
            <button type="button" class="btn btn-primary btn-lg" @click="computeRecommendation">
              عرض المسار المقترح لي
              <ArrowLeft :size="18" />
            </button>
          </div>
        </div>

        <!-- Step 2: Recommended Path Summary -->
        <div v-else key="summary" class="summary-stage">
          <div class="rec-badge badge badge-success">
            <CheckCircle2 :size="15" />
            مسارك المقترح جاهز
          </div>
          <h2>أهلاً {{ name || 'بك' }} — ننصحك بالانطلاق من مسار {{ recommendedLabel }}</h2>
          <p class="rec-reason">{{ recommendedReason }}</p>

          <div class="rec-actions">
            <button type="button" class="btn btn-primary btn-lg" @click="finishToFirstLesson">
              ابدأ أول درس مقترح الآن
              <Sparkles :size="18" />
            </button>
            <button type="button" class="btn btn-lg" @click="finishToDashboard">
              الانتقال إلى لوحة التحكم
            </button>
          </div>
        </div>
      </Transition>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ArrowLeft, CheckCircle2, Sparkles, Volume2, VolumeX } from 'lucide-vue-next'
import AmbientBackdrop from '@/components/layout/AmbientBackdrop.vue'
import MadarLogo from '@/components/brand/MadarLogo.vue'
import { usePlatformStore } from '@/stores/platformStore'
import { audioEngine } from '@/services/audioEngine'
import type { TechTrack, UserProfile } from '@/types'

const router = useRouter()
const store = usePlatformStore()

const step = ref<0 | 1 | 2>(0)
const name = ref('')
const experience = ref<UserProfile['experienceLevel']>('zero')
const knownTech = ref<TechTrack[]>([])
const goal = ref<UserProfile['goal']>('websites')
const dailyMinutes = ref<15 | 30 | 60>(30)

const soundLabel = computed(() =>
  store.settings.welcomeChime ? 'صوت الترحيب الخفيف مفعّل' : 'الصوت الترحيبي مكتوم'
)

const expOptions: { id: UserProfile['experienceLevel']; label: string }[] = [
  { id: 'zero', label: 'لا، أبدأ من الصفر تماماً' },
  { id: 'basics', label: 'أعرف بعض الأكواد لكني لا أفهم كيف تعمل معاً' },
  { id: 'markup', label: 'أعرف HTML و CSS وأركز على المنطق و Vue' }
]

const techOptions: { id: TechTrack; label: string }[] = [
  { id: 'html', label: 'HTML' },
  { id: 'css', label: 'CSS' },
  { id: 'javascript', label: 'JavaScript' },
  { id: 'vue', label: 'Vue 3' }
]

const goalOptions: { id: UserProfile['goal']; label: string }[] = [
  { id: 'websites', label: 'بناء مواقع متكاملة من الصفر' },
  { id: 'logic', label: 'إتقان التفكير البرمجي و JS' },
  { id: 'vue-apps', label: 'تطوير تطبيقات Vue 3 حديثة' },
  { id: 'projects', label: 'تنفيذ مشاريع عملية حقيقية' }
]

const timeOptions: { val: 15 | 30 | 60; label: string }[] = [
  { val: 15, label: '15 دقيقة يومياً' },
  { val: 30, label: '30 دقيقة يومياً' },
  { val: 60, label: '60+ دقيقة يومياً' }
]

const recommendedTrack = computed<TechTrack>(() => {
  if (experience.value === 'zero' || !knownTech.value.includes('html')) return 'html'
  if (!knownTech.value.includes('css')) return 'css'
  if (!knownTech.value.includes('javascript') || goal.value === 'logic') return 'javascript'
  return 'vue'
})

const recommendedLabel = computed(() => {
  const labels: Record<TechTrack, string> = {
    html: 'HTML5 الدلالية',
    css: 'CSS3 والتصميم الحديث',
    javascript: 'JavaScript والمنطق البرمجي',
    vue: 'Vue 3 وبناء المكونات'
  }
  return labels[recommendedTrack.value]
})

const recommendedReason = computed(() => {
  const reasons: Record<TechTrack, string> = {
    html: 'البدء بـ HTML يمنحك فهماً متيناً لبنية الصفحات والنماذج في ساعات قليلة قبل التنسيق والمنطق.',
    css: 'بما أنك تعرف أساس HTML، سننتقل لبناء تخطيطات Flexbox و Grid والتجاوب والحركات.',
    javascript: 'لديك أساس البنية والشكل؛ الآن سنبني التفكير البرمجي والمصفوفات والدوال وتنفيذ الكود خطوة بخطوة.',
    vue: 'أنت جاهز لصناعة تطبيقات تفاعلية متكاملة عبر Composition API ومكونات Vue 3 والمشاريع.'
  }
  return reasons[recommendedTrack.value]
})

function toggleTech(t: TechTrack): void {
  if (knownTech.value.includes(t)) {
    knownTech.value = knownTech.value.filter((x) => x !== t)
  } else {
    knownTech.value.push(t)
  }
}

function triggerChimeIfAllowed(): void {
  if (store.settings.welcomeChime) {
    audioEngine.playWelcomeChime(store.settings.soundVolume)
  }
}

function toggleAndTestWelcomeAudio(): void {
  const next = !store.settings.welcomeChime
  store.updateSettings({ welcomeChime: next })
  if (next) {
    audioEngine.playWelcomeChime(store.settings.soundVolume, true)
  }
}

function startAssessment(): void {
  triggerChimeIfAllowed()
  step.value = 1
}

function computeRecommendation(): void {
  if (store.settings.uiSounds) audioEngine.playClick(store.settings.soundVolume)
  step.value = 2
}

function saveAndMarkCompleted(): void {
  store.completeOnboarding({
    name: name.value || 'متعلم مَدار',
    experienceLevel: experience.value,
    knownTech: knownTech.value,
    goal: goal.value,
    dailyMinutes: dailyMinutes.value,
    recommendedTrack: recommendedTrack.value
  })
}

function finishToFirstLesson(): void {
  saveAndMarkCompleted()
  const firstLessonMap: Record<TechTrack, string> = {
    html: 'html-1',
    css: 'css-1',
    javascript: 'js-1',
    vue: 'vue-1'
  }
  router.push(`/lessons/${firstLessonMap[recommendedTrack.value]}`)
}

function finishToDashboard(): void {
  saveAndMarkCompleted()
  router.push('/')
}

function skipOnboarding(): void {
  triggerChimeIfAllowed()
  store.completeOnboarding({
    name: 'متعلم مَدار',
    recommendedTrack: 'html'
  })
  router.push('/')
}
</script>

<style scoped>
.onboarding-screen {
  position: fixed;
  inset: 0;
  z-index: 80;
  display: grid;
  place-items: center;
  padding: 20px;
  background: var(--bg-main);
  overflow-y: auto;
}

.onboarding-shell {
  position: relative;
  z-index: 2;
  width: min(760px, 100%);
  padding: 24px 28px 32px;
  border-radius: 24px;
  box-shadow: var(--shadow-lg), 0 0 60px var(--accent-glow);
}

.onboard-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  margin-bottom: 24px;
}

.sound-chip {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 6px 12px;
  border-radius: 99px;
  border: 1px solid var(--border-subtle);
  background: var(--bg-surface);
  color: var(--text-secondary);
  font-size: 0.8rem;
}

.sound-chip.active {
  border-color: rgba(98, 217, 232, 0.36);
  color: var(--cyan);
  background: rgba(98, 217, 232, 0.1);
}

.welcome-stage,
.summary-stage {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 16px;
  padding: 12px 0;
}

.emblem-halo {
  padding: 16px;
  border-radius: 26px;
  background: radial-gradient(circle, var(--accent-glow), transparent 70%);
}

.welcome-title {
  margin: 0;
  font-size: clamp(1.75rem, 3.6vw, 2.5rem);
  font-weight: 700;
}

.welcome-subtitle {
  margin: 0;
  max-width: 560px;
  color: var(--text-secondary);
  font-size: 1rem;
}

.tech-pills {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  justify-content: center;
}

.welcome-cta,
.rec-actions {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  justify-content: center;
  margin-top: 8px;
}

.assess-stage {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.assess-head h2 {
  margin: 0 0 4px;
  font-size: 1.4rem;
}

.assess-head p {
  margin: 0;
  color: var(--text-secondary);
  font-size: 0.9rem;
}

.questions-grid {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.q-block {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.q-label {
  font-weight: 600;
  font-size: 0.92rem;
}

.text-input {
  padding: 10px 14px;
  border-radius: 12px;
  border: 1px solid var(--border-subtle);
  background: var(--bg-main);
  font-size: 0.94rem;
}

.choice-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.choice-chip {
  padding: 8px 14px;
  border-radius: 12px;
  border: 1px solid var(--border-subtle);
  background: var(--bg-surface);
  font-size: 0.86rem;
  color: var(--text-secondary);
  transition: all 180ms ease;
}

.choice-chip:hover {
  border-color: var(--border-hover);
  color: var(--text-primary);
}

.choice-chip.selected {
  background: var(--accent-soft);
  border-color: var(--accent-primary);
  color: var(--text-primary);
  font-weight: 600;
}

.assess-footer {
  display: flex;
  justify-content: flex-end;
  padding-top: 6px;
}

.rec-reason {
  max-width: 520px;
  color: var(--text-secondary);
  margin: 0;
}
</style>

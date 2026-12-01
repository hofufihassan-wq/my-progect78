<template>
  <div class="dashboard-page">
    <!-- Top Welcome & Hero Continue Card (Spotlight Hover) -->
    <section
      class="hero-card glass-panel spotlight-card"
      @pointermove="onSpotlight"
    >
      <div class="hero-content">
        <div class="hero-badges">
          <span class="badge badge-cyan">المستوى: {{ experienceLabel }}</span>
          <span class="badge badge-purple">الهدف: {{ goalLabel }}</span>
          <span class="badge">{{ store.profile.dailyMinutes }} دقيقة / يوم</span>
        </div>

        <h1 class="hero-title">
          أهلاً بك يا <span class="text-gradient">{{ store.profile.name }}</span>
        </h1>
        <p class="hero-desc">
          الدرس الحالي في رحلتك: <strong>{{ store.activeLesson.title }}</strong>
          — {{ store.activeLesson.objective }}
        </p>

        <div class="hero-actions">
          <RouterLink :to="`/lessons/${store.activeLesson.id}`" class="btn btn-primary btn-lg">
            <Play :size="18" />
            متابعة التعلم الآن
          </RouterLink>
          <RouterLink to="/explainer" class="btn btn-lg">
            <Sparkles :size="18" />
            شرح كودك سطراً بسطر
          </RouterLink>
          <RouterLink to="/roadmap" class="btn btn-lg">
            <Map :size="18" />
            خريطة التعلم
          </RouterLink>
          <RouterLink to="/projects" class="btn btn-lg">
            <FolderKanban :size="18" />
            مشروع إدارة المهام
          </RouterLink>
        </div>
      </div>

      <!-- Animated Mastery Progress Ring -->
      <div class="hero-ring-panel">
        <div class="ring-wrap">
          <svg viewBox="0 0 120 120" class="progress-ring">
            <circle cx="60" cy="60" r="50" class="ring-bg" />
            <circle
              cx="60"
              cy="60"
              r="50"
              class="ring-fill"
              :style="{ strokeDashoffset: ringOffset }"
            />
          </svg>
          <div class="ring-center">
            <strong class="tabular-nums">{{ store.overallMasteryPercent }}%</strong>
            <small>نسبة الإتقان</small>
          </div>
        </div>
        <div class="ring-meta">
          <span class="tabular-nums">{{ store.completedLessonsCount }} من {{ totalLessons }} درس</span>
          <small>{{ store.masteredLessonsCount }} مُتقن بالكامل</small>
        </div>
      </div>
    </section>

    <!-- Real Dynamic Metrics Row -->
    <section class="stats-grid" aria-label="إحصاءات تقدمك الحقيقية">
      <div class="surface-card is-interactive stat-card">
        <div class="stat-head">
          <span class="stat-label">المرحلة الحالية</span>
          <Compass :size="18" class="text-blue" />
        </div>
        <strong class="stat-val">{{ currentTrackLabel }}</strong>
        <small>{{ store.activeLesson.unitTitle }}</small>
      </div>

      <div class="surface-card is-interactive stat-card">
        <div class="stat-head">
          <span class="stat-label">مشروع إدارة المهام</span>
          <FolderCheck :size="18" class="text-green" />
        </div>
        <strong class="stat-val tabular-nums">{{ taskManagerDone }} من 18 محطة</strong>
        <small>{{ taskManagerDone === 0 ? 'ابدأ من المحطة الأولى' : 'تقدم حقيقي محفوظ' }}</small>
      </div>

      <div class="surface-card is-interactive stat-card">
        <div class="stat-head">
          <span class="stat-label">مفاهيم تحتاج مراجعة</span>
          <RotateCcw :size="18" class="text-gold" />
        </div>
        <strong class="stat-val tabular-nums">{{ reviewCount }}</strong>
        <small>{{ reviewCount === 0 ? 'ممتاز، لا توجد تراكمات!' : 'مصطلحات ودروس للمراجعة المتباعدة' }}</small>
      </div>

      <div class="surface-card is-interactive stat-card">
        <div class="stat-head">
          <span class="stat-label">تحديات الأخطاء المحلولة</span>
          <Bug :size="18" class="text-purple" />
        </div>
        <strong class="stat-val tabular-nums">{{ store.debugSolvedIds.length }} من 12</strong>
        <small>اكتشاف الأخطاء وإصلاحها عملياً</small>
      </div>
    </section>

    <!-- Middle Grid: Tracks Overview + Daily Spaced Review -->
    <div class="mid-grid">
      <!-- Learning Tracks -->
      <section class="surface-card panel-box">
        <div class="panel-head">
          <div>
            <h2>مسارات التعلّم الأساسية</h2>
            <p>تنقّل بحرية مع تتبع حقيقي للقراءة والتطبيق والتمارين</p>
          </div>
          <RouterLink to="/roadmap" class="btn btn-ghost btn-sm">عرض الخريطة ←</RouterLink>
        </div>

        <div class="tracks-list">
          <RouterLink
            v-for="track in TRACKS_META"
            :key="track.id"
            :to="`/lessons/${firstTrackLessonId(track.id)}`"
            class="track-row"
          >
            <div class="track-info">
              <span class="badge" :class="track.badgeClass">{{ track.title }}</span>
              <div>
                <strong>{{ track.arabicName }}</strong>
                <small>{{ track.shortDesc }}</small>
              </div>
            </div>
            <div class="track-meter">
              <span class="tabular-nums">{{ store.getTrackStats(track.id).done }} من {{ store.getTrackStats(track.id).total }}</span>
              <div class="bar-bg">
                <div
                  class="bar-fill"
                  :style="{ width: `${store.getTrackStats(track.id).percent}%`, background: track.colorHex }"
                ></div>
              </div>
            </div>
          </RouterLink>
        </div>
      </section>

      <!-- Terms Needing Review + Quick Daily Practice -->
      <section class="surface-card panel-box">
        <div class="panel-head">
          <div>
            <h2>المراجعة الذكية والتمرين اليومي</h2>
            <p>مصطلحات مقترحة حسب تقدمك والمراجعة المتباعدة</p>
          </div>
          <RouterLink to="/dictionary" class="btn btn-ghost btn-sm">القاموس</RouterLink>
        </div>

        <div v-if="dailyTerm" class="daily-challenge">
          <div class="dc-top">
            <span class="badge badge-gold">تحدي سريع: <code class="ltr-code">{{ dailyTerm.term }}</code></span>
            <small>{{ dailyTerm.arabicTitle }}</small>
          </div>
          <p class="dc-q">{{ dailyTerm.miniChallenge.prompt }}</p>
          <div class="dc-options">
            <button
              v-for="(opt, idx) in dailyTerm.miniChallenge.options"
              :key="idx"
              type="button"
              class="dc-opt"
              :class="getDailyOptClass(idx)"
              @click="answerDaily(idx)"
            >
              {{ opt }}
            </button>
          </div>
          <p v-if="dailyAnswered !== null" class="dc-feedback">
            {{ dailyTerm.miniChallenge.explanation }}
          </p>
        </div>

        <div class="review-chips">
          <div class="chips-label">مصطلحات مرتبطة بمسارك:</div>
          <div class="chips-wrap">
            <button
              v-for="t in store.termsNeedingReview"
              :key="t.id"
              type="button"
              class="review-chip"
              @click="assistant.openQuickTerm(t.id)"
            >
              <code class="ltr-code">{{ t.term }}</code>
              <span>{{ t.arabicTitle }}</span>
            </button>
          </div>
        </div>
      </section>
    </div>

    <!-- Real Skill Achievements -->
    <section class="surface-card panel-box">
      <div class="panel-head">
        <div>
          <h2>إنجازات المهارات الحقيقية</h2>
          <p>تُفتح الإنجازات فقط عند إتمام المهارة أو المشروع فعلياً</p>
        </div>
      </div>

      <div class="achievements-grid">
        <div
          v-for="ach in store.achievements"
          :key="ach.id"
          class="ach-card"
          :class="{ unlocked: ach.unlocked }"
        >
          <div class="ach-icon">
            <Award :size="20" />
          </div>
          <div class="ach-body">
            <div class="ach-top">
              <strong>{{ ach.title }}</strong>
              <span class="badge" :class="ach.unlocked ? 'badge-success' : ''">
                {{ ach.unlocked ? 'مُنجَز ✓' : ach.progressLabel }}
              </span>
            </div>
            <p>{{ ach.description }}</p>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { Award, Bug, Compass, FolderCheck, FolderKanban, Map, Play, RotateCcw, Sparkles } from 'lucide-vue-next'
import { usePlatformStore } from '@/stores/platformStore'
import { useAssistantStore } from '@/stores/assistantStore'
import { ALL_LESSONS, TRACKS_META, getLessonsByTrack } from '@/data/curriculum'
import type { TechTrack } from '@/types'

const store = usePlatformStore()
const assistant = useAssistantStore()

const totalLessons = ALL_LESSONS.length
const circumference = 2 * Math.PI * 50

const ringOffset = computed(() => {
  const pct = Math.max(0, Math.min(100, store.overallMasteryPercent))
  return circumference - (pct / 100) * circumference
})

const experienceLabel = computed(() => {
  const map = {
    zero: 'بداية من الصفر',
    basics: 'أساسيات قيد التعميق',
    markup: 'متقن HTML/CSS'
  }
  return map[store.profile.experienceLevel]
})

const goalLabel = computed(() => {
  const map = {
    websites: 'بناء مواقع متكاملة',
    logic: 'التفكير البرمجي و JS',
    'vue-apps': 'تطبيقات Vue 3',
    projects: 'تنفيذ مشاريع حقيقية'
  }
  return map[store.profile.goal]
})

const currentTrackLabel = computed(() => {
  const found = TRACKS_META.find((t) => t.id === store.activeLesson.track)
  return found ? found.arabicName : 'HTML5'
})

const taskManagerDone = computed(() => (store.projectStagesCompleted['task-manager-18'] || []).length)
const reviewCount = computed(() => store.termsNeedingReview.length + store.lessonsNeedingReview.length)

function firstTrackLessonId(track: TechTrack): string {
  return getLessonsByTrack(track)[0]?.id || 'html-1'
}

// Spotlight mouse tracking for hero card
function onSpotlight(e: PointerEvent): void {
  const el = e.currentTarget as HTMLElement
  const rect = el.getBoundingClientRect()
  el.style.setProperty('--spot-x', `${e.clientX - rect.left}px`)
  el.style.setProperty('--spot-y', `${e.clientY - rect.top}px`)
}

// Daily Practice Micro-Challenge
const dailyAnswered = ref<number | null>(null)
const dailyTerm = computed(() => store.termsNeedingReview[0] || null)

function answerDaily(idx: number): void {
  if (!dailyTerm.value) return
  dailyAnswered.value = idx
  const correct = idx === dailyTerm.value.miniChallenge.correctIndex
  store.recordTermReview(dailyTerm.value.id, correct)
}

function getDailyOptClass(idx: number): Record<string, boolean> {
  if (dailyAnswered.value === null || !dailyTerm.value) return {}
  return {
    'is-correct': idx === dailyTerm.value.miniChallenge.correctIndex,
    'is-wrong': dailyAnswered.value === idx && idx !== dailyTerm.value.miniChallenge.correctIndex
  }
}
</script>

<style scoped>
.dashboard-page {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.hero-card {
  padding: 26px;
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 24px;
  align-items: center;
  background:
    radial-gradient(circle at 85% 20%, var(--accent-glow), transparent 52%),
    var(--bg-glass);
}

@media (max-width: 820px) {
  .hero-card {
    grid-template-columns: 1fr;
    padding: 20px;
  }
}

.hero-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 10px;
}

.hero-title {
  margin: 0 0 8px;
  font-size: clamp(1.5rem, 3vw, 2.1rem);
  line-height: 1.25;
}

.hero-desc {
  margin: 0 0 18px;
  color: var(--text-secondary);
  max-width: 640px;
}

.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.hero-ring-panel {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 14px 20px;
  border-radius: 18px;
  background: rgba(9, 10, 15, 0.35);
  border: 1px solid var(--border-subtle);
}

html[data-theme='light'] .hero-ring-panel {
  background: rgba(241, 245, 252, 0.8);
}

.ring-wrap {
  position: relative;
  width: 112px;
  height: 112px;
}

.progress-ring {
  width: 100%;
  height: 100%;
  transform: rotate(-90deg);
}

.ring-bg {
  fill: none;
  stroke: rgba(255, 255, 255, 0.08);
  stroke-width: 9;
}

html[data-theme='light'] .ring-bg {
  stroke: rgba(15, 23, 42, 0.1);
}

.ring-fill {
  fill: none;
  stroke: var(--cyan);
  stroke-width: 9;
  stroke-linecap: round;
  stroke-dasharray: 314.159;
  transition: stroke-dashoffset 600ms var(--ease-smooth);
}

.ring-center {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.ring-center strong {
  font-size: 1.35rem;
}

.ring-center small {
  font-size: 0.72rem;
  color: var(--text-muted);
}

.ring-meta {
  text-align: center;
  font-size: 0.84rem;
}

.ring-meta small {
  display: block;
  color: var(--text-muted);
  font-size: 0.76rem;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
  gap: 12px;
}

.stat-card {
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.stat-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.84rem;
  color: var(--text-secondary);
}

.stat-val {
  font-size: 1.25rem;
  margin: 4px 0 2px;
}

.stat-card small {
  color: var(--text-muted);
  font-size: 0.78rem;
}

.text-blue { color: var(--blue); }
.text-green { color: var(--success); }
.text-gold { color: var(--gold); }
.text-purple { color: var(--purple); }

.mid-grid {
  display: grid;
  grid-template-columns: 1.2fr 1fr;
  gap: 16px;
}

@media (max-width: 980px) {
  .mid-grid {
    grid-template-columns: 1fr;
  }
}

.panel-box {
  padding: 18px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.panel-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 10px;
}

.panel-head h2 {
  margin: 0 0 2px;
  font-size: 1.12rem;
}

.panel-head p {
  margin: 0;
  font-size: 0.84rem;
  color: var(--text-secondary);
}

.tracks-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.track-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 14px;
  padding: 12px 14px;
  border-radius: 14px;
  background: var(--bg-surface-elevated);
  border: 1px solid var(--border-subtle);
  transition: border-color 180ms ease, transform 180ms ease;
}

.track-row:hover {
  border-color: var(--border-hover);
  transform: translateY(-1px);
}

.track-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.track-info strong {
  display: block;
  font-size: 0.94rem;
}

.track-info small {
  display: block;
  font-size: 0.78rem;
  color: var(--text-secondary);
}

.track-meter {
  min-width: 110px;
  text-align: left;
  font-size: 0.8rem;
  color: var(--text-secondary);
}

.bar-bg {
  margin-top: 4px;
  height: 6px;
  border-radius: 99px;
  background: rgba(255, 255, 255, 0.08);
  overflow: hidden;
}

.bar-fill {
  height: 100%;
  border-radius: 99px;
  transition: width 400ms var(--ease-smooth);
}

.daily-challenge {
  padding: 14px;
  border-radius: 14px;
  background: var(--bg-surface-elevated);
  border: 1px solid var(--border-subtle);
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.dc-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
}

.dc-q {
  margin: 0;
  font-weight: 600;
  font-size: 0.92rem;
}

.dc-options {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.dc-opt {
  padding: 8px 12px;
  border-radius: 10px;
  border: 1px solid var(--border-subtle);
  background: var(--bg-main);
  text-align: right;
  font-size: 0.85rem;
}

.dc-opt.is-correct {
  border-color: var(--success);
  background: rgba(61, 220, 151, 0.14);
}

.dc-opt.is-wrong {
  border-color: var(--error);
  background: rgba(255, 100, 124, 0.14);
}

.dc-feedback {
  margin: 0;
  font-size: 0.82rem;
  color: var(--cyan);
}

.chips-label {
  font-size: 0.8rem;
  color: var(--text-muted);
  margin-bottom: 8px;
}

.chips-wrap {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.review-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 10px;
  border-radius: 10px;
  background: var(--bg-surface-elevated);
  border: 1px solid var(--border-subtle);
  font-size: 0.8rem;
}

.review-chip:hover {
  border-color: var(--cyan);
}

.achievements-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 12px;
}

.ach-card {
  display: flex;
  gap: 12px;
  padding: 14px;
  border-radius: 14px;
  background: var(--bg-surface-elevated);
  border: 1px solid var(--border-subtle);
  opacity: 0.72;
  transition: opacity 220ms ease, border-color 220ms ease, box-shadow 220ms ease;
}

.ach-card.unlocked {
  opacity: 1;
  border-color: rgba(61, 220, 151, 0.4);
  box-shadow: 0 6px 24px rgba(61, 220, 151, 0.12);
}

.ach-icon {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  display: grid;
  place-items: center;
  flex-shrink: 0;
  background: rgba(255, 255, 255, 0.05);
  color: var(--text-muted);
}

.ach-card.unlocked .ach-icon {
  background: rgba(61, 220, 151, 0.16);
  color: var(--success);
}

.ach-body {
  flex: 1;
  min-width: 0;
}

.ach-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 6px;
  margin-bottom: 4px;
}

.ach-body p {
  margin: 0;
  font-size: 0.8rem;
  color: var(--text-secondary);
}
</style>

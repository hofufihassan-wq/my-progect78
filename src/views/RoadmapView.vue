<template>
  <div class="roadmap-page">
    <header class="page-head glass-panel">
      <div>
        <h1>خريطة رحلة التعلّم</h1>
        <p>رحلة متصلة من الصفر حتى بناء تطبيقات Vue 3 والمشروع النهائي؛ يمكنك التنقل بحرية مع توضيح المتطلبات السابقة.</p>
      </div>
      <div class="legend">
        <span class="leg-item"><i class="dot st-not_started"></i> لم يبدأ</span>
        <span class="leg-item"><i class="dot st-in_progress"></i> قيد التعلم</span>
        <span class="leg-item"><i class="dot st-completed"></i> مكتمل</span>
        <span class="leg-item"><i class="dot st-needs_review"></i> يحتاج مراجعة</span>
        <span class="leg-item"><i class="dot st-mastered"></i> مُتقن</span>
      </div>
    </header>

    <!-- 5 Connected Stages Pathway -->
    <div class="stages-flow">
      <section v-for="track in TRACKS_META" :key="track.id" class="stage-section surface-card">
        <div class="stage-header">
          <div class="stage-title-wrap">
            <span class="badge" :class="track.badgeClass">{{ track.title }}</span>
            <h2>{{ track.arabicName }}</h2>
            <p>{{ track.shortDesc }}</p>
          </div>
          <div class="stage-progress">
            <strong class="tabular-nums">{{ store.getTrackStats(track.id).percent }}%</strong>
            <small>{{ store.getTrackStats(track.id).done }} من {{ store.getTrackStats(track.id).total }}</small>
          </div>
        </div>

        <div class="stations-grid">
          <button
            v-for="lesson in getLessonsByTrack(track.id)"
            :key="lesson.id"
            type="button"
            class="station-node"
            :class="[
              `st-${store.getLessonMastery(lesson.id)}`,
              { selected: selectedLesson?.id === lesson.id }
            ]"
            @click="selectedLesson = lesson"
          >
            <div class="node-top">
              <span class="node-order tabular-nums">{{ lesson.order }}</span>
              <span class="node-status-tag">{{ statusLabel(store.getLessonMastery(lesson.id)) }}</span>
            </div>
            <div class="node-title">{{ lesson.title }}</div>
            <div class="node-concepts">{{ lesson.concepts.slice(0, 2).join(' · ') }}</div>
          </button>
        </div>
      </section>

      <!-- Stage 5: Final Project Station -->
      <section class="stage-section surface-card final-stage">
        <div class="stage-header">
          <div class="stage-title-wrap">
            <span class="badge badge-gold">Final Project</span>
            <h2>المرحلة الخامسة: المشاريع التطبيقية والمشروع النهائي</h2>
            <p>تطبيق عملي لكل المهارات عبر مشروع إدارة المهام (18 محطة) ولوحة Kanban والمتجر.</p>
          </div>
          <RouterLink to="/projects" class="btn btn-primary">
            <FolderKanban :size="17" />
            فتح نظام المشاريع
          </RouterLink>
        </div>
      </section>
    </div>

    <!-- Station Details Drawer/Card -->
    <Transition name="modal-glass">
      <section v-if="selectedLesson" class="station-detail glass-panel">
        <div class="detail-head">
          <div>
            <span class="badge badge-blue">{{ selectedLesson.unitTitle }}</span>
            <h3>{{ selectedLesson.title }}</h3>
            <p>{{ selectedLesson.objective }}</p>
          </div>
          <button class="btn btn-ghost btn-sm" aria-label="إغلاق التفاصيل" @click="selectedLesson = null">
            <X :size="18" />
          </button>
        </div>

        <div v-if="missingPrerequisites.length" class="prereq-note">
          <AlertTriangle :size="16" />
          <span>
            ننصح بمراجعة المتطلب السابق أولاً:
            <RouterLink :to="`/lessons/${missingPrerequisites[0].id}`" class="prereq-link">
              {{ missingPrerequisites[0].title }}
            </RouterLink>
            (ويمكنك الانتقال مباشرة إذا رغبت).
          </span>
        </div>

        <div class="detail-chips">
          <span v-for="c in selectedLesson.concepts" :key="c" class="badge">{{ c }}</span>
        </div>

        <div class="detail-actions">
          <RouterLink :to="`/lessons/${selectedLesson.id}`" class="btn btn-primary">
            <Play :size="16" />
            فتح الدرس والتطبيق الآن
          </RouterLink>
        </div>
      </section>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { AlertTriangle, FolderKanban, Play, X } from 'lucide-vue-next'
import { TRACKS_META, getLessonById, getLessonsByTrack } from '@/data/curriculum'
import { usePlatformStore } from '@/stores/platformStore'
import type { Lesson, MasteryStatus } from '@/types'

const store = usePlatformStore()
const selectedLesson = ref<Lesson | null>(store.activeLesson)

const missingPrerequisites = computed(() => {
  if (!selectedLesson.value) return []
  return selectedLesson.value.prerequisites
    .filter((pid) => {
      const m = store.getLessonMastery(pid)
      return m !== 'completed' && m !== 'mastered'
    })
    .map((pid) => getLessonById(pid))
    .filter((l): l is Lesson => Boolean(l))
})

function statusLabel(st: MasteryStatus): string {
  const map: Record<MasteryStatus, string> = {
    not_started: 'لم يبدأ',
    in_progress: 'قيد التعلم',
    completed: 'مكتمل',
    needs_review: 'للمراجعة',
    mastered: 'مُتقن ★'
  }
  return map[st]
}
</script>

<style scoped>
.roadmap-page {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.page-head {
  padding: 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
}

.page-head h1 {
  margin: 0 0 4px;
  font-size: 1.5rem;
}

.page-head p {
  margin: 0;
  color: var(--text-secondary);
  font-size: 0.9rem;
}

.legend {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  font-size: 0.8rem;
  color: var(--text-secondary);
}

.leg-item {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  display: inline-block;
}

.dot.st-not_started { background: var(--text-muted); }
.dot.st-in_progress { background: var(--blue); }
.dot.st-completed { background: var(--cyan); }
.dot.st-needs_review { background: var(--gold); }
.dot.st-mastered { background: var(--success); }

.stages-flow {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.stage-section {
  padding: 18px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.stage-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 14px;
  flex-wrap: wrap;
}

.stage-title-wrap h2 {
  margin: 6px 0 2px;
  font-size: 1.15rem;
}

.stage-title-wrap p {
  margin: 0;
  font-size: 0.85rem;
  color: var(--text-secondary);
}

.stage-progress {
  text-align: center;
  padding: 8px 14px;
  border-radius: 12px;
  background: var(--bg-surface-elevated);
  border: 1px solid var(--border-subtle);
}

.stage-progress strong {
  display: block;
  font-size: 1.15rem;
  color: var(--cyan);
}

.stage-progress small {
  color: var(--text-muted);
  font-size: 0.76rem;
}

.stations-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 10px;
}

.station-node {
  padding: 12px;
  border-radius: 14px;
  border: 1px solid var(--border-subtle);
  background: var(--bg-surface-elevated);
  text-align: right;
  display: flex;
  flex-direction: column;
  gap: 6px;
  transition: transform 180ms ease, border-color 180ms ease, box-shadow 180ms ease;
}

.station-node:hover {
  transform: translateY(-2px);
  border-color: var(--border-hover);
}

.station-node.selected {
  box-shadow: 0 0 0 2px var(--accent-primary), 0 8px 24px var(--accent-glow);
}

.station-node.st-in_progress { border-color: rgba(86, 139, 255, 0.42); }
.station-node.st-completed { border-color: rgba(98, 217, 232, 0.45); }
.station-node.st-needs_review { border-color: rgba(234, 196, 92, 0.55); }
.station-node.st-mastered {
  border-color: rgba(61, 220, 151, 0.52);
  background: rgba(61, 220, 151, 0.08);
}

.node-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.node-order {
  width: 24px;
  height: 24px;
  border-radius: 8px;
  display: grid;
  place-items: center;
  background: var(--bg-main);
  font-size: 0.78rem;
  font-weight: 700;
}

.node-status-tag {
  font-size: 0.72rem;
  color: var(--text-secondary);
}

.node-title {
  font-weight: 600;
  font-size: 0.9rem;
}

.node-concepts {
  font-size: 0.76rem;
  color: var(--text-muted);
}

.final-stage {
  border-color: rgba(234, 196, 92, 0.36);
  background: radial-gradient(circle at 10% 50%, rgba(234, 196, 92, 0.1), transparent 55%), var(--bg-surface);
}

.station-detail {
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  border-color: var(--accent-primary);
}

.detail-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
}

.detail-head h3 {
  margin: 6px 0 4px;
}

.detail-head p {
  margin: 0;
  color: var(--text-secondary);
}

.prereq-note {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  border-radius: 10px;
  background: rgba(234, 196, 92, 0.12);
  border: 1px solid rgba(234, 196, 92, 0.35);
  font-size: 0.85rem;
  color: var(--gold);
}

.prereq-link {
  text-decoration: underline;
  font-weight: 700;
}

.detail-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
</style>

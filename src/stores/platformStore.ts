import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type {
  AchievementBadge,
  LessonProgressRecord,
  MasteryStatus,
  PlatformBackupEnvelope,
  TechTrack,
  TermReviewState,
  UserProfile,
  UserSettings
} from '@/types'
import {
  DEFAULT_PROFILE,
  DEFAULT_SETTINGS,
  storageService,
  validateBackupEnvelope
} from '@/services/storageService'
import { ALL_LESSONS } from '@/data/curriculum'
import { ALL_DICTIONARY_TERMS } from '@/data/dictionary'
import { ALL_PROJECTS } from '@/data/projects'
import { audioEngine } from '@/services/audioEngine'

export const usePlatformStore = defineStore('platform', () => {
  const initialLoad = storageService.loadState()

  const profile = ref<UserProfile>(initialLoad.payload.profile)
  const settings = ref<UserSettings>(initialLoad.payload.settings)
  const lessons = ref<Record<string, LessonProgressRecord>>(initialLoad.payload.lessons)
  const drafts = ref<Record<string, string>>(initialLoad.payload.drafts)
  const favorites = ref<string[]>(initialLoad.payload.favorites)
  const searchHistory = ref<string[]>(initialLoad.payload.searchHistory)
  const termReviews = ref<Record<string, TermReviewState>>(initialLoad.payload.termReviews)
  const projectStagesCompleted = ref<Record<string, string[]>>(initialLoad.payload.projectStagesCompleted)
  const projectExplanations = ref<Record<string, string>>(initialLoad.payload.projectExplanations)
  const debugSolvedIds = ref<string[]>(initialLoad.payload.debugSolvedIds)
  const thinkingSolvedIds = ref<string[]>(initialLoad.payload.thinkingSolvedIds)
  const achievementsUnlocked = ref<Record<string, string>>(initialLoad.payload.achievementsUnlocked)

  const storageError = ref<string>(
    initialLoad.readError
      ? 'تعذر قراءة بيانات محفوظة سابقة. حُميت السجلات من الكتابة التلقائية فوقها.'
      : initialLoad.storageUnavailable
      ? 'التخزين المحلي غير متاح في هذا الوضع؛ التغييرات مؤقتة لهذه الجلسة.'
      : ''
  )
  const saveStatus = ref<'saved' | 'saving' | 'error'>(initialLoad.readError ? 'error' : 'saved')
  const lastSavedAt = ref<string>('')
  const osReducedMotion = ref(false)

  let persistTimer: ReturnType<typeof setTimeout> | null = null

  function buildPayload(): PlatformBackupEnvelope['payload'] {
    return {
      profile: profile.value,
      settings: settings.value,
      lessons: lessons.value,
      drafts: drafts.value,
      favorites: favorites.value,
      searchHistory: searchHistory.value,
      termReviews: termReviews.value,
      projectStagesCompleted: projectStagesCompleted.value,
      projectExplanations: projectExplanations.value,
      debugSolvedIds: debugSolvedIds.value,
      thinkingSolvedIds: thinkingSolvedIds.value,
      achievementsUnlocked: achievementsUnlocked.value
    }
  }

  function persist(immediate = false, forceOverride = false): void {
    saveStatus.value = 'saving'
    const runSave = () => {
      evaluateAchievements()
      const res = storageService.saveState(buildPayload(), forceOverride)
      if (res.ok) {
        saveStatus.value = 'saved'
        storageError.value = ''
        lastSavedAt.value = new Date().toLocaleTimeString('ar-SA')
      } else {
        saveStatus.value = 'error'
        storageError.value = res.error || 'تعذر الحفظ'
      }
    }
    if (persistTimer) clearTimeout(persistTimer)
    if (immediate) {
      runSave()
    } else {
      persistTimer = setTimeout(runSave, 220)
    }
  }

  function applyDocumentPreferences(): void {
    if (typeof document === 'undefined') return
    const root = document.documentElement
    root.setAttribute('data-theme', settings.value.theme)
    root.setAttribute('data-accent', settings.value.accent)
    root.setAttribute('data-ui-scale', settings.value.uiScale)
    const reduced = settings.value.reduceMotion || osReducedMotion.value
    root.setAttribute('data-reduce-motion', String(reduced))
    root.style.setProperty('--editor-font-size', `${settings.value.editorFontSize}px`)
    const fontMap = {
      jetbrains: "'JetBrains Mono', ui-monospace, Consolas, monospace",
      consolas: "Consolas, 'Cascadia Code', monospace",
      system: 'ui-monospace, SFMono-Regular, Menlo, monospace'
    }
    root.style.setProperty('--editor-font-family', fontMap[settings.value.editorFontFamily])
  }

  function initMediaMotionWatcher(): void {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      applyDocumentPreferences()
      return
    }
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    osReducedMotion.value = mq.matches
    mq.addEventListener?.('change', (e) => {
      osReducedMotion.value = e.matches
      applyDocumentPreferences()
    })
    applyDocumentPreferences()
  }

  // Lesson Progress & Mastery Helpers
  function ensureLessonRecord(lessonId: string): LessonProgressRecord {
    if (!lessons.value[lessonId]) {
      lessons.value[lessonId] = {
        lessonId,
        read: false,
        tried: false,
        exercisePassed: false,
        quizPassed: false,
        attempts: 0,
        wrongAttempts: 0,
        needsReview: false,
        lastVisitedAt: new Date().toISOString()
      }
    }
    return lessons.value[lessonId]
  }

  function getLessonMastery(lessonId: string): MasteryStatus {
    const rec = lessons.value[lessonId]
    if (!rec) return 'not_started'
    if (rec.needsReview) return 'needs_review'
    if (rec.read && rec.tried && rec.exercisePassed && rec.quizPassed) return 'mastered'
    if (rec.exercisePassed || rec.quizPassed) return 'completed'
    if (rec.read || rec.tried) return 'in_progress'
    return 'not_started'
  }

  function markLessonVisited(lessonId: string): void {
    const rec = ensureLessonRecord(lessonId)
    rec.read = true
    rec.lastVisitedAt = new Date().toISOString()
    persist()
  }

  function markLessonTried(lessonId: string): void {
    const rec = ensureLessonRecord(lessonId)
    rec.tried = true
    rec.lastVisitedAt = new Date().toISOString()
    persist()
  }

  function recordLessonExerciseResult(lessonId: string, passed: boolean): void {
    const rec = ensureLessonRecord(lessonId)
    rec.attempts++
    rec.tried = true
    if (passed) {
      rec.exercisePassed = true
      rec.needsReview = false
      rec.completedAt = rec.completedAt || new Date().toISOString()
      scheduleNextLessonReview(rec, true)
      if (settings.value.uiSounds) audioEngine.playSuccess(settings.value.soundVolume)
    } else {
      rec.wrongAttempts++
      if (rec.wrongAttempts >= 2) rec.needsReview = true
      if (settings.value.uiSounds) audioEngine.playError(settings.value.soundVolume)
    }
    persist(true)
  }

  function recordLessonQuizResult(lessonId: string, passed: boolean): void {
    const rec = ensureLessonRecord(lessonId)
    rec.attempts++
    if (passed) {
      rec.quizPassed = true
      rec.needsReview = false
      rec.completedAt = rec.completedAt || new Date().toISOString()
      scheduleNextLessonReview(rec, true)
      if (settings.value.uiSounds) audioEngine.playSuccess(settings.value.soundVolume)
    } else {
      rec.wrongAttempts++
      rec.needsReview = true
      if (settings.value.uiSounds) audioEngine.playError(settings.value.soundVolume)
    }
    persist(true)
  }

  function scheduleNextLessonReview(rec: LessonProgressRecord, good: boolean): void {
    const currentInterval = rec.intervalDays || 1
    const nextInterval = good ? Math.min(14, currentInterval * 2) : 1
    rec.intervalDays = nextInterval
    const nextDate = new Date(Date.now() + nextInterval * 86400 * 1000)
    rec.nextReviewAt = nextDate.toISOString()
  }

  // Draft Auto-save
  function saveDraft(key: string, code: string): void {
    drafts.value[key] = code
    persist()
  }

  function getDraft(key: string): string | undefined {
    return drafts.value[key]
  }

  function clearDraft(key: string): void {
    delete drafts.value[key]
    persist(true)
  }

  // Dictionary Favorites, History & Spaced Repetition
  function toggleFavorite(termId: string): boolean {
    const idx = favorites.value.indexOf(termId)
    if (idx >= 0) {
      favorites.value.splice(idx, 1)
      persist(true)
      return false
    } else {
      favorites.value.unshift(termId)
      persist(true)
      return true
    }
  }

  function addSearchHistory(query: string): void {
    const q = query.trim()
    if (q.length < 2) return
    searchHistory.value = [q, ...searchHistory.value.filter((x) => x !== q)].slice(0, 14)
    persist()
  }

  function recordTermReview(termId: string, correct: boolean): void {
    const cur = termReviews.value[termId] || {
      termId,
      mastery: 'new',
      correctCount: 0,
      wrongCount: 0,
      intervalDays: 1
    }
    if (correct) {
      cur.correctCount++
      cur.intervalDays = Math.min(21, cur.intervalDays * 2)
      cur.mastery = cur.correctCount >= 2 ? 'mastered' : 'learning'
    } else {
      cur.wrongCount++
      cur.intervalDays = 1
      cur.mastery = 'review'
    }
    cur.lastReviewedAt = new Date().toISOString()
    cur.nextReviewAt = new Date(Date.now() + cur.intervalDays * 86400 * 1000).toISOString()
    termReviews.value[termId] = cur
    persist(true)
  }

  // Projects, Debug & Thinking
  function completeProjectStage(projectId: string, stageId: string, explanationText?: string): void {
    const arr = projectStagesCompleted.value[projectId] || []
    if (!arr.includes(stageId)) {
      projectStagesCompleted.value[projectId] = [...arr, stageId]
    }
    if (explanationText !== undefined) {
      projectExplanations.value[stageId] = explanationText
    }
    if (settings.value.uiSounds) audioEngine.playSuccess(settings.value.soundVolume)
    persist(true)
  }

  function markDebugSolved(caseId: string): void {
    if (!debugSolvedIds.value.includes(caseId)) {
      debugSolvedIds.value.push(caseId)
      if (settings.value.uiSounds) audioEngine.playSuccess(settings.value.soundVolume)
      persist(true)
    }
  }

  function markThinkingSolved(challengeId: string): void {
    if (!thinkingSolvedIds.value.includes(challengeId)) {
      thinkingSolvedIds.value.push(challengeId)
      if (settings.value.uiSounds) audioEngine.playSuccess(settings.value.soundVolume)
      persist(true)
    }
  }

  // Onboarding
  function completeOnboarding(data: Partial<UserProfile>): void {
    profile.value = {
      ...profile.value,
      ...data,
      onboardingCompleted: true
    }
    persist(true, true)
  }

  function updateSettings(partial: Partial<UserSettings>): void {
    settings.value = { ...settings.value, ...partial }
    applyDocumentPreferences()
    persist(true)
  }

  // Computed Real Metrics (Zero Fake Numbers)
  const completedLessonsCount = computed(
    () => ALL_LESSONS.filter((l) => {
      const m = getLessonMastery(l.id)
      return m === 'completed' || m === 'mastered'
    }).length
  )

  const masteredLessonsCount = computed(
    () => ALL_LESSONS.filter((l) => getLessonMastery(l.id) === 'mastered').length
  )

  const overallMasteryPercent = computed(() => {
    if (!ALL_LESSONS.length) return 0
    let points = 0
    for (const lesson of ALL_LESSONS) {
      const rec = lessons.value[lesson.id]
      if (!rec) continue
      if (rec.read) points += 0.15
      if (rec.tried) points += 0.2
      if (rec.exercisePassed) points += 0.4
      if (rec.quizPassed) points += 0.25
    }
    return Math.round((points / ALL_LESSONS.length) * 100)
  })

  const activeLesson = computed(() => {
    const visited = Object.values(lessons.value).sort(
      (a, b) => new Date(b.lastVisitedAt).getTime() - new Date(a.lastVisitedAt).getTime()
    )
    if (visited.length > 0) {
      const last = ALL_LESSONS.find((l) => l.id === visited[0].lessonId)
      if (last) return last
    }
    const recTrack = profile.value.recommendedTrack || 'html'
    return ALL_LESSONS.find((l) => l.track === recTrack) || ALL_LESSONS[0]
  })

  const termsNeedingReview = computed(() => {
    const now = Date.now()
    const flagged = ALL_DICTIONARY_TERMS.filter((t) => {
      const st = termReviews.value[t.id]
      if (!st) return false
      if (st.mastery === 'review') return true
      return st.nextReviewAt ? new Date(st.nextReviewAt).getTime() <= now : false
    })
    if (flagged.length > 0) return flagged
    // Otherwise suggest terms from the active lesson that aren't mastered yet
    return activeLesson.value.relatedTerms
      .map((id) => ALL_DICTIONARY_TERMS.find((t) => t.id === id))
      .filter((t): t is NonNullable<typeof t> => Boolean(t) && termReviews.value[t!.id]?.mastery !== 'mastered')
      .slice(0, 4)
  })

  const lessonsNeedingReview = computed(() =>
    ALL_LESSONS.filter((l) => lessons.value[l.id]?.needsReview)
  )

  function getTrackStats(track: TechTrack) {
    const trackLessons = ALL_LESSONS.filter((l) => l.track === track)
    const done = trackLessons.filter((l) => {
      const s = getLessonMastery(l.id)
      return s === 'completed' || s === 'mastered'
    }).length
    return {
      total: trackLessons.length,
      done,
      percent: trackLessons.length ? Math.round((done / trackLessons.length) * 100) : 0
    }
  }

  // Real Skill Achievements
  const achievements = computed<AchievementBadge[]>(() => {
    const htmlDone = getTrackStats('html').done
    const jsFuncsDone = Boolean(
      lessons.value['js-9']?.exercisePassed || lessons.value['js-9']?.quizPassed
    )
    const arraysMastered = Boolean(
      (lessons.value['js-6']?.exercisePassed && lessons.value['js-7']?.exercisePassed) ||
        getLessonMastery('js-7') === 'mastered'
    )
    const vueFirstDone = Boolean(
      lessons.value['vue-1']?.exercisePassed || lessons.value['vue-2']?.exercisePassed
    )
    const taskManagerCount = (projectStagesCompleted.value['task-manager-18'] || []).length
    const anyFullProject = ALL_PROJECTS.some(
      (p) => (projectStagesCompleted.value[p.id] || []).length >= p.stages.length
    )
    const debugCount = debugSolvedIds.value.length

    return [
      {
        id: 'ach-first-html',
        title: 'أول صفحة HTML',
        description: 'إكمال أول درس عملي في بناء صفحات HTML5.',
        iconName: 'FileCode2',
        unlocked: htmlDone >= 1,
        unlockedAt: achievementsUnlocked.value['ach-first-html'],
        progressLabel: `${Math.min(htmlDone, 1)} / 1`
      },
      {
        id: 'ach-first-func',
        title: 'أول دالة برمجية',
        description: 'بناء واختبار دالة ترجع قيمة عبر return بنجاح.',
        iconName: 'FunctionSquare',
        unlocked: jsFuncsDone,
        unlockedAt: achievementsUnlocked.value['ach-first-func'],
        progressLabel: jsFuncsDone ? '1 / 1' : '0 / 1'
      },
      {
        id: 'ach-arrays',
        title: 'إتقان المصفوفات',
        description: 'حل تمارين التعديل والتحويل والتصفية (push / filter / map).',
        iconName: 'Layers',
        unlocked: arraysMastered,
        unlockedAt: achievementsUnlocked.value['ach-arrays'],
        progressLabel: arraysMastered ? 'مكتمل' : 'قيد التقدم'
      },
      {
        id: 'ach-first-vue',
        title: 'بناء أول مكون Vue',
        description: 'تجميع وتشغيل مكون Vue 3 SFC تفاعلي بنجاح.',
        iconName: 'Sparkles',
        unlocked: vueFirstDone,
        unlockedAt: achievementsUnlocked.value['ach-first-vue'],
        progressLabel: vueFirstDone ? '1 / 1' : '0 / 1'
      },
      {
        id: 'ach-first-project',
        title: 'إكمال أول مشروع',
        description: 'إنهاء جميع محطات أي مشروع عملي داخل المنصة.',
        iconName: 'FolderCheck',
        unlocked: anyFullProject,
        unlockedAt: achievementsUnlocked.value['ach-first-project'],
        progressLabel: anyFullProject ? 'مكتمل' : `${taskManagerCount} / 18`
      },
      {
        id: 'ach-debug-hunter',
        title: 'صائد الأخطاء البرمجية',
        description: 'اكتشاف وإصلاح 10 أخطاء حقيقية في وضع Debug Mode.',
        iconName: 'Bug',
        unlocked: debugCount >= 10,
        unlockedAt: achievementsUnlocked.value['ach-debug-hunter'],
        progressLabel: `${Math.min(debugCount, 10)} / 10`
      }
    ]
  })

  function evaluateAchievements(): void {
    const now = new Date().toISOString()
    for (const badge of achievements.value) {
      if (badge.unlocked && !achievementsUnlocked.value[badge.id]) {
        achievementsUnlocked.value[badge.id] = now
      }
    }
  }

  // Backup Export / Import / Reset
  function exportBackupJson(): string {
    return storageService.createExportEnvelope(buildPayload())
  }

  function importBackupJson(rawText: string): { ok: boolean; error?: string } {
    const check = validateBackupEnvelope(rawText)
    if (!check.valid || !check.data) {
      return { ok: false, error: check.error }
    }
    const p = check.data.payload
    profile.value = p.profile
    settings.value = p.settings
    lessons.value = p.lessons
    drafts.value = p.drafts
    favorites.value = p.favorites
    searchHistory.value = p.searchHistory
    termReviews.value = p.termReviews
    projectStagesCompleted.value = p.projectStagesCompleted
    projectExplanations.value = p.projectExplanations
    debugSolvedIds.value = p.debugSolvedIds
    thinkingSolvedIds.value = p.thinkingSolvedIds
    achievementsUnlocked.value = p.achievementsUnlocked
    applyDocumentPreferences()
    persist(true, true)
    return { ok: true }
  }

  function resetAllData(): void {
    storageService.clearAll()
    profile.value = { ...DEFAULT_PROFILE, createdAt: new Date().toISOString() }
    settings.value = { ...DEFAULT_SETTINGS }
    lessons.value = {}
    drafts.value = {}
    favorites.value = []
    searchHistory.value = []
    termReviews.value = {}
    projectStagesCompleted.value = {}
    projectExplanations.value = {}
    debugSolvedIds.value = []
    thinkingSolvedIds.value = []
    achievementsUnlocked.value = {}
    applyDocumentPreferences()
    persist(true, true)
  }

  return {
    profile,
    settings,
    lessons,
    drafts,
    favorites,
    searchHistory,
    termReviews,
    projectStagesCompleted,
    projectExplanations,
    debugSolvedIds,
    thinkingSolvedIds,
    achievementsUnlocked,
    storageError,
    saveStatus,
    lastSavedAt,
    osReducedMotion,
    completedLessonsCount,
    masteredLessonsCount,
    overallMasteryPercent,
    activeLesson,
    termsNeedingReview,
    lessonsNeedingReview,
    achievements,
    initMediaMotionWatcher,
    applyDocumentPreferences,
    getLessonMastery,
    markLessonVisited,
    markLessonTried,
    recordLessonExerciseResult,
    recordLessonQuizResult,
    saveDraft,
    getDraft,
    clearDraft,
    toggleFavorite,
    addSearchHistory,
    recordTermReview,
    completeProjectStage,
    markDebugSolved,
    markThinkingSolved,
    completeOnboarding,
    updateSettings,
    getTrackStats,
    exportBackupJson,
    importBackupJson,
    resetAllData,
    persist
  }
})

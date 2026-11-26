import { beforeEach, describe, expect, it } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { usePlatformStore } from '@/stores/platformStore'
import { evaluateBehavioralChecks } from '@/engine/evaluator'
import { getLessonById } from '@/data/curriculum'

describe('Platform Store & Behavioral Evaluation Integration', () => {
  beforeEach(() => {
    localStorage.clear()
    setActivePinia(createPinia())
  })

  it('tracks genuine mastery only after read, try, exercise, and quiz pass', () => {
    const store = usePlatformStore()
    expect(store.getLessonMastery('js-1')).toBe('not_started')

    store.markLessonVisited('js-1')
    expect(store.getLessonMastery('js-1')).toBe('in_progress')

    store.markLessonTried('js-1')
    expect(store.getLessonMastery('js-1')).toBe('in_progress')

    store.recordLessonExerciseResult('js-1', true)
    expect(store.getLessonMastery('js-1')).toBe('completed')

    store.recordLessonQuizResult('js-1', true)
    expect(store.getLessonMastery('js-1')).toBe('mastered')
  })

  it('flags lesson for review after repeated wrong attempts', () => {
    const store = usePlatformStore()
    store.recordLessonExerciseResult('js-5', false)
    store.recordLessonExerciseResult('js-5', false)
    expect(store.getLessonMastery('js-5')).toBe('needs_review')
  })

  it('evaluates js-5 exercise solution behaviorally and unlocks achievement on completion', () => {
    const store = usePlatformStore()
    const js5 = getLessonById('js-5')!
    const report = evaluateBehavioralChecks(js5.exercise.solutionCode, 'javascript', js5.exercise.checks)
    expect(report.allPassed).toBe(true)

    const js9 = getLessonById('js-9')!
    const r9 = evaluateBehavioralChecks(js9.exercise.solutionCode, 'javascript', js9.exercise.checks)
    expect(r9.allPassed).toBe(true)
    store.recordLessonExerciseResult('js-9', true)
    const funcBadge = store.achievements.find((a) => a.id === 'ach-first-func')
    expect(funcBadge?.unlocked).toBe(true)
  })
})

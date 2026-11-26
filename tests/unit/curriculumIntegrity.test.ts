import { describe, expect, it } from 'vitest'
import { ALL_LESSONS } from '@/data/curriculum'
import { ALL_DICTIONARY_TERMS, getTermById } from '@/data/dictionary'
import { ALL_PROJECTS } from '@/data/projects'
import { DEBUG_CASES } from '@/data/debugCases'
import { THINKING_CHALLENGES } from '@/data/thinkingChallenges'
import { compileVueSfc } from '@/engine/sandboxRunner'
import { explainCodeLine } from '@/engine/codeExplainer'
import { traceJavaScriptExecution } from '@/engine/stepInterpreter'

describe('Curriculum, Dictionary & Code Integrity', () => {
  it('contains 43 structured lessons covering HTML, CSS, JS, and Vue 3', () => {
    expect(ALL_LESSONS.length).toBe(43)
    const tracks = new Set(ALL_LESSONS.map((l) => l.track))
    expect([...tracks].sort()).toEqual(['css', 'html', 'javascript', 'vue'])
  })

  it('contains zero dangling relatedTerm or dictionary references', () => {
    for (const lesson of ALL_LESSONS) {
      for (const termId of lesson.relatedTerms) {
        expect(getTermById(termId), `Missing term ${termId} in lesson ${lesson.id}`).toBeDefined()
      }
      for (const line of lesson.exampleLines) {
        for (const tok of line.tokens) {
          if (tok.termId) {
            expect(getTermById(tok.termId), `Missing token term ${tok.termId} in ${lesson.id}`).toBeDefined()
          }
        }
      }
    }

    for (const term of ALL_DICTIONARY_TERMS) {
      for (const rel of term.relatedIds) {
        expect(getTermById(rel), `Missing relatedId ${rel} in term ${term.id}`).toBeDefined()
      }
    }
  })

  it('has all 18 stages in the Task Manager project plus additional projects', () => {
    const tm = ALL_PROJECTS.find((p) => p.id === 'task-manager-18')
    expect(tm).toBeDefined()
    expect(tm?.stages.length).toBe(18)
    expect(ALL_PROJECTS.length).toBeGreaterThanOrEqual(4)
  })

  it('compiles every Vue 3 SFC example in lessons, dictionary, projects, and debug cases cleanly', async () => {
    const vueSources: { label: string; code: string }[] = []
    for (const l of ALL_LESSONS) {
      if (l.exampleLanguage === 'vue') vueSources.push({ label: `lesson-${l.id}-ex`, code: l.exampleCode })
      if (l.exercise.language === 'vue') vueSources.push({ label: `lesson-${l.id}-sol`, code: l.exercise.solutionCode })
    }
    for (const t of ALL_DICTIONARY_TERMS) {
      if (t.exampleLanguage === 'vue') vueSources.push({ label: `dict-${t.id}`, code: t.exampleCode })
    }
    for (const p of ALL_PROJECTS) {
      for (const s of p.stages) {
        if (s.language === 'vue') vueSources.push({ label: `proj-${s.id}`, code: s.referenceCode })
      }
    }
    for (const d of DEBUG_CASES) {
      if (d.language === 'vue') vueSources.push({ label: `dbg-${d.id}`, code: d.fixedCode })
    }

    expect(vueSources.length).toBeGreaterThan(25)
    for (const src of vueSources) {
      const compiled = await compileVueSfc(src.code)
      expect(compiled.ok, `Vue SFC compile error in ${src.label}: ${compiled.error}`).toBe(true)
    }
  })

  it('executes pure JS examples cleanly and explains const tasks = ref([]) line-by-line', () => {
    const explanation = explainCodeLine('const tasks = ref([])', 1, 'vue')
    expect(explanation.tokens.map((t) => t.token)).toEqual(['const', 'tasks', '=', 'ref', '()', '[]'])
    expect(explanation.runtimeEffect).toContain('tasks.value')

    // Verify JS thinking & debug solutions execute without errors
    for (const tc of THINKING_CHALLENGES) {
      const res = traceJavaScriptExecution(tc.solutionCode)
      expect(res.error, `Thinking solution error in ${tc.id}`).toBeUndefined()
      expect(res.finalConsole.length).toBeGreaterThan(0)
    }
    for (const dc of DEBUG_CASES) {
      if (dc.language === 'javascript') {
        const res = traceJavaScriptExecution(dc.fixedCode)
        expect(res.error, `Debug fixedCode error in ${dc.id}`).toBeUndefined()
      }
    }
  })
})

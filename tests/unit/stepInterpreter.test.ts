import { describe, expect, it } from 'vitest'
import { traceJavaScriptExecution } from '@/engine/stepInterpreter'

describe('AST Step-by-Step Interpreter', () => {
  it('traces for-loop iterations, variable diffs, and final console output accurately', () => {
    const code = `
      let count = 0;
      for (let i = 0; i < 5; i++) {
        count += i;
      }
      console.log(count);
    `
    const res = traceJavaScriptExecution(code)
    expect(res.supported).toBe(true)
    expect(res.error).toBeUndefined()
    expect(res.finalConsole).toEqual(['10'])
    expect(res.steps.some((s) => s.loopIteration === 5)).toBe(true)
    const changedSteps = res.steps.filter((s) => s.variables.some((v) => v.name === 'count' && v.changed))
    expect(changedSteps.length).toBeGreaterThan(2)
  })

  it('records visual array events for push, filter, and map', () => {
    const code = `
      const nums = [1, 2, 3];
      nums.push(4);
      const evens = nums.filter(n => n % 2 === 0);
      const doubled = evens.map(n => n * 10);
      console.log(doubled);
    `
    const res = traceJavaScriptExecution(code)
    expect(res.error).toBeUndefined()
    const methods = res.steps.map((s) => s.arrayEvent?.method).filter(Boolean)
    expect(methods).toContain('init')
    expect(methods).toContain('push')
    expect(methods).toContain('filter')
    expect(methods).toContain('map')
    expect(res.finalConsole[0]).toContain('[20, 40]')
  })

  it('protects against infinite loops cleanly without hanging', () => {
    const code = `let i = 1; while (i > 0) { i++; }`
    const res = traceJavaScriptExecution(code)
    expect(res.truncated).toBe(true)
    expect(res.error).toBeDefined()
  })

  it('honestly marks browser DOM/fetch APIs as unsupported for pure step tracer', () => {
    const res = traceJavaScriptExecution(`document.querySelector('#app').textContent = 'hi';`)
    expect(res.supported).toBe(false)
    expect(res.unsupportedReason).toContain('document')
  })
})

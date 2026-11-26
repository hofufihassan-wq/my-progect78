import type { BehavioralCheck, CodeLanguage } from '@/types'
import type { SandboxSnapshot } from './sandboxRunner'
import { traceJavaScriptExecution } from './stepInterpreter'

export interface CheckEvaluationResult {
  id: string
  label: string
  passed: boolean
  hint: string
  detail: string
}

export interface ExerciseEvaluationReport {
  allPassed: boolean
  results: CheckEvaluationResult[]
  summaryArabic: string
}

export function evaluateBehavioralChecks(
  code: string,
  language: CodeLanguage,
  checks: BehavioralCheck[],
  snapshot?: SandboxSnapshot | null
): ExerciseEvaluationReport {
  const results: CheckEvaluationResult[] = []

  // Run AST trace in pure JS mode as an extra verified ground-truth source when DOM snapshot isn't present or alongside it
  const trace = language === 'javascript' ? traceJavaScriptExecution(code) : null

  for (const check of checks) {
    let passed = false
    let detail = ''

    switch (check.kind) {
      case 'stdout_includes': {
        const expected = check.expected || ''
        const consoleText = (snapshot?.console ?? []).map((c) => c.message).join('\n')
        const traceText = (trace?.finalConsole ?? []).join('\n')
        const combined = `${consoleText}\n${traceText}`
        passed = combined.includes(expected)
        detail = passed
          ? `ظهر المخرج المتوقع (${expected}) في Console.`
          : `لم يظهر المخرج "${expected}" في Console بعد. المخرج الحالي: ${combined.trim() || 'فارغ'}`
        break
      }

      case 'dom_exists': {
        const target = check.target || ''
        const tags = snapshot?.domSummary.tags ?? []
        const byTag = tags.some((t) => t.tag === target.toLowerCase())
        const byId = target.startsWith('#') && tags.some((t) => t.id === target.slice(1))
        const byClass = target.startsWith('.') && tags.some((t) => t.classes.split(/\s+/).includes(target.slice(1)))
        const byAttr = target.includes('[') && tags.some((t) => t.attrs.some((a) => a.includes(target.replace(/[[\]]/g, ''))))
        passed = byTag || byId || byClass || byAttr
        detail = passed
          ? `تم التحقق من وجود العنصر "${target}" فعلياً داخل المعاينة.`
          : `لم يُعثر على العنصر "${target}" في DOM المعروض.`
        break
      }

      case 'dom_text': {
        const target = check.target?.toLowerCase()
        const tags = snapshot?.domSummary.tags ?? []
        const expected = check.expected || ''
        if (target) {
          const matching = tags.filter((t) =>
            target.startsWith('#')
              ? t.id === target.slice(1)
              : target.startsWith('.')
              ? t.classes.split(/\s+/).includes(target.slice(1))
              : t.tag === target
          )
          passed = matching.some((m) => m.text.includes(expected))
        } else {
          passed = (snapshot?.domSummary.textContent ?? '').includes(expected)
        }
        detail = passed
          ? `النص "${expected}" ظاهر داخل الواجهة.`
          : `النص المطلوب "${expected}" غير ظاهر داخل العنصر المستهدف بعد.`
        break
      }

      case 'css_applied': {
        const prop = check.target || ''
        const expected = check.expected || ''
        const stylesMap = snapshot?.domSummary.computedStyles ?? {}
        const allComputed = Object.values(stylesMap)
        passed = allComputed.some((st) => {
          const val = st[prop] || ''
          return val.toLowerCase().includes(expected.toLowerCase())
        })
        detail = passed
          ? `الخاصية المحسوبة ${prop} مطبّقة فعلياً في المعاينة.`
          : `تحقق من تطبيق الخاصية ${prop} بالقيمة "${expected}" على العنصر.`
        break
      }

      case 'vue_reactive': {
        const expected = check.expected
        const text = snapshot?.domSummary.textContent ?? ''
        const hasNoCompileError = snapshot?.status !== 'error'
        const regexOk = check.target ? new RegExp(check.target).test(code) : true
        passed = hasNoCompileError && regexOk && (expected ? text.includes(expected) : text.length > 0)
        detail = passed
          ? 'المكوّن التفاعلي يعمل ويعرض النتيجة في DOM.'
          : snapshot?.errorArabic || 'لم تكتمل استجابة المكون أو النص المعروض بعد.'
        break
      }

      case 'js_eval': {
        const expected = check.expected || ''
        // Behavior check via clean AST variable/console evaluation or sandbox result
        if (trace && trace.supported && !trace.error) {
          const lastVars = trace.steps[trace.steps.length - 1]?.variables ?? []
          const consoleJoined = trace.finalConsole.join('\n')
          const varMatch = check.target ? lastVars.find((v) => v.name === check.target) : undefined
          if (varMatch) {
            passed = varMatch.value.includes(expected)
            detail = passed
              ? `قيمة المتغير ${check.target} أصبحت ${varMatch.value}.`
              : `قيمة المتغير ${check.target} الحالية هي ${varMatch.value} بدلاً من احتواء ${expected}.`
          } else {
            passed = consoleJoined.includes(expected)
            detail = passed ? 'تحققت النتيجة البرمجية في المخرجات.' : 'تحقق من ناتج التنفيذ المطلوب.'
          }
        } else if (snapshot && snapshot.status === 'ready') {
          const combined = `${snapshot.console.map((c) => c.message).join('\n')}\n${snapshot.domSummary.textContent}`
          passed = combined.includes(expected)
          detail = passed ? 'تم التحقق من النتيجة داخل المعاينة.' : 'النتيجة الفعلية لا تطابق المطلوب بعد.'
        }
        break
      }

      case 'regex_match': {
        const re = new RegExp(check.expected || '', 'm')
        passed = re.test(code)
        detail = passed ? 'البنية المطلوبة مستخدمة بشكل سليم.' : 'تأكد من كتابة البنية البرمجية المطلوبة.'
        break
      }
    }

    results.push({
      id: check.id,
      label: check.label,
      passed,
      hint: check.hint,
      detail
    })
  }

  const passedCount = results.filter((r) => r.passed).length
  const allPassed = results.length > 0 && passedCount === results.length
  const summaryArabic = allPassed
    ? `ممتاز! نجحت جميع المعايير (${passedCount}/${results.length}) بناءً على التنفيذ الفعلي.`
    : `تحقّق ${passedCount} من ${results.length} معايير. راجع الملاحظات والتلميح أدناه لإصلاح الباقي.`

  return { allPassed, results, summaryArabic }
}

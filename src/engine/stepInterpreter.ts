import * as acorn from 'acorn'
import type {
  ArrayVisualEvent,
  ExecutionStep,
  TraceResult,
  TraceVariableChange
} from '@/types'
import { translateRuntimeError } from './errorTranslator'

const MAX_STEPS = 1000
const MAX_LOOP_ITERATIONS = 300

interface ScopeBinding {
  kind: 'const' | 'let' | 'var'
  value: unknown
}

interface EnvScope {
  name: string
  vars: Map<string, ScopeBinding>
  parent: EnvScope | null
}

class ReturnSignal {
  constructor(public value: unknown) {}
}
class BreakSignal {}
class ContinueSignal {}

interface CallableFn {
  __isMadarFn: true
  name: string
  params: acorn.Pattern[]
  body: acorn.BlockStatement | acorn.Expression
  closure: EnvScope
}

function isCallableFn(v: unknown): v is CallableFn {
  return Boolean(v && typeof v === 'object' && (v as CallableFn).__isMadarFn)
}

function formatVal(val: unknown, depth = 0): string {
  if (val === undefined) return 'undefined'
  if (val === null) return 'null'
  if (typeof val === 'string') return JSON.stringify(val)
  if (typeof val === 'number' || typeof val === 'boolean') return String(val)
  if (isCallableFn(val)) return `ƒ ${val.name}()`
  if (typeof val === 'function') return 'ƒ ()'
  if (Array.isArray(val)) {
    if (depth > 1) return `[Array(${val.length})]`
    return `[${val.map((x) => formatVal(x, depth + 1)).join(', ')}]`
  }
  if (typeof val === 'object') {
    if (depth > 1) return '{...}'
    const entries = Object.entries(val as Record<string, unknown>)
      .slice(0, 6)
      .map(([k, v]) => `${k}: ${formatVal(v, depth + 1)}`)
    return `{ ${entries.join(', ')}${Object.keys(val as object).length > 6 ? ', ...' : ''} }`
  }
  return String(val)
}

function cloneForSnapshot(val: unknown): unknown {
  if (Array.isArray(val)) return val.map((x) => cloneForSnapshot(x))
  if (val && typeof val === 'object' && !isCallableFn(val)) {
    const out: Record<string, unknown> = {}
    for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
      out[k] = cloneForSnapshot(v)
    }
    return out
  }
  return val
}

function valueTypeLabel(val: unknown): string {
  if (val === null) return 'null'
  if (Array.isArray(val)) return 'array'
  if (isCallableFn(val)) return 'function'
  return typeof val
}

/**
 * Genuine bounded AST-based JavaScript step-by-step interpreter.
 * Uses acorn to trace variable transitions, loop iterations, conditions,
 * call stack frames, and array visualization events safely.
 */
export function traceJavaScriptExecution(sourceCode: string): TraceResult {
  const browserApiPattern = /\b(document|window|fetch|localStorage|XMLHttpRequest|setTimeout|setInterval|alert|prompt)\b/
  const browserMatch = sourceCode.match(browserApiPattern)
  if (browserMatch) {
    return {
      supported: false,
      unsupportedReason: `الكود يستخدم واجهة المتصفح (${browserMatch[1]}). شغّل المثال في المعاينة المعزولة الكاملة لمشاهدة التفاعل المباشر.`,
      steps: [],
      finalConsole: []
    }
  }

  let ast: acorn.Program
  try {
    ast = acorn.parse(sourceCode, {
      ecmaVersion: 'latest',
      sourceType: 'script',
      locations: true
    })
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err)
    const lineMatch = msg.match(/\((\d+):\d+\)/)
    const translated = translateRuntimeError(`SyntaxError: ${msg}`)
    return {
      supported: true,
      steps: [],
      finalConsole: [],
      error: {
        raw: msg,
        arabicExplanation: translated.arabicExplanation,
        line: lineMatch ? Number(lineMatch[1]) : undefined
      }
    }
  }

  const globalScope: EnvScope = {
    name: 'Global',
    vars: new Map(),
    parent: null
  }

  const steps: ExecutionStep[] = []
  const finalConsole: string[] = []
  const callStack: string[] = ['Global']
  let prevFormattedVars = new Map<string, string>()
  let stepCounter = 0
  let truncated = false

  function collectVisibleVars(scope: EnvScope): TraceVariableChange[] {
    const orderedScopes: EnvScope[] = []
    let cursor: EnvScope | null = scope
    while (cursor) {
      orderedScopes.unshift(cursor)
      cursor = cursor.parent
    }
    const merged = new Map<string, { val: unknown; scopeLabel: string }>()
    for (const sc of orderedScopes) {
      for (const [name, binding] of sc.vars.entries()) {
        const key = sc === globalScope ? name : `${sc.name}.${name}`
        merged.set(key, { val: binding.value, scopeLabel: name })
      }
    }
    const list: TraceVariableChange[] = []
    const nextFormatted = new Map<string, string>()
    for (const [displayName, info] of merged.entries()) {
      const formatted = formatVal(info.val)
      const prev = prevFormattedVars.get(displayName)
      nextFormatted.set(displayName, formatted)
      list.push({
        name: displayName,
        previousValue: prev,
        value: formatted,
        changed: prev !== formatted,
        type: valueTypeLabel(info.val)
      })
    }
    prevFormattedVars = nextFormatted
    return list
  }

  function recordStep(
    node: acorn.Node,
    scope: EnvScope,
    summary: string,
    extras?: {
      conditionResult?: boolean
      loopIteration?: number
      consoleOutput?: string
      arrayEvent?: ArrayVisualEvent
    }
  ): void {
    if (stepCounter >= MAX_STEPS) {
      truncated = true
      throw new Error(`تم بلوغ الحد الأقصى لخطوات التتبع (${MAX_STEPS} خطوة) لمنع تجميد المتصفح.`)
    }
    const line = node.loc?.start.line ?? 1
    steps.push({
      stepIndex: stepCounter++,
      line,
      statementSummary: summary,
      scopeName: scope.name,
      callStack: [...callStack],
      conditionResult: extras?.conditionResult,
      loopIteration: extras?.loopIteration,
      variables: collectVisibleVars(scope),
      consoleOutput: extras?.consoleOutput,
      arrayEvent: extras?.arrayEvent
    })
  }

  function lookupBinding(scope: EnvScope, name: string): { scope: EnvScope; binding: ScopeBinding } | null {
    let cur: EnvScope | null = scope
    while (cur) {
      const found = cur.vars.get(name)
      if (found) return { scope: cur, binding: found }
      cur = cur.parent
    }
    return null
  }

  function declarePattern(pattern: acorn.Pattern, value: unknown, kind: 'const' | 'let' | 'var', scope: EnvScope): void {
    if (pattern.type === 'Identifier') {
      scope.vars.set(pattern.name, { kind, value: cloneForSnapshot(value) })
      return
    }
    if (pattern.type === 'ArrayPattern') {
      const arr = Array.isArray(value) ? value : []
      pattern.elements.forEach((el, idx) => {
        if (!el) return
        if (el.type === 'RestElement') {
          declarePattern(el.argument, arr.slice(idx), kind, scope)
        } else {
          declarePattern(el, arr[idx], kind, scope)
        }
      })
      return
    }
    if (pattern.type === 'ObjectPattern') {
      const obj = (value && typeof value === 'object' ? value : {}) as Record<string, unknown>
      for (const prop of pattern.properties) {
        if (prop.type === 'Property') {
          const key = prop.key.type === 'Identifier' ? prop.key.name : String((prop.key as acorn.Literal).value)
          declarePattern(prop.value, obj[key], kind, scope)
        } else if (prop.type === 'RestElement') {
          declarePattern(prop.argument, { ...obj }, kind, scope)
        }
      }
      return
    }
    if (pattern.type === 'AssignmentPattern') {
      const resolved = value === undefined ? evalExpr(pattern.right, scope) : value
      declarePattern(pattern.left, resolved, kind, scope)
    }
  }

  function invokeCallable(fn: CallableFn, args: unknown[], callNode: acorn.Node): unknown {
    const fnScope: EnvScope = {
      name: `${fn.name}()`,
      vars: new Map(),
      parent: fn.closure
    }
    fn.params.forEach((param, idx) => {
      if (param.type === 'RestElement') {
        declarePattern(param.argument, args.slice(idx), 'let', fnScope)
      } else {
        declarePattern(param, args[idx], 'let', fnScope)
      }
    })
    callStack.push(`${fn.name}()`)
    try {
      if (fn.body.type === 'BlockStatement') {
        recordStep(callNode, fnScope, `دخول الدالة ${fn.name}(${args.map((a) => formatVal(a)).join(', ')})`)
        execBlock(fn.body, fnScope, false)
        return undefined
      } else {
        const res = evalExpr(fn.body, fnScope)
        recordStep(fn.body, fnScope, `إرجاع من ${fn.name}: ${formatVal(res)}`, {
          arrayEvent: {
            method: 'return',
            targetName: fn.name,
            beforeItems: args.map((a) => formatVal(a)),
            afterItems: [formatVal(res)],
            description: `الدالة ${fn.name} أعادت القيمة ${formatVal(res)}`
          }
        })
        return res
      }
    } catch (sig) {
      if (sig instanceof ReturnSignal) {
        return sig.value
      }
      throw sig
    } finally {
      callStack.pop()
    }
  }

  function evalExpr(node: acorn.Expression | acorn.PrivateIdentifier | acorn.Super, scope: EnvScope): unknown {
    switch (node.type) {
      case 'Literal':
        return node.value
      case 'Identifier': {
        if (node.name === 'undefined') return undefined
        if (node.name === 'Math') return Math
        if (node.name === 'JSON') return JSON
        if (node.name === 'Number') return Number
        if (node.name === 'String') return String
        if (node.name === 'Boolean') return Boolean
        if (node.name === 'Array') return Array
        if (node.name === 'Object') return Object
        const found = lookupBinding(scope, node.name)
        if (!found) {
          throw new ReferenceError(`${node.name} is not defined`)
        }
        return found.binding.value
      }
      case 'TemplateLiteral': {
        let out = ''
        for (let i = 0; i < node.quasis.length; i++) {
          out += node.quasis[i].value.cooked ?? ''
          if (i < node.expressions.length) {
            out += String(evalExpr(node.expressions[i], scope))
          }
        }
        return out
      }
      case 'ArrayExpression': {
        const result: unknown[] = []
        for (const el of node.elements) {
          if (!el) {
            result.push(undefined)
          } else if (el.type === 'SpreadElement') {
            const spreadVal = evalExpr(el.argument, scope)
            if (Array.isArray(spreadVal)) result.push(...spreadVal)
          } else {
            result.push(evalExpr(el, scope))
          }
        }
        return result
      }
      case 'ObjectExpression': {
        const obj: Record<string, unknown> = {}
        for (const prop of node.properties) {
          if (prop.type === 'SpreadElement') {
            const sp = evalExpr(prop.argument, scope)
            if (sp && typeof sp === 'object') Object.assign(obj, sp)
          } else {
            const key =
              prop.computed
                ? String(evalExpr(prop.key as acorn.Expression, scope))
                : prop.key.type === 'Identifier'
                ? prop.key.name
                : String((prop.key as acorn.Literal).value)
            obj[key] = evalExpr(prop.value as acorn.Expression, scope)
          }
        }
        return obj
      }
      case 'UnaryExpression': {
        const arg = evalExpr(node.argument, scope)
        switch (node.operator) {
          case '!':
            return !arg
          case '-':
            return -(arg as number)
          case '+':
            return +(arg as number)
          case 'typeof':
            return isCallableFn(arg) ? 'function' : typeof arg
          default:
            return undefined
        }
      }
      case 'BinaryExpression': {
        const left = evalExpr(node.left, scope) as number
        const right = evalExpr(node.right, scope) as number
        switch (node.operator) {
          case '+':
            return (left as unknown as string) + (right as unknown as string)
          case '-':
            return left - right
          case '*':
            return left * right
          case '/':
            return left / right
          case '%':
            return left % right
          case '**':
            return left ** right
          case '===':
            return left === right
          case '!==':
            return left !== right
          case '==':
            // eslint-disable-next-line eqeqeq
            return left == right
          case '!=':
            // eslint-disable-next-line eqeqeq
            return left != right
          case '<':
            return left < right
          case '<=':
            return left <= right
          case '>':
            return left > right
          case '>=':
            return left >= right
          default:
            return undefined
        }
      }
      case 'LogicalExpression': {
        const left = evalExpr(node.left, scope)
        if (node.operator === '&&') return left ? evalExpr(node.right, scope) : left
        if (node.operator === '||') return left ? left : evalExpr(node.right, scope)
        if (node.operator === '??') return left !== null && left !== undefined ? left : evalExpr(node.right, scope)
        return undefined
      }
      case 'ConditionalExpression':
        return evalExpr(node.test, scope) ? evalExpr(node.consequent, scope) : evalExpr(node.alternate, scope)
      case 'AssignmentExpression': {
        const rightVal = evalExpr(node.right, scope)
        if (node.left.type === 'Identifier') {
          const found = lookupBinding(scope, node.left.name)
          if (!found) throw new ReferenceError(`${node.left.name} is not defined`)
          if (found.binding.kind === 'const') {
            throw new TypeError('Assignment to constant variable.')
          }
          const cur = found.binding.value
          let next = rightVal
          if (node.operator === '+=') next = (cur as number) + (rightVal as number)
          else if (node.operator === '-=') next = (cur as number) - (rightVal as number)
          else if (node.operator === '*=') next = (cur as number) * (rightVal as number)
          else if (node.operator === '/=') next = (cur as number) / (rightVal as number)
          found.binding.value = next
          return next
        }
        if (node.left.type === 'MemberExpression') {
          const targetObj = evalExpr(node.left.object, scope) as Record<string, unknown>
          const propKey = node.left.computed
            ? String(evalExpr(node.left.property as acorn.Expression, scope))
            : (node.left.property as acorn.Identifier).name
          if (propKey === '__proto__' || propKey === 'constructor' || propKey === 'prototype') {
            throw new Error('Blocked unsafe property access.')
          }
          targetObj[propKey] = rightVal
          return rightVal
        }
        return rightVal
      }
      case 'UpdateExpression': {
        if (node.argument.type !== 'Identifier') return undefined
        const found = lookupBinding(scope, node.argument.name)
        if (!found) throw new ReferenceError(`${node.argument.name} is not defined`)
        if (found.binding.kind === 'const') throw new TypeError('Assignment to constant variable.')
        const oldNum = Number(found.binding.value)
        const nextNum = node.operator === '++' ? oldNum + 1 : oldNum - 1
        found.binding.value = nextNum
        return node.prefix ? nextNum : oldNum
      }
      case 'MemberExpression': {
        const obj = evalExpr(node.object, scope)
        if (obj === null || obj === undefined) {
          if (node.optional) return undefined
          throw new TypeError(`Cannot read properties of ${obj === null ? 'null' : 'undefined'}`)
        }
        const key = node.computed
          ? evalExpr(node.property as acorn.Expression, scope)
          : (node.property as acorn.Identifier).name
        if (key === '__proto__' || key === 'constructor' || key === 'prototype') {
          return undefined
        }
        return (obj as Record<string, unknown>)[String(key)]
      }
      case 'ArrowFunctionExpression':
      case 'FunctionExpression':
        return {
          __isMadarFn: true,
          name: node.type === 'FunctionExpression' && node.id ? node.id.name : 'arrowFn',
          params: node.params,
          body: node.body,
          closure: scope
        } satisfies CallableFn
      case 'CallExpression': {
        const args = node.arguments.map((arg) =>
          arg.type === 'SpreadElement' ? evalExpr(arg.argument, scope) : evalExpr(arg, scope)
        )

        // console.log(...)
        if (
          node.callee.type === 'MemberExpression' &&
          node.callee.object.type === 'Identifier' &&
          node.callee.object.name === 'console'
        ) {
          const formatted = args.map((a) => (typeof a === 'string' ? a : formatVal(a))).join(' ')
          finalConsole.push(formatted)
          recordStep(node, scope, `طباعة في Console: ${formatted}`, { consoleOutput: formatted })
          return undefined
        }

        // Array & Object method calls with visual tracking
        if (node.callee.type === 'MemberExpression') {
          const targetObj = evalExpr(node.callee.object, scope)
          const methodName = node.callee.computed
            ? String(evalExpr(node.callee.property as acorn.Expression, scope))
            : (node.callee.property as acorn.Identifier).name
          const targetName =
            node.callee.object.type === 'Identifier' ? node.callee.object.name : 'array'

          if (Array.isArray(targetObj)) {
            const beforeItems = targetObj.map((x) => formatVal(x))
            if (methodName === 'push') {
              targetObj.push(...args)
              const afterItems = targetObj.map((x) => formatVal(x))
              recordStep(node, scope, `إضافة عنصر عبر ${targetName}.push(${args.map((a) => formatVal(a)).join(', ')})`, {
                arrayEvent: {
                  method: 'push',
                  targetName,
                  beforeItems,
                  afterItems,
                  description: `أضيف العنصر إلى نهاية ${targetName}`
                }
              })
              return targetObj.length
            }
            if (methodName === 'pop') {
              const removed = targetObj.pop()
              recordStep(node, scope, `إزالة آخر عنصر عبر ${targetName}.pop()`, {
                arrayEvent: {
                  method: 'pop',
                  targetName,
                  beforeItems,
                  afterItems: targetObj.map((x) => formatVal(x)),
                  description: `أُزيل العنصر الأخير (${formatVal(removed)})`
                }
              })
              return removed
            }
            if (methodName === 'shift') {
              const removed = targetObj.shift()
              recordStep(node, scope, `إزالة أول عنصر عبر ${targetName}.shift()`, {
                arrayEvent: {
                  method: 'shift',
                  targetName,
                  beforeItems,
                  afterItems: targetObj.map((x) => formatVal(x)),
                  description: `أُزيل العنصر الأول (${formatVal(removed)})`
                }
              })
              return removed
            }
            if (methodName === 'unshift') {
              targetObj.unshift(...args)
              recordStep(node, scope, `إضافة عنصر في البداية عبر ${targetName}.unshift()`, {
                arrayEvent: {
                  method: 'unshift',
                  targetName,
                  beforeItems,
                  afterItems: targetObj.map((x) => formatVal(x)),
                  description: `أضيف عنصر في بداية ${targetName}`
                }
              })
              return targetObj.length
            }
            if (methodName === 'filter' && isCallableFn(args[0])) {
              const cb = args[0]
              const itemChecks: { item: string; passed: boolean }[] = []
              const filtered: unknown[] = []
              targetObj.forEach((item, idx) => {
                const ok = Boolean(invokeCallable(cb, [item, idx, targetObj], node))
                itemChecks.push({ item: formatVal(item), passed: ok })
                if (ok) filtered.push(item)
              })
              recordStep(node, scope, `تصفية ${targetName}.filter() → ${filtered.length} عناصر مطابقة`, {
                arrayEvent: {
                  method: 'filter',
                  targetName,
                  beforeItems,
                  afterItems: filtered.map((x) => formatVal(x)),
                  itemChecks,
                  description: `احتفظت filter فقط بالعناصر التي حققت الشرط (true)`
                }
              })
              return filtered
            }
            if (methodName === 'map' && isCallableFn(args[0])) {
              const cb = args[0]
              const itemChecks: { item: string; transformed: string }[] = []
              const mapped = targetObj.map((item, idx) => {
                const res = invokeCallable(cb, [item, idx, targetObj], node)
                itemChecks.push({ item: formatVal(item), transformed: formatVal(res) })
                return res
              })
              recordStep(node, scope, `تحويل ${targetName}.map() → مصفوفة جديدة`, {
                arrayEvent: {
                  method: 'map',
                  targetName,
                  beforeItems,
                  afterItems: mapped.map((x) => formatVal(x)),
                  itemChecks,
                  description: `حوّلت map كل عنصر إلى قيمة جديدة دون تعديل الأصل`
                }
              })
              return mapped
            }
            if (methodName === 'find' && isCallableFn(args[0])) {
              const cb = args[0]
              const itemChecks: { item: string; passed: boolean }[] = []
              let foundItem: unknown = undefined
              for (let idx = 0; idx < targetObj.length; idx++) {
                const item = targetObj[idx]
                const ok = Boolean(invokeCallable(cb, [item, idx, targetObj], node))
                itemChecks.push({ item: formatVal(item), passed: ok })
                if (ok) {
                  foundItem = item
                  break
                }
              }
              recordStep(node, scope, `بحث ${targetName}.find() → ${formatVal(foundItem)}`, {
                arrayEvent: {
                  method: 'find',
                  targetName,
                  beforeItems,
                  afterItems: foundItem !== undefined ? [formatVal(foundItem)] : [],
                  itemChecks,
                  description: `تتوقف find عند أول عنصر يحقق الشرط وتُرجعه مباشرة`
                }
              })
              return foundItem
            }
            if (methodName === 'forEach' && isCallableFn(args[0])) {
              const cb = args[0]
              targetObj.forEach((item, idx) => {
                invokeCallable(cb, [item, idx, targetObj], node)
              })
              recordStep(node, scope, `مرور ${targetName}.forEach() على ${targetObj.length} عناصر`, {
                arrayEvent: {
                  method: 'forEach',
                  targetName,
                  beforeItems,
                  afterItems: beforeItems,
                  description: `نفّذت forEach الدالة على كل عنصر وتُرجع undefined`
                }
              })
              return undefined
            }
            if (methodName === 'reduce' && isCallableFn(args[0])) {
              const cb = args[0]
              let acc = args.length > 1 ? args[1] : targetObj[0]
              const startIdx = args.length > 1 ? 0 : 1
              for (let idx = startIdx; idx < targetObj.length; idx++) {
                acc = invokeCallable(cb, [acc, targetObj[idx], idx, targetObj], node)
              }
              recordStep(node, scope, `تجميع ${targetName}.reduce() → ${formatVal(acc)}`, {
                arrayEvent: {
                  method: 'reduce',
                  targetName,
                  beforeItems,
                  afterItems: [formatVal(acc)],
                  description: `جمّعت reduce عناصر المصفوفة في نتيجة واحدة: ${formatVal(acc)}`
                }
              })
              return acc
            }
          }

          if (targetObj !== null && targetObj !== undefined) {
            const member = (targetObj as Record<string, unknown>)[methodName]
            if (typeof member === 'function') {
              return (member as (...a: unknown[]) => unknown).apply(targetObj, args)
            }
          }
          throw new TypeError(`${methodName} is not a function`)
        }

        const calleeVal = evalExpr(node.callee, scope)
        if (isCallableFn(calleeVal)) {
          return invokeCallable(calleeVal, args, node)
        }
        if (typeof calleeVal === 'function') {
          return (calleeVal as (...a: unknown[]) => unknown)(...args)
        }
        const calleeLabel = node.callee.type === 'Identifier' ? node.callee.name : 'expression'
        throw new TypeError(`${calleeLabel} is not a function`)
      }
      default:
        return undefined
    }
  }

  function execBlock(block: acorn.BlockStatement, parentScope: EnvScope, createScope = true): void {
    const scope: EnvScope = createScope ? { name: parentScope.name, vars: new Map(), parent: parentScope } : parentScope
    hoistFunctions(block.body, scope)
    for (const stmt of block.body) {
      execStmt(stmt, scope)
    }
  }

  function hoistFunctions(statements: (acorn.Statement | acorn.ModuleDeclaration)[], scope: EnvScope): void {
    for (const stmt of statements) {
      if (stmt.type === 'FunctionDeclaration' && stmt.id) {
        const fn: CallableFn = {
          __isMadarFn: true,
          name: stmt.id.name,
          params: stmt.params,
          body: stmt.body,
          closure: scope
        }
        scope.vars.set(stmt.id.name, { kind: 'var', value: fn })
      }
    }
  }

  function execStmt(stmt: acorn.Statement, scope: EnvScope): void {
    switch (stmt.type) {
      case 'EmptyStatement':
        return
      case 'BlockStatement':
        execBlock(stmt, scope, true)
        return
      case 'FunctionDeclaration':
        // Already hoisted, no runtime step needed unless inspected
        return
      case 'VariableDeclaration': {
        const declKind = stmt.kind === 'let' || stmt.kind === 'var' ? stmt.kind : 'const'
        for (const decl of stmt.declarations) {
          const val = decl.init ? evalExpr(decl.init, scope) : undefined
          declarePattern(decl.id, val, declKind, scope)
          const label = decl.id.type === 'Identifier' ? decl.id.name : 'متغير'
          const arrEvent: ArrayVisualEvent | undefined = Array.isArray(val)
            ? {
                method: 'init',
                targetName: label,
                beforeItems: [],
                afterItems: val.map((x) => formatVal(x)),
                description: `إنشاء مصفوفة ${label} تحتوي على ${val.length} عناصر`
              }
            : undefined
          recordStep(stmt, scope, `تهيئة ${stmt.kind} ${label} = ${formatVal(val)}`, { arrayEvent: arrEvent })
        }
        return
      }
      case 'ExpressionStatement': {
        // console & array methods already record rich descriptive steps inside CallExpression,
        // avoid duplicating if the expression itself was solely console.log
        const isConsole =
          stmt.expression.type === 'CallExpression' &&
          stmt.expression.callee.type === 'MemberExpression' &&
          stmt.expression.callee.object.type === 'Identifier' &&
          stmt.expression.callee.object.name === 'console'
        const val = evalExpr(stmt.expression, scope)
        if (!isConsole) {
          recordStep(stmt, scope, `تنفيذ تعبير ← ${formatVal(val)}`)
        }
        return
      }
      case 'IfStatement': {
        const cond = Boolean(evalExpr(stmt.test, scope))
        recordStep(stmt, scope, `فحص شرط if ← ${cond ? 'صحيح (true)' : 'خاطئ (false)'}`, {
          conditionResult: cond
        })
        if (cond) {
          execStmt(stmt.consequent, scope)
        } else if (stmt.alternate) {
          execStmt(stmt.alternate, scope)
        }
        return
      }
      case 'SwitchStatement': {
        const disc = evalExpr(stmt.discriminant, scope)
        recordStep(stmt, scope, `فحص switch(${formatVal(disc)})`)
        let matched = false
        try {
          for (const c of stmt.cases) {
            if (!matched && c.test) {
              const testVal = evalExpr(c.test, scope)
              if (disc === testVal) matched = true
            } else if (!matched && c.test === null) {
              matched = true
            }
            if (matched) {
              for (const s of c.consequent) {
                execStmt(s, scope)
              }
            }
          }
        } catch (sig) {
          if (!(sig instanceof BreakSignal)) throw sig
        }
        return
      }
      case 'ForStatement': {
        const loopScope: EnvScope = { name: `${scope.name} (for)`, vars: new Map(), parent: scope }
        if (stmt.init) {
          if (stmt.init.type === 'VariableDeclaration') {
            execStmt(stmt.init, loopScope)
          } else {
            evalExpr(stmt.init, loopScope)
            recordStep(stmt, loopScope, 'تهيئة عدّاد حلقة for')
          }
        }
        let iter = 0
        while (iter < MAX_LOOP_ITERATIONS) {
          const cond = stmt.test ? Boolean(evalExpr(stmt.test, loopScope)) : true
          recordStep(stmt, loopScope, `شرط تكرار for (الدورة ${iter + 1}) ← ${cond ? 'true' : 'false'}`, {
            conditionResult: cond,
            loopIteration: iter + 1
          })
          if (!cond) break
          try {
            execStmt(stmt.body, loopScope)
          } catch (sig) {
            if (sig instanceof BreakSignal) break
            if (!(sig instanceof ContinueSignal)) throw sig
          }
          if (stmt.update) {
            evalExpr(stmt.update, loopScope)
            recordStep(stmt, loopScope, `تحديث عدّاد الحلقة (نهاية الدورة ${iter + 1})`, {
              loopIteration: iter + 1
            })
          }
          iter++
        }
        if (iter >= MAX_LOOP_ITERATIONS) {
          truncated = true
          throw new Error(`تجاوزت الحلقة ${MAX_LOOP_ITERATIONS} دورة (احتمال حلقة لا نهائية).`)
        }
        return
      }
      case 'WhileStatement': {
        let iter = 0
        while (iter < MAX_LOOP_ITERATIONS) {
          const cond = Boolean(evalExpr(stmt.test, scope))
          recordStep(stmt, scope, `شرط while (الدورة ${iter + 1}) ← ${cond ? 'true' : 'false'}`, {
            conditionResult: cond,
            loopIteration: iter + 1
          })
          if (!cond) break
          try {
            execStmt(stmt.body, scope)
          } catch (sig) {
            if (sig instanceof BreakSignal) break
            if (!(sig instanceof ContinueSignal)) throw sig
          }
          iter++
        }
        if (iter >= MAX_LOOP_ITERATIONS) {
          truncated = true
          throw new Error(`تجاوزت حلقة while ${MAX_LOOP_ITERATIONS} دورة (احتمال حلقة لا نهائية).`)
        }
        return
      }
      case 'ReturnStatement': {
        const val = stmt.argument ? evalExpr(stmt.argument, scope) : undefined
        recordStep(stmt, scope, `إرجاع قيمة return ← ${formatVal(val)}`, {
          arrayEvent: {
            method: 'return',
            targetName: scope.name,
            beforeItems: [],
            afterItems: [formatVal(val)],
            description: `خرجت الدالة بالقيمة ${formatVal(val)}`
          }
        })
        throw new ReturnSignal(val)
      }
      case 'BreakStatement':
        throw new BreakSignal()
      case 'ContinueStatement':
        throw new ContinueSignal()
      case 'TryStatement': {
        try {
          execBlock(stmt.block, scope, true)
        } catch (err) {
          if (err instanceof ReturnSignal || err instanceof BreakSignal || err instanceof ContinueSignal) {
            throw err
          }
          if (stmt.handler) {
            const catchScope: EnvScope = { name: `${scope.name} (catch)`, vars: new Map(), parent: scope }
            if (stmt.handler.param) {
              const errObj = err instanceof Error ? { message: err.message, name: err.name } : err
              declarePattern(stmt.handler.param, errObj, 'let', catchScope)
            }
            recordStep(stmt.handler, catchScope, 'التقاط الخطأ داخل catch')
            execBlock(stmt.handler.body, catchScope, false)
          } else if (!stmt.finalizer) {
            throw err
          }
        } finally {
          if (stmt.finalizer) {
            execBlock(stmt.finalizer, scope, true)
          }
        }
        return
      }
      case 'ThrowStatement': {
        const thrown = evalExpr(stmt.argument, scope)
        if (thrown instanceof Error) throw thrown
        throw new Error(typeof thrown === 'string' ? thrown : formatVal(thrown))
      }
      default:
        return
    }
  }

  try {
    hoistFunctions(ast.body, globalScope)
    for (const stmt of ast.body) {
      execStmt(stmt as acorn.Statement, globalScope)
    }
    return {
      supported: true,
      steps,
      finalConsole,
      truncated
    }
  } catch (err) {
    const raw = err instanceof Error ? err.message : String(err)
    const translated = translateRuntimeError(raw)
    return {
      supported: true,
      steps,
      finalConsole,
      truncated,
      error: {
        raw,
        arabicExplanation: translated.arabicExplanation
      }
    }
  }
}

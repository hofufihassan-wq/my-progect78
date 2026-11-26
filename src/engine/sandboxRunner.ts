import type { CodeLanguage, SandboxConsoleEntry } from '@/types'
import { translateRuntimeError } from './errorTranslator'

export interface SandboxExecutionPayload {
  runId: string
  language: CodeLanguage
  code: string
  extraCss?: string
  extraHtml?: string
}

export interface SandboxSnapshot {
  runId: string
  status: 'ready' | 'error'
  console: SandboxConsoleEntry[]
  domSummary: {
    tags: { tag: string; id: string; classes: string; text: string; attrs: string[] }[]
    htmlLength: number
    textContent: string
    computedStyles: Record<string, Record<string, string>>
  }
  errorMessage?: string
  errorArabic?: string
}

let cachedVueRuntimeRaw: string | null = null

async function getVueRuntimeSource(): Promise<string> {
  if (cachedVueRuntimeRaw) return cachedVueRuntimeRaw
  const mod = await import('vue/dist/vue.global.prod.js?raw')
  cachedVueRuntimeRaw = mod.default
  return cachedVueRuntimeRaw
}

export interface CompiledSfcResult {
  ok: boolean
  scriptCode?: string
  templateCode?: string
  styleCode?: string
  error?: string
}

/**
 * Compiles a Vue 3 Single File Component safely using @vue/compiler-sfc.
 */
export async function compileVueSfc(sfcSource: string): Promise<CompiledSfcResult> {
  try {
    const compiler = await import('@vue/compiler-sfc')
    const { descriptor, errors } = compiler.parse(sfcSource, { filename: 'Playground.vue' })
    if (errors.length > 0) {
      return { ok: false, error: errors.map((e) => e.message).join('\n') }
    }

    let scriptOutput = 'const __sfc__ = {};'
    let bindings: Record<string, unknown> | undefined
    const hasScoped = descriptor.styles.some((s) => s.scoped)
    if (descriptor.script || descriptor.scriptSetup) {
      const compiledScript = compiler.compileScript(descriptor, {
        id: 'madar-sfc',
        inlineTemplate: false
      })
      bindings = compiledScript.bindings as Record<string, unknown> | undefined
      let rawJs = compiledScript.content
      // Convert ES imports from 'vue' to destructuring from global Vue inside sandbox
      rawJs = rawJs.replace(
        /import\s*\{([^}]+)\}\s*from\s*['"]vue['"]\s*;?/g,
        (_m, imports: string) => {
          const mapped = imports
            .split(',')
            .map((part) => part.trim())
            .filter(Boolean)
            .map((part) => {
              const asMatch = part.match(/^(\w+)\s+as\s+(\w+)$/)
              return asMatch ? `${asMatch[1]}: ${asMatch[2]}` : part
            })
            .join(', ')
          return `const { ${mapped} } = Vue;`
        }
      )
      // Transform export default ... into __sfc__ assignment
      rawJs = rawJs.replace(/export\s+default\s+/, 'const __sfc__ = ')
      // Strip TS annotations lightly if someone wrote basic TS inside <script setup>
      rawJs = rawJs.replace(/\bdefineProps<[^>]+>\(\)/g, 'defineProps()')
      scriptOutput = rawJs
    }

    let templateOutput = ''
    if (descriptor.template) {
      const compiledTemplate = compiler.compileTemplate({
        source: descriptor.template.content,
        filename: 'Playground.vue',
        id: 'madar-sfc',
        compilerOptions: {
          mode: 'function',
          bindingMetadata: bindings as never
        }
      })
      if (compiledTemplate.errors.length > 0) {
        return { ok: false, error: compiledTemplate.errors.map((e) => String(e)).join('\n') }
      }
      templateOutput = compiledTemplate.code
    }

    const styleOutput = descriptor.styles.map((s) => s.content).join('\n')

    return {
      ok: true,
      scriptCode: scriptOutput,
      templateCode: templateOutput,
      styleCode: styleOutput
    }
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : String(err)
    }
  }
}

/**
 * Generates an isolated HTML document (srcdoc) for sandbox="allow-scripts" iframe execution.
 * No allow-same-origin, so host localStorage and DOM remain strictly inaccessible.
 */
export async function buildSandboxSrcdoc(payload: SandboxExecutionPayload): Promise<string> {
  const { runId, language, code, extraCss = '', extraHtml = '' } = payload

  const bridgeScript = `
    (function() {
      const RUN_ID = ${JSON.stringify(runId)};
      const consoleBuffer = [];
      const mockStorage = new Map();

      // Ephemeral sandboxed localStorage shim (no access to parent app storage)
      try {
        Object.defineProperty(window, 'localStorage', {
          value: {
            getItem: (k) => mockStorage.has(String(k)) ? mockStorage.get(String(k)) : null,
            setItem: (k, v) => mockStorage.set(String(k), String(v)),
            removeItem: (k) => mockStorage.delete(String(k)),
            clear: () => mockStorage.clear(),
            get length() { return mockStorage.size; }
          }
        });
      } catch(e) {}

      // Safe educational mock fetch inside isolated iframe
      const SAMPLE_API = {
        '/api/tasks': [
          { id: 1, title: 'مراجعة أساسيات HTML', done: true },
          { id: 2, title: 'بناء واجهة CSS متجاوبة', done: false },
          { id: 3, title: 'تطبيق filter و map في JS', done: false }
        ],
        '/api/products': [
          { id: 1, name: 'دورة HTML & CSS', price: 0, tag: 'أساسي' },
          { id: 2, name: 'تطبيق Vue 3 التفاعلي', price: 49, tag: 'تطبيقي' },
          { id: 3, name: 'مختبر الخوارزميات', price: 29, tag: 'منطق' }
        ],
        '/api/user': { id: 101, name: 'سارة المطوّرة', level: 'متقدم', track: 'Vue 3' }
      };

      window.fetch = async function(url) {
        const key = String(url);
        const matched = Object.keys(SAMPLE_API).find((k) => key.includes(k));
        const body = matched ? SAMPLE_API[matched] : { ok: true, url: key, message: 'استجابة محلية محاكاة داخل المختبر المعزول' };
        return {
          ok: true,
          status: 200,
          json: async () => JSON.parse(JSON.stringify(body)),
          text: async () => JSON.stringify(body)
        };
      };

      function fmtArg(a) {
        if (a === undefined) return 'undefined';
        if (a === null) return 'null';
        if (typeof a === 'object') {
          try { return JSON.stringify(a); } catch { return String(a); }
        }
        return String(a);
      }

      ['log', 'info', 'warn', 'error'].forEach((level) => {
        const orig = console[level] ? console[level].bind(console) : function(){};
        console[level] = function(...args) {
          const msg = args.map(fmtArg).join(' ');
          consoleBuffer.push({ level, message: msg, timestamp: new Date().toLocaleTimeString('ar-SA') });
          sendSnapshot('ready');
          orig(...args);
        };
      });

      function collectDom() {
        const root = document.getElementById('madar-stage') || document.body;
        if (!root) return { tags: [], htmlLength: 0, textContent: '', computedStyles: {} };
        const els = Array.from(root.querySelectorAll('*')).slice(0, 60);
        const tags = els.map((el) => ({
          tag: el.tagName.toLowerCase(),
          id: el.id || '',
          classes: typeof el.className === 'string' ? el.className : '',
          text: (el.textContent || '').trim().slice(0, 80),
          attrs: Array.from(el.attributes).map((a) => a.name + '="' + a.value + '"').slice(0, 5)
        }));
        const computedStyles = {};
        const targets = root.querySelectorAll('#lab-target, [data-lab-target], main, .card, #card, #app > *');
        Array.from(targets).slice(0, 6).forEach((el, idx) => {
          const cs = window.getComputedStyle(el);
          const key = el.id ? '#' + el.id : el.tagName.toLowerCase() + ':' + idx;
          computedStyles[key] = {
            display: cs.display,
            flexDirection: cs.flexDirection,
            justifyContent: cs.justifyContent,
            alignItems: cs.alignItems,
            gridTemplateColumns: cs.gridTemplateColumns,
            padding: cs.padding,
            margin: cs.margin,
            borderRadius: cs.borderRadius,
            backgroundColor: cs.backgroundColor,
            color: cs.color,
            fontSize: cs.fontSize,
            gap: cs.gap,
            transform: cs.transform
          };
        });
        return {
          tags,
          htmlLength: root.innerHTML.length,
          textContent: (root.innerText || root.textContent || '').trim(),
          computedStyles
        };
      }

      let snapTimer = null;
      function sendSnapshot(status, errMsg) {
        clearTimeout(snapTimer);
        snapTimer = setTimeout(() => {
          window.parent.postMessage({
            source: 'madar-sandbox',
            runId: RUN_ID,
            status: status || 'ready',
            console: consoleBuffer.slice(-60),
            domSummary: collectDom(),
            errorMessage: errMsg || ''
          }, '*');
        }, 25);
      }

      window.addEventListener('error', function(e) {
        const msg = e.message || 'Runtime Error';
        consoleBuffer.push({ level: 'error', message: msg, timestamp: new Date().toLocaleTimeString('ar-SA') });
        sendSnapshot('error', msg);
      });

      window.addEventListener('unhandledrejection', function(e) {
        const msg = e.reason ? (e.reason.message || String(e.reason)) : 'Unhandled Promise Rejection';
        consoleBuffer.push({ level: 'error', message: msg, timestamp: new Date().toLocaleTimeString('ar-SA') });
        sendSnapshot('error', msg);
      });

      // Notify parent after initial DOM/mount and observe DOM changes for live Vue/DOM interactions
      window.__madarNotifyReady = () => sendSnapshot('ready');
      window.__madarReportError = (msg) => {
        consoleBuffer.push({ level: 'error', message: msg, timestamp: new Date().toLocaleTimeString('ar-SA') });
        sendSnapshot('error', msg);
      };

      document.addEventListener('DOMContentLoaded', () => {
        const stage = document.getElementById('madar-stage') || document.body;
        if (stage && typeof MutationObserver !== 'undefined') {
          const obs = new MutationObserver(() => sendSnapshot('ready'));
          obs.observe(stage, { childList: true, subtree: true, characterData: true, attributes: true });
        }
        setTimeout(() => sendSnapshot('ready'), 40);
      });
    })();
  `

  const baseStyles = `
    * { box-sizing: border-box; }
    html, body {
      margin: 0;
      padding: 16px;
      font-family: system-ui, -apple-system, 'Segoe UI', Tahoma, sans-serif;
      background: #0d111a;
      color: #f2f4f8;
      min-height: 100%;
      line-height: 1.6;
    }
    button, input, select, textarea { font-family: inherit; }
  `

  if (language === 'html') {
    const looksFullDoc = /<!doctype|<html/i.test(code)
    if (looksFullDoc) {
      // Inject bridge safely inside <head> or start
      if (/<head[^>]*>/i.test(code)) {
        return code.replace(/<head[^>]*>/i, (m) => `${m}<script>${bridgeScript}</script>`)
      }
      return `<script>${bridgeScript}</script>${code}`
    }
    return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <style>${baseStyles}\n${extraCss}</style>
  <script>${bridgeScript}</script>
</head>
<body>
  <div id="madar-stage">${code}</div>
</body>
</html>`
  }

  if (language === 'css') {
    const stageHtml =
      extraHtml ||
      `<main id="lab-target">
        <div class="lab-item">العنصر الأول</div>
        <div class="lab-item">العنصر الثاني</div>
        <div class="lab-item">العنصر الثالث</div>
      </main>`
    return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <style>
    ${baseStyles}
    .lab-item {
      padding: 14px 18px;
      border-radius: 12px;
      background: rgba(86, 139, 255, 0.16);
      border: 1px solid rgba(98, 217, 232, 0.35);
      color: #f2f4f8;
      font-weight: 600;
      transition: all 320ms cubic-bezier(0.22, 1, 0.36, 1);
    }
    #lab-target {
      transition: all 320ms cubic-bezier(0.22, 1, 0.36, 1);
    }
    ${code}
  </style>
  <script>${bridgeScript}</script>
</head>
<body>
  <div id="madar-stage">${stageHtml}</div>
</body>
</html>`
  }

  if (language === 'javascript') {
    return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <style>${baseStyles}\n${extraCss}</style>
  <script>${bridgeScript}</script>
</head>
<body>
  <div id="madar-stage">${extraHtml || '<div id="output" style="font-size:0.95rem;color:#a0a9ba;">مخرجات JavaScript تظهر في Console أو داخل العناصر المضافة هنا.</div>'}</div>
  <script>
    try {
      ${code}
    } catch (err) {
      window.__madarReportError(err && err.message ? err.message : String(err));
    }
  <\/script>
</body>
</html>`
  }

  // Vue 3 SFC Mode
  const vueRuntime = await getVueRuntimeSource()
  const compiled = await compileVueSfc(code)
  if (!compiled.ok) {
    const translated = translateRuntimeError(compiled.error || 'SFC Compile Error')
    return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <style>${baseStyles}</style>
  <script>${bridgeScript}</script>
</head>
<body>
  <div style="padding:16px;border-radius:12px;background:rgba(255,100,124,0.12);border:1px solid rgba(255,100,124,0.35);color:#ff94a5;">
    <strong>خطأ في تجميع مكون Vue SFC:</strong>
    <pre style="direction:ltr;text-align:left;white-space:pre-wrap;margin-top:8px;">${escapeHtml(compiled.error || '')}</pre>
  </div>
  <script>
    window.__madarReportError(${JSON.stringify(translated.original)});
  <\/script>
</body>
</html>`
  }

  return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <style>${baseStyles}\n${compiled.styleCode || ''}</style>
  <script>${bridgeScript}</script>
  <script>${vueRuntime}<\/script>
</head>
<body>
  <div id="madar-stage"><div id="app"></div></div>
  <script>
    try {
      ${compiled.scriptCode || 'const __sfc__ = {};'}
      ${compiled.templateCode ? `const __renderFn = (function() { const _Vue = Vue; ${compiled.templateCode}; return render; })(); __sfc__.render = __renderFn;` : ''}
      const app = Vue.createApp(__sfc__);
      app.config.errorHandler = (err) => {
        window.__madarReportError(err && err.message ? err.message : String(err));
      };
      app.mount('#app');
      window.__madarNotifyReady();
    } catch (err) {
      window.__madarReportError(err && err.message ? err.message : String(err));
    }
  <\/script>
</body>
</html>`
}

function escapeHtml(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

/**
 * Executes pure JavaScript in an isolated Blob Web Worker with a hard timeout kill switch.
 * Prevents infinite CPU loops from freezing the platform UI.
 */
export function runJsInWorker(
  code: string,
  timeoutMs = 2200
): { promise: Promise<{ ok: boolean; logs: SandboxConsoleEntry[]; error?: string }>; abort: () => void } {
  if (typeof Worker === 'undefined' || typeof Blob === 'undefined' || typeof URL.createObjectURL !== 'function') {
    return {
      abort: () => undefined,
      promise: Promise.resolve({
        ok: false,
        logs: [],
        error: 'Web Worker غير مدعوم في هذه البيئة.'
      })
    }
  }

  const workerBody = `
    const logs = [];
    function fmt(v) {
      if (v === undefined) return 'undefined';
      if (v === null) return 'null';
      if (typeof v === 'object') { try { return JSON.stringify(v); } catch { return String(v); } }
      return String(v);
    }
    const console = {
      log: (...a) => logs.push({ level: 'log', message: a.map(fmt).join(' '), timestamp: new Date().toLocaleTimeString('ar-SA') }),
      info: (...a) => logs.push({ level: 'info', message: a.map(fmt).join(' '), timestamp: new Date().toLocaleTimeString('ar-SA') }),
      warn: (...a) => logs.push({ level: 'warn', message: a.map(fmt).join(' '), timestamp: new Date().toLocaleTimeString('ar-SA') }),
      error: (...a) => logs.push({ level: 'error', message: a.map(fmt).join(' '), timestamp: new Date().toLocaleTimeString('ar-SA') })
    };
    self.onmessage = function(e) {
      try {
        const fn = new Function('console', e.data.code);
        fn(console);
        self.postMessage({ ok: true, logs });
      } catch (err) {
        self.postMessage({ ok: false, logs, error: err && err.message ? err.message : String(err) });
      }
    };
  `
  const blob = new Blob([workerBody], { type: 'application/javascript' })
  const url = URL.createObjectURL(blob)
  const worker = new Worker(url)

  let settled = false
  let timer: ReturnType<typeof setTimeout> | null = null
  let resolveOuter!: (res: { ok: boolean; logs: SandboxConsoleEntry[]; error?: string }) => void

  const cleanup = () => {
    if (timer) clearTimeout(timer)
    worker.terminate()
    URL.revokeObjectURL(url)
  }

  const promise = new Promise<{ ok: boolean; logs: SandboxConsoleEntry[]; error?: string }>((resolve) => {
    resolveOuter = resolve
    timer = setTimeout(() => {
      if (settled) return
      settled = true
      cleanup()
      resolve({
        ok: false,
        logs: [],
        error: `تجاوز التنفيذ مهلة الأمان (${timeoutMs}ms) — قد توجد حلقة لا نهائية.`
      })
    }, timeoutMs)

    worker.onmessage = (e) => {
      if (settled) return
      settled = true
      cleanup()
      resolve(e.data)
    }

    worker.onerror = (err) => {
      if (settled) return
      settled = true
      cleanup()
      resolve({
        ok: false,
        logs: [],
        error: err.message || 'Worker execution error'
      })
    }

    worker.postMessage({ code })
  })

  return {
    promise,
    abort: () => {
      if (settled) return
      settled = true
      cleanup()
      resolveOuter({
        ok: false,
        logs: [],
        error: 'تم إيقاف التنفيذ يدوياً من قبل المستخدم.'
      })
    }
  }
}

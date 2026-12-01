import { describe, expect, it } from 'vitest'
import { getTermById } from '@/data/dictionary'
import { detectCodeLanguage, explainDocumentLines } from '@/engine/codeExplainer'

describe('Context-Aware Line-by-Line Code Explainer', () => {
  it('auto-detects HTML, CSS, JavaScript, and Vue 3 cleanly', () => {
    expect(detectCodeLanguage(`.card { padding: 20px; border-radius: 12px; }`)).toBe('css')
    expect(detectCodeLanguage(`<section class="box"><h2>مرحباً</h2></section>`)).toBe('html')
    expect(detectCodeLanguage(`const items = [1, 2];\nconsole.log(items.filter(n => n > 1));`)).toBe('javascript')
    expect(detectCodeLanguage(`<template>\n  <button @click="inc">{{ count }}</button>\n</template>`)).toBe('vue')
  })

  it('tracks CSS selector scope, padding/margin shorthand, and closing braces', () => {
    const cssCode = `.hero-card {
  padding: 16px 24px;
  margin: 0 auto;
  display: flex;
  box-sizing: border-box;
}`
    const result = explainDocumentLines(cssCode, 'css')
    expect(result.detectedLanguage).toBe('css')
    expect(result.lines.length).toBe(6)

    // Line 1: selector opening
    expect(result.lines[0].scopeContext).toBe('.hero-card')
    expect(result.lines[0].primaryTermId).toBe('css-selectors')

    // Line 2: 2-value padding shorthand inside .hero-card
    expect(result.lines[1].scopeContext).toBe('.hero-card')
    expect(result.lines[1].summary).toContain('.hero-card')
    expect(result.lines[1].summary).toContain('16px للأعلى والأسفل')
    expect(result.lines[1].summary).toContain('24px لليمين واليسار')
    expect(result.lines[1].primaryTermId).toBe('css-margin-padding')

    // Line 3: margin: 0 auto centering explanation
    expect(result.lines[2].summary).toContain('لتوسيط العنصر أفقياً')

    // Line 4: display: flex maps directly to css-flexbox
    expect(result.lines[3].primaryTermId).toBe('css-flexbox')

    // Line 6: closing brace mentions .hero-card from line 1
    expect(result.lines[5].summary).toContain('.hero-card')
    expect(result.lines[5].summary).toContain('السطر 1')
  })

  it('switches line language cleanly across HTML, embedded <style>, and embedded <script>', () => {
    const mixedDoc = `<!DOCTYPE html>
<html>
<head>
  <style>
    .btn {
      padding: 12px;
    }
  </style>
</head>
<body>
  <button id="go" class="btn">ابدأ</button>
  <script>
    const go = document.querySelector('#go');
    go.addEventListener('click', () => {
      console.log('clicked');
    });
  </script>
</body>
</html>`
    const result = explainDocumentLines(mixedDoc, 'auto')
    expect(result.detectedLanguage).toBe('html')
    expect(result.stats.htmlLines).toBeGreaterThan(5)
    expect(result.stats.cssLines).toBeGreaterThanOrEqual(3)
    expect(result.stats.jsLines).toBeGreaterThanOrEqual(4)

    const cssPaddingLine = result.lines.find((l) => l.code.includes('padding: 12px;'))
    expect(cssPaddingLine?.detectedLang).toBe('css')
    expect(cssPaddingLine?.scopeContext).toBe('.btn')
    expect(cssPaddingLine?.summary).toContain('الحشوة الداخلية')

    const jsQueryLine = result.lines.find((l) => l.code.includes('querySelector'))
    expect(jsQueryLine?.detectedLang).toBe('javascript')
    expect(jsQueryLine?.primaryTermId).toBe('js-queryselector')

    const jsEventLine = result.lines.find((l) => l.code.includes('addEventListener'))
    expect(jsEventLine?.detectedLang).toBe('javascript')
    expect(jsEventLine?.primaryTermId).toBe('js-event-listener')
  })

  it('reports friendly Arabic syntax warnings on malformed JS without crashing and verifies all emitted termIds exist', () => {
    const brokenJs = `const price = (10 + 5;`
    const brokenRes = explainDocumentLines(brokenJs, 'javascript')
    expect(brokenRes.lines.length).toBe(1)
    expect(brokenRes.syntaxWarning).toBeTruthy()
    expect(brokenRes.syntaxWarning).toContain('تنبيه صياغة JS')

    const samples: Array<{ lang: 'html' | 'css' | 'javascript' | 'vue'; code: string }> = [
      {
        lang: 'css',
        code: `:root { --main: #38bdf8; }\n@media (max-width: 768px) {\n.card { color: var(--main); padding: 10px 20px 30px 40px; border-radius: 12px; transform: scale(1.1); transition: all 0.2s; animation: fade 1s; position: sticky; top: 0; z-index: 10; display: grid; grid-template-columns: 1fr 1fr; }\n}`
      },
      {
        lang: 'vue',
        code: `<template>\n  <form @submit.prevent="save">\n    <input v-model="name" placeholder="الاسم" />\n    <li v-for="x in items" :key="x">{{ x }}</li>\n  </form>\n</template>\n<script setup>\nimport { ref, computed } from 'vue'\nconst count = ref(0)\nconst doubled = computed(() => count.value * 2)\n</script>`
      }
    ]

    for (const sample of samples) {
      const res = explainDocumentLines(sample.code, sample.lang)
      for (const line of res.lines) {
        if (line.primaryTermId) {
          expect(getTermById(line.primaryTermId), `Unknown primaryTermId ${line.primaryTermId} on line: ${line.code}`).toBeDefined()
        }
        for (const tok of line.tokens) {
          if (tok.termId) {
            expect(getTermById(tok.termId), `Unknown token termId ${tok.termId} on line: ${line.code}`).toBeDefined()
          }
        }
      }
    }
  })
})

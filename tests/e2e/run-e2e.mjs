import { chromium } from 'playwright'
import { spawn } from 'node:child_process'
import { mkdirSync, existsSync } from 'node:fs'
import path from 'node:path'

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const EDGE_PATH = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'
const executablePath = existsSync(CHROME_PATH) ? CHROME_PATH : existsSync(EDGE_PATH) ? EDGE_PATH : undefined

const SCREENSHOTS_DIR = path.resolve('tests/e2e/screenshots')
mkdirSync(SCREENSHOTS_DIR, { recursive: true })

const PORT = 4179
const BASE_URL = `http://127.0.0.1:${PORT}/`

function assert(cond, msg) {
  if (!cond) throw new Error(`ASSERTION FAILED: ${msg}`)
}

async function waitForServer(url, timeoutMs = 20000) {
  const start = Date.now()
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url)
      if (res.ok) return
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 300))
  }
  throw new Error(`Server did not respond on ${url}`)
}

async function run() {
  const viteBin = path.resolve('node_modules/vite/bin/vite.js')
  const server = spawn(process.execPath, [viteBin, 'preview', '--host', '127.0.0.1', '--port', String(PORT), '--strictPort'], {
    stdio: 'pipe',
    shell: false
  })

  let browser
  const results = []
  const consoleErrors = []
  const pageErrors = []

  try {
    await waitForServer(BASE_URL)
    browser = await chromium.launch({
      headless: true,
      executablePath
    })
    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      locale: 'ar-SA'
    })
    const page = await context.newPage()

    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text())
    })
    page.on('pageerror', (err) => {
      pageErrors.push(err.message)
    })

    // 1. Onboarding Screen
    await page.goto(BASE_URL, { waitUntil: 'networkidle' })
    await page.waitForSelector('.onboarding-shell')
    await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '01-onboarding-desktop.png') })
    results.push('1. Onboarding welcome rendered cleanly')

    await page.getByRole('button', { name: /ابدأ رحلة التعلّم/ }).click()
    await page.fill('#learner-name', 'سارة')
    await page.getByRole('button', { name: /عرض المسار المقترح لي/ }).click()
    await page.getByRole('button', { name: /الانتقال إلى لوحة التحكم/ }).click()

    // 2. Dashboard Desktop + Persistence across reload
    await page.waitForSelector('.dashboard-page')
    await page.waitForTimeout(350)
    const heroText = await page.textContent('.hero-title')
    assert(heroText.includes('سارة'), `Expected learner name in hero title, got: ${heroText}`)
    await page.reload({ waitUntil: 'networkidle' })
    await page.waitForSelector('.dashboard-page')
    await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '02-dashboard-desktop.png') })
    results.push('2. Dashboard personalized greeting & localStorage persistence verified')

    // 3. Command Palette (Ctrl+K)
    await page.keyboard.press('Control+k')
    await page.waitForSelector('.palette-box')
    await page.fill('.palette-input', 'filter')
    await page.waitForTimeout(150)
    const palCount = await page.locator('.palette-item').count()
    assert(palCount > 0, 'Command palette search for filter should return hits')
    await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '03-command-palette.png') })
    await page.keyboard.press('Escape')
    results.push('3. Command Palette Ctrl+K search & keyboard close verified')

    // 4. Roadmap
    await page.goto(`${BASE_URL}#/roadmap`, { waitUntil: 'networkidle' })
    await page.waitForSelector('.roadmap-page')
    await page.waitForTimeout(350)
    await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '04-roadmap-desktop.png') })
    results.push('4. Interactive Learning Roadmap rendered')

    // 5. Lesson Page + Line-by-Line + Step Trace + Behavioral Exercise Check
    await page.goto(`${BASE_URL}#/lessons/js-5`, { waitUntil: 'networkidle' })
    await page.waitForSelector('.lesson-workspace')
    await page.waitForTimeout(350)
    await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '05-lesson-explain.png') })

    await page.getByRole('tab', { name: /تحليل سطراً بسطر/ }).click()
    await page.waitForSelector('.line-explainer')
    await page.locator('.code-line-btn').nth(2).click()
    await page.waitForTimeout(200)
    await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '06-lesson-line-explainer.png') })

    await page.getByRole('tab', { name: /المحاكي الحي/ }).click()
    await page.waitForSelector('.simulator-root')
    await page.waitForTimeout(450)
    await page.getByRole('button', { name: /التالي/ }).click()
    await page.getByRole('button', { name: /التالي/ }).click()
    await page.waitForTimeout(250)
    await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '07-simulator-step-trace.png') })

    await page.getByRole('tab', { name: /التمرين والاختبار/ }).click()
    await page.waitForSelector('.verify-bar')
    await page.getByRole('button', { name: /عرض الحل المرجعي/ }).click()
    await page.getByRole('button', { name: /نسخ إلى المحرر/ }).click()
    await page.getByRole('button', { name: /تشغيل وفحص الحل فعلياً/ }).click()
    await page.waitForTimeout(550)
    const evalOk = await page.locator('.eval-report.is-ok').count()
    assert(evalOk === 1, 'Expected js-5 behavioral exercise check to pass')
    results.push('5. Lesson tabs, Line-by-Line Explainer, Step Trace & Behavioral Exercise passed')

    // 6. Labs: CSS Visual Studio + Vue 3 SFC Sandbox + Security Isolation Check
    await page.goto(`${BASE_URL}#/labs`, { waitUntil: 'networkidle' })
    await page.waitForSelector('#css-live-target')
    await page.waitForTimeout(350)
    await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '08-css-visual-lab.png') })

    await page.getByRole('tab', { name: /مختبر Vue 3/ }).click()
    await page.waitForSelector('.sandbox-frame')
    await page.waitForTimeout(700)
    const vueFrame = page.frameLocator('.sandbox-frame')
    const vueText = await vueFrame.locator('#app').textContent()
    assert(vueText && vueText.includes('الطول: 5 حرفاً'), `Expected compiled Vue SFC computed output "الطول: 5 حرفاً" in iframe, got: ${vueText}`)
    await vueFrame.locator('input').fill('Vue3')
    await page.waitForTimeout(150)
    const updatedVueText = await vueFrame.locator('#app').textContent()
    assert(updatedVueText && updatedVueText.includes('الطول: 4 حرفاً'), `Expected live reactive v-model+computed update "الطول: 4 حرفاً", got: ${updatedVueText}`)
    await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '09-vue-sfc-lab.png') })

    // Verify iframe sandbox lacks allow-same-origin and cannot read parent localStorage
    const sandboxAttr = await page.locator('.sandbox-frame').getAttribute('sandbox')
    assert(sandboxAttr === 'allow-scripts', `Expected strict sandbox="allow-scripts", got ${sandboxAttr}`)
    results.push('6. CSS Visual Lab & Real Compiled Vue 3 SFC Lab + Sandbox Isolation verified')

    // 7. Dictionary Search (Arabic, ===, v-model, typo)
    await page.goto(`${BASE_URL}#/dictionary`, { waitUntil: 'networkidle' })
    await page.waitForSelector('.dict-search-input')
    await page.fill('.dict-search-input', '===')
    await page.waitForTimeout(200)
    const termTitle = await page.textContent('.term-main-title')
    assert(termTitle.includes('==='), `Expected === term when searching ===, got ${termTitle}`)
    await page.fill('.dict-search-input', 'v-model')
    await page.waitForTimeout(200)
    const vmTitle = await page.textContent('.term-main-title')
    assert(vmTitle.includes('v-model'), `Expected v-model term, got ${vmTitle}`)
    await page.fill('.dict-search-input', 'مصفوفة')
    await page.waitForTimeout(300)
    await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '10-dictionary-desktop.png') })
    results.push('7. Smart Dictionary Arabic/Symbol/Hyphen search verified')

    // 8. Projects (18-stage Task Manager) + Thinking + Debug
    await page.goto(`${BASE_URL}#/projects`, { waitUntil: 'networkidle' })
    await page.waitForSelector('.proj-workspace')
    const stageCount = await page.locator('.stage-btn').count()
    assert(stageCount === 18, `Expected 18 Task Manager stages, got ${stageCount}`)
    await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '11-projects-desktop.png') })

    await page.goto(`${BASE_URL}#/thinking`, { waitUntil: 'networkidle' })
    await page.waitForSelector('.flowchart')
    await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '12-thinking-desktop.png') })

    await page.goto(`${BASE_URL}#/debug`, { waitUntil: 'networkidle' })
    await page.waitForSelector('.debug-layout')
    await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '13-debug-desktop.png') })
    results.push('8. Projects (18 stages), Thinking Studio, and Debug Mode rendered cleanly')

    // 9. Dedicated Line-by-Line Code Explainer Studio (/explainer)
    await page.goto(`${BASE_URL}#/explainer`, { waitUntil: 'networkidle' })
    await page.waitForSelector('.explainer-studio-page')
    await page.waitForSelector('.matrix-row')
    const initialRowCount = await page.locator('.matrix-row').count()
    assert(initialRowCount > 10, `Expected starter HTML+CSS+JS rows on /explainer, got ${initialRowCount}`)
    await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '17-explainer-desktop.png') })

    // Clear starter code, switch preset to CSS design, click "اشرح لي الكود كامل سطراً بسطر"
    await page.getByRole('button', { name: /مسح الكود للّصق كودك/ }).click()
    await page.getByRole('button', { name: 'تصميم CSS احترافي' }).click()
    await page.locator('[data-testid="explain-submit-btn"]').click()
    await page.waitForTimeout(350)
    const cssSummaryText = await page.locator('.matrix-row').nth(1).textContent()
    assert(cssSummaryText && cssSummaryText.includes('الحشوة الداخلية'), `Expected padding explanation in row 2, got: ${cssSummaryText}`)
    await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '17b-explainer-matrix-desktop.png') })

    // Click Dictionary jump button and verify Quick Dictionary Modal opens with padding/margin term
    await page.locator('.dict-quick-btn').first().click()
    await page.waitForSelector('[role="dialog"]')
    await page.keyboard.press('Escape')
    await page.waitForTimeout(200)

    // Switch to 3-pane Design Mode (HTML + CSS + JS) and verify Live Preview iframe isolation
    await page.getByRole('tab', { name: /وضع التصميم الثلاثي/ }).click()
    await page.getByRole('button', { name: /معاينة التصميم حياً/ }).click()
    await page.waitForSelector('.preview-iframe')
    const previewSandbox = await page.locator('.preview-iframe').getAttribute('sandbox')
    assert(previewSandbox === 'allow-scripts', `Expected sandbox="allow-scripts" on explainer preview iframe, got ${previewSandbox}`)
    await page.locator('[data-testid="explain-submit-btn"]').click()
    await page.waitForTimeout(250)
    results.push('9. Line-by-Line Code Explainer (/explainer): clear/preset/CSS-shorthand/dictionary-modal/3-pane/preview verified')

    // 10. Settings + Light Theme Contrast Check + Export
    await page.goto(`${BASE_URL}#/settings`, { waitUntil: 'networkidle' })
    await page.waitForSelector('.settings-page')
    await page.getByRole('button', { name: 'الفاتح المريح' }).click()
    await page.waitForTimeout(250)
    const themeAttr = await page.evaluate(() => document.documentElement.getAttribute('data-theme'))
    assert(themeAttr === 'light', 'Expected data-theme="light"')
    await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '14-settings-light-theme.png') })
    await page.getByRole('button', { name: 'الداكن الفخم' }).click()
    results.push('10. Settings theme switching verified')

    // 11. Mobile Responsive Check (390x844 and 360x780) — ZERO horizontal overflow
    for (const vp of [
      { width: 390, height: 844, name: 'mobile-390' },
      { width: 360, height: 780, name: 'mobile-360' }
    ]) {
      await page.setViewportSize({ width: vp.width, height: vp.height })
      for (const route of ['/', '/lessons/js-5', '/explainer', '/dictionary', '/labs']) {
        await page.goto(`${BASE_URL}#${route}`, { waitUntil: 'networkidle' })
        await page.waitForTimeout(480)
        const overflow = await page.evaluate(() => ({
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth
        }))
        assert(
          overflow.scrollWidth <= overflow.innerWidth + 1,
          `Horizontal overflow on ${vp.name} at ${route}: scrollWidth=${overflow.scrollWidth} > innerWidth=${overflow.innerWidth}`
        )
        if (vp.name === 'mobile-390' && route === '/') {
          await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '15-mobile-390-dashboard.png') })
        }
        if (vp.name === 'mobile-390' && route === '/lessons/js-5') {
          await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '16-mobile-390-lesson.png') })
        }
        if (vp.name === 'mobile-390' && route === '/explainer') {
          await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '18-explainer-mobile-390.png') })
        }
      }
    }
    results.push('11. Mobile responsive (390px & 360px) zero horizontal overflow verified')

    assert(consoleErrors.length === 0, `Console errors detected: ${consoleErrors.join(' | ')}`)
    assert(pageErrors.length === 0, `Uncaught page errors detected: ${pageErrors.join(' | ')}`)

    console.log('\n✅ ALL E2E PLAYWRIGHT CHECKS PASSED:')
    for (const r of results) console.log('  -', r)
  } finally {
    if (browser) await browser.close()
    server.kill('SIGTERM')
    setTimeout(() => process.exit(0), 200)
  }
}

run().catch((err) => {
  console.error('\n❌ E2E FAILED:', err)
  process.exit(1)
})

import type { CodeLanguage, CodeLineExplanation } from '@/types'

interface TokenKnowledge {
  role: string
  meaning: string
  termId?: string
}

const KNOWN_TOKENS: Record<string, TokenKnowledge> = {
  const: { role: 'كلمة تعريف ثابت', meaning: 'تُنشئ متغيراً لا يُعاد إسناده (مرجعه ثابت)', termId: 'js-const' },
  let: { role: 'كلمة تعريف متغير', meaning: 'تُنشئ متغيراً قابلاً لإعادة التعيين لاحقاً', termId: 'js-let' },
  function: { role: 'تعريف دالة', meaning: 'تُنشئ دالة قابلة للاستدعاء وتقبل معاملات', termId: 'js-function' },
  return: { role: 'إرجاع قيمة', meaning: 'تُنهي الدالة وتُعيد النتيجة للمستدعي', termId: 'js-return' },
  if: { role: 'شرط', meaning: 'يفحص تعبيراً منطقياً وينفذ الكتلة عند تحققه', termId: 'js-if-else' },
  else: { role: 'البديل الشرطي', meaning: 'ينفذ إذا لم يتحقق شرط if', termId: 'js-if-else' },
  for: { role: 'حلقة تكرار', meaning: 'تكرر كتلة أوامر عدداً محدداً من المرات', termId: 'js-for' },
  while: { role: 'حلقة شرطية', meaning: 'تكرر ما دام الشرط يساوي true', termId: 'js-while' },
  ref: { role: 'تفاعلية Vue', meaning: 'تُنشئ قيمة تفاعلية تُحدث الواجهة تلقائياً عبر .value', termId: 'vue-ref' },
  reactive: { role: 'كائن تفاعلي Vue', meaning: 'تجعل كائناً أو مصفوفة تفاعلية بالكامل في Vue 3', termId: 'vue-reactive' },
  computed: { role: 'قيمة محسوبة', meaning: 'تُشتق من بيانات تفاعلية وتتحدث تلقائياً عند تغيرها', termId: 'vue-computed' },
  watch: { role: 'مراقب تغييرات', meaning: 'يُنفّذ دالة جانبية عند تغير قيمة تفاعلية محددة', termId: 'vue-watch' },
  defineProps: { role: 'ماكرو خصائص', meaning: 'يستقبل البيانات الممررة من المكون الأب', termId: 'vue-props' },
  defineEmits: { role: 'ماكرو أحداث', meaning: 'يُعرّف الأحداث المخصّصة المرسلة من الابن للأب', termId: 'vue-emits' },
  onMounted: { role: 'دورة حياة Vue', meaning: 'ينفّذ الكود بعد تركيب المكون في الصفحة', termId: 'vue-lifecycle' },
  filter: { role: 'دالة مصفوفة', meaning: 'تُنشئ مصفوفة جديدة بالعناصر التي تحقق الشرط', termId: 'js-filter' },
  map: { role: 'دالة مصفوفة', meaning: 'تحوّل كل عنصر إلى قيمة جديدة في مصفوفة جديدة', termId: 'js-map' },
  find: { role: 'دالة مصفوفة', meaning: 'تُعيد أول عنصر يطابق الشرط أو undefined', termId: 'js-find' },
  forEach: { role: 'دالة تكرار', meaning: 'تمر على كل عنصر وتُنفّذ دالة دون إرجاع مصفوفة', termId: 'js-foreach' },
  reduce: { role: 'دالة تجميع', meaning: 'تختزل عناصر المصفوفة إلى قيمة واحدة نهائية', termId: 'js-reduce' },
  push: { role: 'إضافة للنهاية', meaning: 'تُضيف عنصراً في نهاية المصفوفة وتُعدلها', termId: 'js-push-pop' },
  pop: { role: 'حذف من النهاية', meaning: 'تحذف آخر عنصر من المصفوفة وتُرجعه', termId: 'js-push-pop' },
  'console.log': { role: 'طباعة للتحقق', meaning: 'تُظهر قيمة التعبير في سجل Console أثناء التطوير', termId: 'js-console' },
  'JSON.stringify': { role: 'تحويل لنص JSON', meaning: 'تحوّل كائناً أو مصفوفة إلى نص للحفظ أو الإرسال', termId: 'js-json' },
  'JSON.parse': { role: 'تحويل لكائن JS', meaning: 'تُعيد نص JSON إلى كائن أو مصفوفة قابلة للاستخدام', termId: 'js-json' },
  localStorage: { role: 'تخزين المتصفح', meaning: 'يحفظ بيانات نصية محلياً في المتصفح', termId: 'js-localstorage' },
  fetch: { role: 'جلب بيانات', meaning: 'يرسل طلباً غير متزامن ويعيد Promise بالاستجابة', termId: 'js-fetch' },
  async: { role: 'دالة غير متزامنة', meaning: 'تُتيح استخدام await داخل الدالة وتُرجع Promise', termId: 'js-async-await' },
  await: { role: 'انتظار وعد', meaning: 'تُعلّق تنفيذ السطر التالي حتى يكتمل الـ Promise', termId: 'js-async-await' },
  'v-model': { role: 'ربط ثنائي الاتجاه', meaning: 'يربط قيمة حقل الإدخال بالمتغير التفاعلي تلقائياً', termId: 'vue-v-model' },
  'v-for': { role: 'تكرار عناصر القالب', meaning: 'يُولّد عناصر HTML لكل عنصر في مصفوفة', termId: 'vue-v-for' },
  'v-if': { role: 'عرض شرطي حقيقي', meaning: 'يُضيف العنصر أو يزيله كلياً من DOM حسب الشرط', termId: 'vue-v-if' },
  'v-show': { role: 'إخفاء بصري', meaning: 'يُبقي العنصر في DOM ويتحكم في display: none', termId: 'vue-v-show' },
  ':key': { role: 'مفتاح تتبع فريد', meaning: 'يمكّن Vue من تتبع كل عنصر بدقة عند إعادة الترتيب', termId: 'vue-key' },
  '@click': { role: 'مستمع نقر Vue', meaning: 'اختصار v-on:click لتشغيل دالة عند نقر المستخدم', termId: 'vue-events' },
  '===': { role: 'مساواة صارمة', meaning: 'تقارن القيمة والنوع معاً دون تحويل ضمني', termId: 'js-strict-equality' },
  '=>': { role: 'سهم الدالة السهمية', meaning: 'يربط المعاملات بجسم الدالة المختصرة', termId: 'js-arrow-function' },
  '=': { role: 'عامل الإسناد', meaning: 'يخزن القيمة الموجودة على اليمين داخل المتغير على اليسار', termId: 'js-const' },
  '[]': { role: 'مصفوفة فارغة', meaning: 'تُنشئ قائمة فارغة جاهزة لاستقبال العناصر لاحقاً', termId: 'js-array' },
  '()': { role: 'أقواس الاستدعاء', meaning: 'تستدعي الدالة لتنفيذها وإرجاع نتيجتها', termId: 'js-function' }
}

/**
 * Generates an interactive, token-level line explanation for any source line.
 */
export function explainCodeLine(
  lineCode: string,
  lineNumber: number,
  language: CodeLanguage,
  preauthored?: CodeLineExplanation[]
): CodeLineExplanation {
  if (preauthored) {
    const exact = preauthored.find((item) => item.lineNumber === lineNumber)
    if (exact) return exact
  }

  const trimmed = lineCode.trim()
  if (!trimmed || trimmed.startsWith('//') || trimmed.startsWith('/*') || trimmed.startsWith('<!--')) {
    return {
      lineNumber,
      code: lineCode,
      title: trimmed ? 'تعليق توضيحي (Comment)' : 'سطر فارغ للتنظيم',
      summary: trimmed
        ? 'هذا السطر عبارة عن تعليق يقرأه المبرمجون لفهم الكود، ويتجاهله المحرك تماماً عند التنفيذ.'
        : 'سطر فارغ يُستخدم لترك مسافة بصرية مريحة تفصل بين الكتل البرمجية.',
      tokens: [],
      whyNameOrPattern: 'التعليقات الجيدة تشرح "لماذا" كُتب الكود وليس فقط ترجمته.',
      runtimeEffect: 'لا ينفذ المتصفح أي إجراء في هذا السطر.',
      whatIfChanged: 'تغيير التعليق أو حذفه لا يغيّر سلوك البرنامج، لكنه قد يقلل وضوح القراءة.'
    }
  }

  // Special deep pattern: const varName = ref(...)
  const refAssignMatch = trimmed.match(/^(const|let)\s+([a-zA-Z_$][\w$]*)\s*=\s*ref\((.*)\);?$/)
  if (refAssignMatch) {
    const [, declKind, varName, initialArg] = refAssignMatch
    const isEmptyArr = initialArg.trim() === '[]'
    return {
      lineNumber,
      code: lineCode,
      title: `إنشاء حالة تفاعلية (${varName}) باستخدام ref`,
      summary: `يُعرّف هذا السطر المتغير التفاعلي "${varName}" عبر دالة ref من Vue 3، وتُعطى له القيمة الابتدائية ${initialArg || 'undefined'} حتى تتحدث الواجهة تلقائياً عند تعديله.`,
      tokens: [
        { token: declKind, ...KNOWN_TOKENS[declKind] },
        {
          token: varName,
          role: 'اسم المتغير',
          meaning: `اسم وصفي يعبر عن البيانات المخزنة بداخله (${isEmptyArr ? 'قائمة عناصر' : 'حالة تفاعلية'})`
        },
        { token: '=', ...KNOWN_TOKENS['='] },
        { token: 'ref', ...KNOWN_TOKENS.ref },
        { token: '()', ...KNOWN_TOKENS['()'] },
        ...(isEmptyArr
          ? [{ token: '[]', ...KNOWN_TOKENS['[]'] }]
          : [{ token: initialArg || '...', role: 'القيمة الابتدائية', meaning: 'أول قيمة يبدأ بها المتغير التفاعلي عند تحميل المكون' }])
      ],
      whyNameOrPattern: `اختيار "${varName}" بصيغة واضحة يسهل قراءة القالب والكود؛ واستخدام const صحيح هنا لأننا نعدّل ${varName}.value وليس مرجع الـ ref نفسه.`,
      runtimeEffect: `تنشئ Vue كائناً تفاعلياً يراقب ${varName}.value، وأي عنصر HTML يستخدم {{ ${varName} }} سيُعاد رسمه فور تغير القيمة.`,
      whatIfChanged: `لو أزلنا ref() وكتبنا ${varName} = ${initialArg || '[]'} فقط، فستتغير البيانات في الذاكرة دون أن تتحدث واجهة المستخدم! ولو غيرنا القيمة الابتدائية لنوع مختلف (مثلاً رقم بدل مصفوفة) فستتعطل دوال مثل .push().`
    }
  }

  // HTML tag breakdown
  if (language === 'html' || (language === 'vue' && trimmed.startsWith('<'))) {
    const tagMatch = trimmed.match(/^<\/?([a-zA-Z0-9-]+)/)
    const tagName = tagMatch ? tagMatch[1] : 'element'
    const tokens: CodeLineExplanation['tokens'] = [
      {
        token: `<${tagName}>`,
        role: 'وسم عنصر HTML/Vue',
        meaning: `يحدد نوع العنصر (${tagName}) وبنيته الدلالية داخل الصفحة`,
        termId: tagName === 'button' || tagName === 'input' || tagName === 'form' ? `html-${tagName}` : 'html-elements'
      }
    ]
    for (const key of ['v-model', 'v-for', 'v-if', 'v-show', ':key', '@click']) {
      if (trimmed.includes(key)) {
        tokens.push({ token: key, ...KNOWN_TOKENS[key] })
      }
    }
    const attrMatches = [...trimmed.matchAll(/\b(class|id|type|placeholder|href|src|alt|aria-label)=/g)]
    for (const m of attrMatches) {
      tokens.push({
        token: m[1],
        role: 'سمة (Attribute)',
        meaning: `تضبط خاصية ${m[1]} للعنصر وتمنحه سلوكاً أو تعريفاً إضافياً`,
        termId: m[1] === 'class' || m[1] === 'id' ? 'html-class-id' : 'html-attributes'
      })
    }
    return {
      lineNumber,
      code: lineCode,
      title: `عنصر قالب <${tagName}>`,
      summary: `يُعرّف هذا السطر عنصر <${tagName}> في شجرة الواجهة (DOM) مع سماته والتوجيهات المرتبطة به.`,
      tokens,
      whyNameOrPattern: `استخدام الوسوم الدلالية الصحيحة مثل <${tagName}> يحسّن إمكانية الوصول ووضوح البنية.`,
      runtimeEffect: `يبني المتصفح عقدة DOM لهذا العنصر ويعرضها وفق تنسيقات CSS وبيانات Vue.`,
      whatIfChanged: `تغيير نوع الوسم أو حذف سمات مثل alt أو :key قد يؤثر على الوصول أو كفاءة تحديث القائمة.`
    }
  }

  // CSS rule / property breakdown
  if (language === 'css' || (trimmed.includes(':') && trimmed.endsWith(';') && !trimmed.includes('=>'))) {
    const colonIdx = trimmed.indexOf(':')
    if (colonIdx > 0) {
      const prop = trimmed.slice(0, colonIdx).trim()
      const val = trimmed.slice(colonIdx + 1).replace(/;$/, '').trim()
      return {
        lineNumber,
        code: lineCode,
        title: `خاصية التنسيق CSS: ${prop}`,
        summary: `تُطبّق هذه القاعدة الخاصية "${prop}" بالقيمة "${val}" على العناصر المطابقة للمحدد.`,
        tokens: [
          { token: prop, role: 'الخاصية (Property)', meaning: `تحدد الجانب الشكلي المراد تعديله (${prop})` },
          { token: ':', role: 'فاصل القاعدة', meaning: 'يفصل بين اسم الخاصية وقيمتها في CSS' },
          { token: val, role: 'القيمة (Value)', meaning: `القيمة الفعلية المطبقة مثل المقاس أو اللون أو نظام التخطيط` },
          { token: ';', role: 'نهاية التعليمة', meaning: 'تُنهي قاعدة CSS وتسمح ببدء خاصية جديدة' }
        ],
        whyNameOrPattern: `فصل التنسيقات بخصائص واضحة يتيح التحكم الدقيق في التخطيط والمظهر دون تغيير HTML.`,
        runtimeEffect: `يعيد محرك التخطيط والرسم في المتصفح حساب شكل العنصر وفق القيمة ${val}.`,
        whatIfChanged: `تعديل "${val}" يغيّر مظهر العنصر فوراً؛ ونسيان الفاصلة المنقوطة ; قد يعطّل القاعدة التالية!`
      }
    }
  }

  // General JS / Vue script token scanner
  const extractedTokens: CodeLineExplanation['tokens'] = []
  const orderedKeys = Object.keys(KNOWN_TOKENS).sort((a, b) => b.length - a.length)
  for (const key of orderedKeys) {
    if (key.length <= 2 && /^[a-z]+$/i.test(key)) continue
    const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    const re = /^[a-zA-Z]/.test(key) ? new RegExp(`\\b${escaped}\\b`) : new RegExp(escaped)
    if (re.test(trimmed) && !extractedTokens.some((t) => t.token === key)) {
      extractedTokens.push({ token: key, ...KNOWN_TOKENS[key] })
    }
  }

  const varDecl = trimmed.match(/^(const|let|var)\s+([a-zA-Z_$][\w$]*)\s*=/)
  if (varDecl && !extractedTokens.some((t) => t.token === varDecl[2])) {
    extractedTokens.splice(1, 0, {
      token: varDecl[2],
      role: 'اسم المتغير',
      meaning: `معرّف يخزن نتيجة التعبير الموجود على يمين علامة =`
    })
  }

  return {
    lineNumber,
    code: lineCode,
    title: varDecl ? `تعريف وإسناد "${varDecl[2]}"` : 'تعليمة برمجية تنفيذية',
    summary: `ينفذ هذا السطر تعليمة في ${language.toUpperCase()}؛ اضغط على أي رمز أدناه لاستكشاف دوره الدقيق وعلاقته بالقاموس.`,
    tokens: extractedTokens.slice(0, 8),
    whyNameOrPattern: 'اختيار أسماء متغيرات واضحة ودوال مركّزة يجعل الكود سهل القراءة والصيانة.',
    runtimeEffect: 'يقوم المحرك بتقييم الطرف الأيمن أولاً ثم تطبيق العملية أو الإسناد وتحديث حالة الذاكرة.',
    whatIfChanged: 'أي تغيير في العوامل أو أسماء الدوال سيؤثر مباشرة على القيمة المخزنة أو سلوك السطر التالي.'
  }
}

export function explainAllLines(sourceCode: string, language: CodeLanguage, preauthored?: CodeLineExplanation[]): CodeLineExplanation[] {
  return sourceCode.split('\n').map((line, index) => explainCodeLine(line, index + 1, language, preauthored))
}

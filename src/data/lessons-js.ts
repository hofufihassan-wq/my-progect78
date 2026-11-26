import type { Lesson } from '@/types'

export const JS_LESSONS: Lesson[] = [
  {
    id: 'js-1',
    track: 'javascript',
    order: 1,
    unitTitle: 'أساسيات التفكير البرمجي والمتغيرات',
    title: 'مفهوم البرمجة والمتغيرات (const و let)',
    subtitle: 'كيف تخزن البرامج البيانات في الذاكرة ولماذا نفضل const افتراضياً؟',
    objective: 'التمييز العملي بين const و let وتسمية المتغيرات بأسماء معبّرة دون أخطاء إعادة تعيين.',
    durationMinutes: 9,
    prerequisites: ['css-9'],
    concepts: ['مفهوم البرمجة', 'المتغيرات', 'const', 'let'],
    relatedTerms: ['js-const', 'js-let'],
    supportsStepTrace: true,
    steps: [
      {
        id: 'j1-s1',
        title: 'ما هي البرمجة فعلياً؟',
        explanation: 'البرمجة هي كتابة تعليمات منطقية واضحة يتبعها الحاسوب خطوة بخطوة: يستقبل بيانات، يعالجها داخل متغيرات، يتخذ قرارات، ثم يعرض نتيجة للمستخدم.',
        keyPoint: 'المتغير ليس مجرد كلمة؛ إنه صندوق مُسمّى في الذاكرة يحفظ قيمة قابلة للاسترجاع.',
        visualAnalogy: 'تخيل رفّاً به علب مرقمة بأسماء واضحة: userName، score، isLoggedIn.'
      },
      {
        id: 'j1-s2',
        title: 'القاعدة الذهبية: ابدأ بـ const دائماً',
        explanation: 'استخدم const عندما لا تنوي إعادة إسناد قيمة جديدة للمتغير، واستخدم let فقط عندما تتغير القيمة مع الوقت مثل عدّاد أو رصيد. هذا يمنع التغييرات غير المقصودة.',
        keyPoint: 'محاولة تغيير متغير const عبر = تسبب TypeError فوراً لحماية كودك.'
      }
    ],
    exampleCode: `const platformName = "مَدار كود";
let completedLessons = 1;
completedLessons = completedLessons + 1;
console.log(platformName, completedLessons);`,
    exampleLanguage: 'javascript',
    exampleLines: [
      {
        lineNumber: 1,
        code: 'const platformName = "مَدار كود";',
        title: 'تعريف ثابت باسم المنصة',
        summary: 'ينشئ متغيراً ثابتاً يحفظ النص "مَدار كود" ولا يسمح بإعادة إسناده.',
        tokens: [
          { token: 'const', ...{ role: 'كلمة تعريف ثابت', meaning: 'تمنع إعادة تعيين المتغير بـ =', termId: 'js-const' } },
          { token: 'platformName', role: 'اسم وصفي', meaning: 'يدل مباشرة على أن القيمة هي اسم المنصة' },
          { token: '=', role: 'إسناد', meaning: 'يضع القيمة اليمنى داخل الصندوق الأيسر' }
        ],
        whyNameOrPattern: 'الجمع بين camelCase واسم واضح يشرح المعنى دون تعليق إضافي.',
        runtimeEffect: 'يحجز مكاناً في الذاكرة باسم platformName وقيمته "مَدار كود".',
        whatIfChanged: 'كتابة platformName = "اسم آخر" لاحقاً سترمي خطأ TypeError.'
      },
      {
        lineNumber: 2,
        code: 'let completedLessons = 1;',
        title: 'متغير قابل للتحديث عبر let',
        summary: 'يبدأ العدّاد بالقيمة 1 ويسمح بزيادته مع تقدم المتعلم.',
        tokens: [{ token: 'let', role: 'كلمة تعريف مرنة', meaning: 'تسمح بتغيير القيمة لاحقاً', termId: 'js-let' }],
        whyNameOrPattern: 'العدّادات تتغير بطبيعتها لذا تناسبها let.',
        runtimeEffect: 'يخزن الرقم 1 في completedLessons.',
        whatIfChanged: 'لو استخدمنا const هنا لفشل السطر الثالث عند زيادة العدّاد.'
      }
    ],
    exercise: {
      title: 'حساب تقدم المتعلم بـ const و let',
      prompt: 'عرّف ثابتاً const courseName بقيمة "JavaScript"، ومتغيراً let points يبدأ بـ 10 ثم أضف إليه 15، واطبع points عبر console.log().',
      language: 'javascript',
      starterCode: `// 1. عرّف courseName بـ const
// 2. عرّف points بـ let تساوي 10 ثم زدها 15
// 3. اطبع points
`,
      solutionCode: `const courseName = "JavaScript";
let points = 10;
points += 15;
console.log(courseName, points);`,
      hints: ['اكتب const courseName = "JavaScript";', 'اكتب let points = 10; ثم points = points + 15; ثم console.log(points);'],
      checks: [
        { id: 'c1', label: 'استخدام const و let بشكل صحيح', kind: 'regex_match', expected: 'const\\s+\\w+[\\s\\S]*let\\s+points', hint: 'استخدم const لاسم المسار و let للنقاط.' },
        { id: 'c2', label: 'النتيجة النهائية في Console هي 25', kind: 'stdout_includes', expected: '25', hint: 'تأكد من طباعة points بعد إضافة 15.' }
      ]
    },
    quiz: {
      id: 'q-js-1',
      type: 'predict_output',
      prompt: 'ماذا يحدث عند تنفيذ الكود التالي؟',
      codeSnippet: `const score = 50;\nscore = 60;\nconsole.log(score);`,
      options: ['يطبع 60', 'يطبع 50', 'يتوقف بخطأ TypeError: Assignment to constant variable', 'يطبع undefined'],
      correctAnswer: 'يتوقف بخطأ TypeError: Assignment to constant variable',
      explanation: 'المتغير المعرّف بـ const لا يقبل إعادة الإسناد عبر علامة =، لذلك يرفض المحرك السطر الثاني.',
      wrongFeedback: {
        'يطبع 60': 'هذا يحدث لو عُرف المتغير بـ let وليس const.',
        'يطبع 50': 'البرنامج يتوقف عند الخطأ قبل الوصول لـ console.log.',
        'يطبع undefined': 'الخطأ يمنع استمرار التنفيذ.'
      }
    }
  },
  {
    id: 'js-2',
    track: 'javascript',
    order: 2,
    unitTitle: 'أساسيات التفكير البرمجي والمتغيرات',
    title: 'أنواع البيانات الأولية و Template Literals',
    subtitle: 'Strings, Numbers, Boolean, Null, Undefined ودمج النصوص الحديث ``',
    objective: 'التمييز بين أنواع البيانات الأساسية، وفهم الفرق بين null و undefined، وكتابة نصوص ديناميكية نظيفة.',
    durationMinutes: 10,
    prerequisites: ['js-1'],
    concepts: ['Strings', 'Numbers', 'Boolean', 'Null و Undefined', 'Template Literals'],
    relatedTerms: ['js-datatypes', 'js-template-literals'],
    supportsStepTrace: true,
    steps: [
      {
        id: 'j2-s1',
        title: 'الأنواع الخمسة التي يتعامل معها كل تطبيق',
        explanation: 'النصوص Strings تُحاط بعلامات تنصيص، الأرقام Numbers تُكتب بدون تنصيص، المنطقيات Boolean تأخذ true أو false فقط. أما undefined فتعني قيمة لم تُعيّن بعد، بينما null تعني تفريغاً مقصوداً من المبرمج.',
        keyPoint: 'النص "10" يختلف تماماً عن الرقم 10: جمع "10" + 5 يعطي "105" وليس 15!'
      },
      {
        id: 'j2-s2',
        title: 'جمال القوالب النصية Template Literals',
        explanation: 'باستخدام علامتي Backtick `` يمكنك إدراج أي متغير أو عملية حسابية داخل ${...} مباشرة دون فوضى علامات +.',
        keyPoint: 'انتبه: القوالب النصية تستخدم `` وليس علامات التنصيص العادية \'\' أو "".'
      }
    ],
    exampleCode: `const learner = "ليلى";
const tasksDone = 4;
const isReady = true;
let bonus = null;
let notAssignedYet;

const summary = \`أهلاً \${learner}، أنجزت \${tasksDone} مهام (جاهز: \${isReady})\`;
console.log(summary);
console.log(typeof tasksDone, bonus, notAssignedYet);`,
    exampleLanguage: 'javascript',
    exampleLines: [
      {
        lineNumber: 7,
        code: 'const summary = `أهلاً ${learner}، أنجزت ${tasksDone} مهام (جاهز: ${isReady})`;',
        title: 'توليد نص مركّب بقالب نصي',
        summary: 'يدمج قيم المتغيرات مباشرة داخل النص باستخدام علامتي `` و ${}.',
        tokens: [{ token: '``', role: 'قالب نصي', meaning: 'يدعم المتغيرات المضمنة وتعدد الأسطر', termId: 'js-template-literals' }],
        whyNameOrPattern: 'أسهل قراءة وأقل أخطاء من ربط النصوص بعلامة +.',
        runtimeEffect: 'يحسب قيمة كل ${...} ويجمعها في نص واحد.',
        whatIfChanged: 'استخدام علامات تنصيص عادية "" سيطبع كلمة ${learner} حرفياً.'
      }
    ],
    exercise: {
      title: 'ولّد رسالة ترحيب ديناميكية',
      prompt: 'عرّف userName (نص) و level (رقم 2) ثم أنشئ رسالة باستخدام Template Literal `` واطبعها عبر console.log بحيث تحوي الكلمتين والرقم.',
      language: 'javascript',
      starterCode: `const userName = "سعد";
const level = 2;
// كوّن message باستخدام Backticks و \${...} واطبعها
`,
      solutionCode: `const userName = "سعد";
const level = 2;
const message = \`مرحباً \${userName}، أنت الآن في المستوى \${level}\`;
console.log(message);`,
      hints: ['استخدم علامتي `` حول النص.', 'ادمج ${userName} و ${level} داخل القالب واطبعه بـ console.log().'],
      checks: [
        { id: 'c1', label: 'استخدام Template Literal بالـ Backtick', kind: 'regex_match', expected: '`[^`]*\\$\\{', hint: 'استخدم علامة ` مع ${...}.' },
        { id: 'c2', label: 'ظهور الاسم والمستوى في Console', kind: 'stdout_includes', expected: '2', hint: 'اطبع الرسالة الناتجة في Console.' }
      ]
    },
    quiz: {
      id: 'q-js-2',
      type: 'predict_output',
      prompt: 'ما الفرق بين null و undefined في JavaScript؟',
      options: [
        'undefined تعني عدم تعيين قيمة بعد، بينما null قيمة فارغة يحددها المبرمج قصداً',
        'كلاهما يعني الرقم صفر',
        'null خاصة بالنصوص و undefined للأرقام',
        'لا يوجد أي فرق بينهما'
      ],
      correctAnswer: 'undefined تعني عدم تعيين قيمة بعد، بينما null قيمة فارغة يحددها المبرمج قصداً',
      explanation: 'يسند المحرك undefined تلقائياً للمتغير غير المهيّأ، أما null فتكتبها أنت للدلالة على فراغ مقصود.',
      wrongFeedback: {
        'كلاهما يعني الرقم صفر': 'الصفر قيمة رقمية صالحة وليست فراغاً.',
        'null خاصة بالنصوص و undefined للأرقام': 'لا يرتبطان بنوع نص أو رقم.',
        'لا يوجد أي فرق بينهما': 'الفرق مقصود ومفيد أثناء فحص حالات البيانات.'
      }
    }
  },
  {
    id: 'js-3',
    track: 'javascript',
    order: 3,
    unitTitle: 'العمليات والمنطق والقرارات',
    title: 'العمليات الحسابية والمقارنات والعمليات المنطقية',
    subtitle: 'لماذا نستخدم === دائماً بدل ==، وكيف نجمع الشروط بـ && و || و !',
    objective: 'تجنب فخاخ التحويل الضمني عبر === وكتابة تعبيرات منطقية دقيقة.',
    durationMinutes: 9,
    prerequisites: ['js-2'],
    concepts: ['العمليات الحسابية', 'المقارنات === vs ==', 'العمليات المنطقية && || !'],
    relatedTerms: ['js-strict-equality', 'js-logical-ops'],
    supportsStepTrace: true,
    steps: [
      {
        id: 'j3-s1',
        title: 'المقارنة الصارمة === تنقذك من الأخطاء الخفية',
        explanation: 'علامة == تحوّل الأنواع تلقائياً فتعتبر أن 5 == "5" تساوي true! أما === فتقارن القيمة والنوع معاً فترفض مساواة رقم بنص.',
        keyPoint: 'اعتمد === و !== دائماً في كل مقارنة.'
      },
      {
        id: 'j3-s2',
        title: 'البوابات المنطقية',
        explanation: 'المعامل && (و) يشترط تحقق جميع الشروط، و || (أو) يكفيه تحقق شرط واحد، بينما ! (النفي) يقلب true إلى false والعكس.',
        keyPoint: 'تحقق دائماً من أولوية الشروط بوضع أقواس () لتوضيح القصد.'
      }
    ],
    exampleCode: `const price = 100;
const discount = 20;
const finalPrice = price - discount;
const hasCoupon = true;

const isSameStrict = (5 === "5");
const canCheckout = finalPrice > 0 && hasCoupon;

console.log("السعر النهائي:", finalPrice);
console.log("مقارنة صارمة:", isSameStrict);
console.log("جاهز للدفع:", canCheckout);`,
    exampleLanguage: 'javascript',
    exampleLines: [
      {
        lineNumber: 6,
        code: 'const isSameStrict = (5 === "5");',
        title: 'مقارنة صارمة بين رقم ونص',
        summary: 'تفحص هل الرقم 5 يطابق النص "5" قيمة ونوعاً؛ النتيجة false.',
        tokens: [{ token: '===', role: 'مساواة صارمة', meaning: 'تتحقق من تطابق النوع والقيمة دون تحويل ضمني', termId: 'js-strict-equality' }],
        whyNameOrPattern: 'تمنع أخطاء منطقية صامتة عند مقارنة مدخلات النماذج النصية بالأرقام.',
        runtimeEffect: 'تخزن false في isSameStrict.',
        whatIfChanged: 'استخدام == سيعيد true رغم اختلاف النوع!'
      }
    ],
    exercise: {
      title: 'تحقق من صلاحية الدخول بمقارنة صارمة',
      prompt: 'لديك age = 20 و isVerified = true. أنشئ متغيراً canEnter يتحقق أن age >= 18 و isVerified === true ثم اطبعه.',
      language: 'javascript',
      starterCode: `const age = 20;
const isVerified = true;
// اكتب شرط canEnter واطبعه
`,
      solutionCode: `const age = 20;
const isVerified = true;
const canEnter = age >= 18 && isVerified === true;
console.log(canEnter);`,
      hints: ['استخدم && للربط بين الشرطين.', 'اطبع canEnter باستخدام console.log(canEnter);.'],
      checks: [
        { id: 'c1', label: 'استخدام المقارنة الصارمة === والرابط &&', kind: 'regex_match', expected: '&&', hint: 'اربط الشرطين بالمعامل &&.' },
        { id: 'c2', label: 'النتيجة في Console تساوي true', kind: 'stdout_includes', expected: 'true', hint: 'تأكد من طباعة true.' }
      ]
    },
    quiz: {
      id: 'q-js-3',
      type: 'predict_output',
      prompt: 'ما ناتج التعبير: (10 === "10") || (4 > 2 && !false) ؟',
      options: ['true', 'false', 'undefined', '10'],
      correctAnswer: 'true',
      explanation: 'الجزء الأول false، لكن الجزء الثاني (true && true) يساوي true، ومع معامل || تصبح النتيجة true.',
      wrongFeedback: {
        'false': 'لأن || يحتاج طرفاً واحداً صحيحاً فقط وقد تحقق الطرف الأيمن.',
        'undefined': 'المقارنات والمنطق تعيد Boolean دائماً.',
        '10': 'التعبير منطقي ويعيد true أو false.'
      }
    }
  },
  {
    id: 'js-4',
    track: 'javascript',
    order: 4,
    unitTitle: 'العمليات والمنطق والقرارات',
    title: 'اتخاذ القرارات: if و else و switch',
    subtitle: 'توجيه مسار التنفيذ بناءً على شروط وحالات متعددة',
    objective: 'بناء تفرعات شرطية واضحة وتجنب فخاخ نسيان break في switch.',
    durationMinutes: 9,
    prerequisites: ['js-3'],
    concepts: ['if و else', 'else if', 'switch'],
    relatedTerms: ['js-if-else', 'js-switch'],
    supportsStepTrace: true,
    steps: [
      {
        id: 'j4-s1',
        title: 'الشروط المتفرعة if / else if / else',
        explanation: 'تختبر if شرطاً: إن كان true تنفذ كتلته وتتجاوز الباقي، وإلا تنتقل لـ else if ثم else كخيار أخير.',
        keyPoint: 'لا تكتب = (إسناد) داخل شرط if؛ اكتب === (مقارنة).'
      },
      {
        id: 'j4-s2',
        title: 'متى نختار switch؟',
        explanation: 'عندما تفحص قيمة متغير واحد مقابل عدة خيارات ثابتة (مثل دور المستخدم: admin / editor / guest)، تكون switch أنظف بصرياً، ولا تنسَ break نهاية كل حالة.',
        keyPoint: 'نسيان break يجعل التنفيذ ينزلق إلى الحالة التالية (Fall-through)!'
      }
    ],
    exampleCode: `const score = 86;
let grade = "";

if (score >= 90) {
  grade = "ممتاز";
} else if (score >= 75) {
  grade = "جيد جداً";
} else {
  grade = "يحتاج مراجعة";
}

console.log("التقدير:", grade);`,
    exampleLanguage: 'javascript',
    exampleLines: [
      {
        lineNumber: 4,
        code: 'if (score >= 90) {',
        title: 'بداية التفريع الشرطي',
        summary: 'يفحص هل score أكبر من أو يساوي 90.',
        tokens: [{ token: 'if', role: 'شرط', meaning: 'ينفذ الكتلة فقط عند تحقق الشرط', termId: 'js-if-else' }],
        whyNameOrPattern: 'اختبار الحالات من الأعلى للأدنى يرتب المنطق بوضوح.',
        runtimeEffect: 'مع score = 86 يكون الشرط false فينتقل لـ else if.',
        whatIfChanged: 'عكس الترتيب (بدءاً من >= 50) سيجعل 95 تقف عند أول شرط!'
      }
    ],
    exercise: {
      title: 'مصنّف حالات المهمة',
      prompt: 'اكتب شرطاً يفحص status: إذا كانت "done" يطبع "مكتملة"، وإذا كانت "active" يطبع "قيد التنفيذ"، وإلا يطبع "معلقة".',
      language: 'javascript',
      starterCode: `const status = "active";
// اكتب if / else if / else أو switch واطبع النتيجة
`,
      solutionCode: `const status = "active";
if (status === "done") {
  console.log("مكتملة");
} else if (status === "active") {
  console.log("قيد التنفيذ");
} else {
  console.log("معلقة");
}`,
      hints: ['قارن باستخدام ===.', 'تأكد من طباعة "قيد التنفيذ" عندما تساوي status القيمة "active".'],
      checks: [
        { id: 'c1', label: 'استخدام التفرع الشرطي', kind: 'regex_match', expected: '\\b(if|switch)\\b', hint: 'استخدم if/else أو switch.' },
        { id: 'c2', label: 'طباعة "قيد التنفيذ" للحالة active', kind: 'stdout_includes', expected: 'قيد التنفيذ', hint: 'تأكد من طباعة "قيد التنفيذ".' }
      ]
    },
    quiz: {
      id: 'q-js-4',
      type: 'predict_output',
      prompt: 'ماذا يطبع الكود إذا نسينا break بعد case "a"؟',
      codeSnippet: `const key = "a";\nswitch (key) {\n  case "a": console.log("أولاً");\n  case "b": console.log("ثانياً"); break;\n}`,
      options: ['يطبع "أولاً" فقط', 'يطبع "أولاً" ثم "ثانياً"', 'يطبع "ثانياً" فقط', 'يرمي خطأ'],
      correctAnswer: 'يطبع "أولاً" ثم "ثانياً"',
      explanation: 'بدون break يستمر switch في تنفيذ الحالات التالية حتى يجد break أو ينتهي.',
      wrongFeedback: {
        'يطبع "أولاً" فقط': 'لا يتوقف عند case "a" لأن break مفقودة.',
        'يطبع "ثانياً" فقط': 'طابقت case "a" أولاً فنُفذت.',
        'يرمي خطأ': 'نسيان break مسموح نحوياً لكنه يسبب خطأً منطقياً.'
      }
    }
  },
  {
    id: 'js-5',
    track: 'javascript',
    order: 5,
    unitTitle: 'الحلقات والتكرار',
    title: 'الحلقات: for و while (التنفيذ خطوة بخطوة)',
    subtitle: 'تتبع العداد وتغير المتغيرات في كل دورة وتجنب الحلقات اللانهائية',
    objective: 'فهم دورة حياة الحلقة (تهيئة، شرط، تنفيذ، تحديث) وتتبع القيم يدوياً وفي المحاكي.',
    durationMinutes: 11,
    prerequisites: ['js-4'],
    concepts: ['حلقة for', 'حلقة while', 'العداد والشرط', 'break و continue'],
    relatedTerms: ['js-for', 'js-while'],
    supportsStepTrace: true,
    steps: [
      {
        id: 'j5-s1',
        title: 'تشريح حلقة for في 4 لحظات',
        explanation: 'تعمل حلقة for هكذا: (1) تهيئة العداد i = 0 مرة واحدة، (2) فحص الشرط i < 5 قبل كل دورة، (3) تنفيذ الجسم { ... }، (4) تحديث العداد i++ ثم العودة للشرط!',
        keyPoint: 'شغّل هذا الدرس في وضع التتبع خطوة بخطوة لتشاهد i و count يتغيران أمام عينيك!'
      }
    ],
    exampleCode: `let count = 0;

for (let i = 0; i < 5; i++) {
  count += i;
}

console.log(count);`,
    exampleLanguage: 'javascript',
    exampleLines: [
      {
        lineNumber: 3,
        code: 'for (let i = 0; i < 5; i++) {',
        title: 'رأس حلقة التكرار for',
        summary: 'يكرر الحلقة لقيم i من 0 حتى 4 (5 دورات).',
        tokens: [
          { token: 'for', role: 'حلقة تكرار', meaning: 'تكرر الكتلة ما دام الشرط متحققاً', termId: 'js-for' },
          { token: 'let i = 0', role: 'تهيئة', meaning: 'يبدأ العداد من 0 بـ let لأنه سيتغير' }
        ],
        whyNameOrPattern: 'اختيار let ضروري لأن i++ يعيد إسناد i في كل دورة.',
        runtimeEffect: 'عند i = 5 يصبح الشرط false وتخرج الحلقة.',
        whatIfChanged: 'جعل الشرط i >= 0 سيخلق حلقة لا نهائية!'
      }
    ],
    exercise: {
      title: 'اجمع الأرقام الزوجية بحلقة for',
      prompt: 'احسب مجموع الأرقام من 1 إلى 4 في متغير sum باستخدام حلقة for، ثم اطبع sum (يجب أن يطبع 10).',
      language: 'javascript',
      starterCode: `let sum = 0;
// اكتب حلقة for تجمع من 1 إلى 4 داخل sum
console.log(sum);`,
      solutionCode: `let sum = 0;
for (let i = 1; i <= 4; i++) {
  sum += i;
}
console.log(sum);`,
      hints: ['ابدأ الحلقة بـ for (let i = 1; i <= 4; i++).', 'اكتب بداخلها sum += i;.'],
      checks: [
        { id: 'c1', label: 'استخدام حلقة for أو while', kind: 'regex_match', expected: '\\b(for|while)\\b', hint: 'استخدم حلقة تكرار.' },
        { id: 'c2', label: 'طباعة المجموع 10', kind: 'stdout_includes', expected: '10', hint: 'تأكد من جمع 1+2+3+4 = 10.' }
      ]
    },
    quiz: {
      id: 'q-js-5',
      type: 'predict_output',
      prompt: 'كم تصبح قيمة count بعد انتهاء الحلقة في المثال: count = 0 و i من 0 إلى أقل من 5 مع count += i؟',
      options: ['10', '15', '5', '4'],
      correctAnswer: '10',
      explanation: 'قيم i المضافة هي 0 + 1 + 2 + 3 + 4 = 10؛ عندما تصبح i = 5 يتوقف الشرط i < 5.',
      wrongFeedback: {
        '15': 'كان سيكون 15 لو كان الشرط i <= 5.',
        '5': '5 هو عدد الدورات وليس المجموع التراكمي.',
        '4': '4 هو آخر رقم أُضيف وليس المجموع الكلي.'
      }
    }
  },
  {
    id: 'js-6',
    track: 'javascript',
    order: 6,
    unitTitle: 'المصفوفات وتعديلها',
    title: 'المصفوفات (Arrays): push, pop, shift, unshift',
    subtitle: 'تخزين قوائم البيانات وإضافة وحذف العناصر من الطرفين مع التصور البصري',
    objective: 'التعامل مع الفهرسة بدءاً من 0 وتعديل المصفوفات عملياً باستخدام الدوال الأربع الأساسية.',
    durationMinutes: 10,
    prerequisites: ['js-5'],
    concepts: ['Arrays', 'push', 'pop', 'shift', 'unshift'],
    relatedTerms: ['js-array', 'js-push-pop', 'js-shift-unshift'],
    supportsStepTrace: true,
    steps: [
      {
        id: 'j6-s1',
        title: 'الفهرسة من الصفر وأربع عمليات على الأطراف',
        explanation: 'أول عنصر في المصفوفة يقع في الفهرس [0] وآخر عنصر في [arr.length - 1]. الدالتان push/pop تضيف وتحذف من النهاية، بينما unshift/shift تضيف وتحذف من البداية.',
        keyPoint: 'جرّب هذا الكود في المحاكي لتشاهد كل عنصر يدخل ويخرج بصرياً في مخطط تدفق البيانات!'
      }
    ],
    exampleCode: `const tasks = ["تصميم الواجهة", "كتابة HTML"];
tasks.push("تطبيق CSS");
tasks.unshift("تحليل الفكرة");
const removedLast = tasks.pop();
console.log("المهام:", tasks);
console.log("المحذوف:", removedLast);`,
    exampleLanguage: 'javascript',
    exampleLines: [
      {
        lineNumber: 2,
        code: 'tasks.push("تطبيق CSS");',
        title: 'إضافة عنصر في نهاية المصفوفة',
        summary: 'تدفع النص "تطبيق CSS" إلى آخر خانة في tasks رغم أن tasks معرّفة بـ const.',
        tokens: [{ token: 'push', role: 'دالة مصفوفة', meaning: 'تضيف عنصراً للنهاية وتُرجع الطول الجديد', termId: 'js-push-pop' }],
        whyNameOrPattern: 'لأن const تمنع استبدال المصفوفة بمصفوفة أخرى، لا تعديل محتواها الداخلي.',
        runtimeEffect: 'تصبح tasks مكوّنة من 3 عناصر.',
        whatIfChanged: 'unshift تضعه في أول المصفوفة بدل آخرها.'
      }
    ],
    exercise: {
      title: 'أدِر قائمة مهام بالأطراف',
      prompt: 'أنشئ مصفوفة items تحتوي ["A", "B"]، أضف "C" بالنهاية عبر push، واحذف أول عنصر عبر shift، ثم اطبع المصفوفة.',
      language: 'javascript',
      starterCode: `const items = ["A", "B"];
// أضف "C" بـ push ثم احذف الأول بـ shift واطبع items
`,
      solutionCode: `const items = ["A", "B"];
items.push("C");
items.shift();
console.log(items);`,
      hints: ['استخدم items.push("C");', 'استخدم items.shift(); ثم console.log(items);'],
      checks: [
        { id: 'c1', label: 'استخدام push و shift', kind: 'regex_match', expected: '\\.push\\([\\s\\S]*\\.shift\\(', hint: 'استدعِ .push() ثم .shift().' },
        { id: 'c2', label: 'بقاء B و C في المصفوفة', kind: 'stdout_includes', expected: 'C', hint: 'تأكد من طباعة items المحتوية على B و C.' }
      ]
    },
    quiz: {
      id: 'q-js-6',
      type: 'best_choice',
      prompt: 'ما الدالة التي تحذف آخر عنصر من المصفوفة وتُرجعه؟',
      options: ['pop()', 'push()', 'shift()', 'unshift()'],
      correctAnswer: 'pop()',
      explanation: 'pop() تزيل العنصر الأخير، بينما shift() تزيل العنصر الأول.',
      wrongFeedback: {
        'push()': 'push() تضيف للنهاية ولا تحذف.',
        'shift()': 'shift() تحذف أول عنصر وليس الأخير.',
        'unshift()': 'unshift() تضيف في البداية.'
      }
    }
  },
  {
    id: 'js-7',
    track: 'javascript',
    order: 7,
    unitTitle: 'تحويل المصفوفات وتصفيتها',
    title: 'معالجة المصفوفات: filter, map, find, forEach, reduce',
    subtitle: 'قلب JavaScript الحديثة لبناء القوائم، البحث، الحذف، وحساب الإجماليات',
    objective: 'الاختيار الدقيق بين الدوال الخمس وفهم لماذا لا تعدّل المصفوفة الأصلية.',
    durationMinutes: 13,
    prerequisites: ['js-6'],
    concepts: ['filter', 'map', 'find', 'forEach', 'reduce'],
    relatedTerms: ['js-filter', 'js-map', 'js-find', 'js-foreach', 'js-reduce'],
    supportsStepTrace: true,
    comparisonExample: {
      title: 'الفرق بين filter و map و find',
      leftLabel: 'filter (تختار بعض العناصر)',
      leftCode: `const nums = [1, 2, 3, 4];\nconst evens = nums.filter(n => n % 2 === 0); // [2, 4]`,
      rightLabel: 'map (تحول كل عنصر)',
      rightCode: `const nums = [1, 2, 3, 4];\nconst doubled = nums.map(n => n * 2); // [2, 4, 6, 8]`,
      takeaway: 'filter تغير العدد وتحافظ على شكل العنصر؛ map تحافظ على العدد وتغير قيمة كل عنصر؛ find ترجع أول عنصر فقط.'
    },
    steps: [
      {
        id: 'j7-s1',
        title: 'دالة كل مهمة في المصفوفات',
        explanation: 'filter تصفي العناصر التي يرجع شرطها true (مثلاً حذف مهمة). map تحوّل كل عنصر لشكل جديد. find تجلب أول عنصر مطابق فقط. forEach تمر للتنفيذ بدون إرجاع. reduce تجمع الكل في قيمة واحدة (كمجموع الأسعار).',
        keyPoint: 'في Vue و React نستخدم filter و map كثيراً لأنهما تنتجان مصفوفات جديدة نقية دون تشويه الأصل.'
      }
    ],
    exampleCode: `const prices = [10, 25, 40, 15];
const expensive = prices.filter(p => p >= 20);
const withTax = expensive.map(p => p + 5);
const firstBig = prices.find(p => p > 20);
const total = withTax.reduce((acc, cur) => acc + cur, 0);

console.log("فوق 20:", expensive);
console.log("بعد الضريبة:", withTax);
console.log("أول عنصر:", firstBig);
console.log("الإجمالي:", total);`,
    exampleLanguage: 'javascript',
    exampleLines: [
      {
        lineNumber: 2,
        code: 'const expensive = prices.filter(p => p >= 20);',
        title: 'تصفية العناصر المحققة للشرط',
        summary: 'يمر على prices ويضع في expensive كل رقم >= 20 فقط.',
        tokens: [{ token: 'filter', role: 'تصفية نقية', meaning: 'تُنشئ مصفوفة جديدة بالناجحين في الشرط', termId: 'js-filter' }],
        whyNameOrPattern: 'لاحظ استخدام => (دالة سهمية) لكتابة شرط مختصر.',
        runtimeEffect: 'تنتج [25, 40] وتبقى prices الأصلية سليمة.',
        whatIfChanged: 'لو استبدلناها بـ map سترجع [false, true, true, false]!'
      }
    ],
    exercise: {
      title: 'حذف مهمة وتحديث الأسعار',
      prompt: 'لديك المصفوفة scores = [40, 75, 90, 55]. استخرج الدرجات الناجحة (>= 60) بـ filter ثم أضف 5 درجات لكل درجة ناجحة بـ map واطبع النتيجة [80, 95].',
      language: 'javascript',
      starterCode: `const scores = [40, 75, 90, 55];
// استخدم filter ثم map واطبع المصفوفة النهائية
`,
      solutionCode: `const scores = [40, 75, 90, 55];
const passed = scores.filter(s => s >= 60);
const boosted = passed.map(s => s + 5);
console.log(boosted);`,
      hints: ['اولاً: scores.filter(s => s >= 60)', 'ثانياً: .map(s => s + 5) ثم console.log(boosted)'],
      checks: [
        { id: 'c1', label: 'استخدام filter و map', kind: 'regex_match', expected: '\\.filter\\([\\s\\S]*\\.map\\(', hint: 'استخدم filter ثم map.' },
        { id: 'c2', label: 'النتيجة تحتوي 80 و 95', kind: 'stdout_includes', expected: '80', hint: 'تحقق من إضافة 5 على الدرجات >= 60.' }
      ]
    },
    quiz: {
      id: 'q-js-7',
      type: 'find_bug',
      prompt: 'أردنا مضاعفة الأرقام [1, 2, 3] فكتبنا: [1, 2, 3].forEach(n => n * 2). لماذا رجعت undefined؟',
      options: [
        'لأن forEach لا تُرجع مصفوفة جديدة دائماً؛ يجب استخدام map()',
        'لأن النجمة * خاطئة',
        'لأن المصفوفة قصيرة',
        'لأن => لا ترجع قيماً'
      ],
      correctAnswer: 'لأن forEach لا تُرجع مصفوفة جديدة دائماً؛ يجب استخدام map()',
      explanation: 'forEach مخصصة لتنفيذ إجراء جانبي فقط وترجع undefined دائماً، أما التحويل فيُستخدم له map().',
      wrongFeedback: {
        'لأن النجمة * خاطئة': 'الضرب سليم، المشكلة في اختيار forEach بدل map.',
        'لأن المصفوفة قصيرة': 'الطول لا علاقة له.',
        'لأن => لا ترجع قيماً': 'الدالة السهمية بسطر واحد تُرجع القيمة تلقائياً.'
      }
    }
  },
  {
    id: 'js-8',
    track: 'javascript',
    order: 8,
    unitTitle: 'الكائنات والتراكيب الحديثة',
    title: 'Objects و Destructuring و Spread Operator',
    subtitle: 'تمثيل البيانات المعقدة وتفكيكها ونسخها بأمان عبر ...',
    objective: 'تنظيم بيانات المستخدمين والمهام داخل كائنات واستخراج خصائصها ونسخها دون تعديل الأصل.',
    durationMinutes: 10,
    prerequisites: ['js-7'],
    concepts: ['Objects', 'Destructuring', 'Spread Operator ...'],
    relatedTerms: ['js-objects', 'js-destructuring', 'js-spread'],
    supportsStepTrace: true,
    steps: [
      {
        id: 'j8-s1',
        title: 'تمثيل الكيانات بالكائنات وتفكيكها',
        explanation: 'الكائن Object يربط كل معلومة بمفتاح واضح مثل { title: "تعلم Vue", done: false }. وبواسطة Destructuring نستخرج الخصائص فوراً: const { title, done } = task. وبواسطة ... ننسخ كائناً أو ندمج مصفوفتين بأمان.',
        keyPoint: 'النسخ عبر { ...obj, done: true } يصنع نسخة جديدة محدثة دون تدمير النسخة القديمة.'
      }
    ],
    exampleCode: `const task = { id: 1, title: "مراجعة الكائنات", done: false };
const { title, done } = task;
const updatedTask = { ...task, done: true };

const baseTags = ["HTML", "CSS"];
const allTags = [...baseTags, "JS"];

console.log(title, done);
console.log("بعد التحديث:", updatedTask.done);
console.log("الوسوم:", allTags);`,
    exampleLanguage: 'javascript',
    exampleLines: [
      {
        lineNumber: 2,
        code: 'const { title, done } = task;',
        title: 'التفكيك السريع للكائن (Destructuring)',
        summary: 'يستخرج الخاصيتين title و done من task إلى متغيرين مستقلين في سطر واحد.',
        tokens: [{ token: '{ title, done }', role: 'تفكيك كائن', meaning: 'يختصر task.title و task.done', termId: 'js-destructuring' }],
        whyNameOrPattern: 'مستخدم بكثرة في Vue و JS الحديثة لاختصار الوصول للخصائص.',
        runtimeEffect: 'يعرّف متغير title بقيمة "مراجعة الكائنات" و done بقيمة false.',
        whatIfChanged: 'كتابة اسم خاصية غير موجود سيجعل قيمته undefined.'
      }
    ],
    exercise: {
      title: 'تفكيك ونسخ وتحديث كائن',
      prompt: 'استخرج name من كائن user باستخدام Destructuring، وأنشئ updatedUser بنسخ user عبر ... وتغيير role إلى "admin"، ثم اطبع updatedUser.role.',
      language: 'javascript',
      starterCode: `const user = { name: "نورة", role: "student" };
// فكّك name ثم أنشئ updatedUser عبر Spread واطبع دوره
`,
      solutionCode: `const user = { name: "نورة", role: "student" };
const { name } = user;
const updatedUser = { ...user, role: "admin" };
console.log(name, updatedUser.role);`,
      hints: ['const { name } = user;', 'const updatedUser = { ...user, role: "admin" };'],
      checks: [
        { id: 'c1', label: 'استخدام Spread Operator ...', kind: 'regex_match', expected: '\\.\\.\\.user', hint: 'استخدم ...user داخل {}.' },
        { id: 'c2', label: 'طباعة الدور الجديد admin', kind: 'stdout_includes', expected: 'admin', hint: 'اطبع updatedUser.role.' }
      ]
    },
    quiz: {
      id: 'q-js-8',
      type: 'predict_output',
      prompt: 'ماذا يكون ناتج [...[1, 2], 3] ؟',
      options: ['[1, 2, 3]', '[[1, 2], 3]', '[3, 1, 2]', 'خطأ نحوي'],
      correctAnswer: '[1, 2, 3]',
      explanation: 'عامل النشر ... يفرغ عناصر المصفوفة الأولى داخل المصفوفة الجديدة.',
      wrongFeedback: {
        '[[1, 2], 3]': 'هذا يحدث بدون كتابة النقاط الثلاث ...',
        '[3, 1, 2]': 'النشر يحافظ على الترتيب.',
        'خطأ نحوي': 'الصيغة صحيحة تماماً في ES6+.'
      }
    }
  },
  {
    id: 'js-9',
    track: 'javascript',
    order: 9,
    unitTitle: 'الدوال وإعادة الاستخدام',
    title: 'Functions و Arrow Functions و Parameters و return',
    subtitle: 'الفرق الحاسم بين console.log و return، وتصميم دوال قابلة لإعادة الاستخدام',
    objective: 'كتابة دوال نقية تستقبل Parameters وتعيد قيمة حقيقية عبر return بصيغة تقليدية وسهمية.',
    durationMinutes: 11,
    prerequisites: ['js-8'],
    concepts: ['Functions', 'Arrow Functions', 'Parameters vs Arguments', 'return'],
    relatedTerms: ['js-function', 'js-arrow-function', 'js-return'],
    supportsStepTrace: true,
    steps: [
      {
        id: 'j9-s1',
        title: 'المعاملات (Parameters) مقابل الوسائط (Arguments)',
        explanation: 'عند تعريف الدالة function add(a, b) فـ a و b هما Parameters (أسماء المتغيرات المستقبِلة). وعند استدعائها add(3, 5) فـ 3 و 5 هما Arguments (القيم الفعلية الممررة).',
        keyPoint: 'الدالة بدون return ترجع undefined؛ فـ console.log يطبع على الشاشة فقط ولا يسلم النتيجة للبرنامج!'
      }
    ],
    exampleCode: `function calcDiscount(price, percent) {
  const saved = (price * percent) / 100;
  return price - saved;
}

const formatCurrency = (amount) => \`\${amount} ريال\`;

const net = calcDiscount(200, 15);
console.log(formatCurrency(net));`,
    exampleLanguage: 'javascript',
    exampleLines: [
      {
        lineNumber: 3,
        code: '  return price - saved;',
        title: 'إرجاع القيمة من الدالة',
        summary: 'يُنهي تنفيذ الدالة ويُسلّم الناتج للمتغير net عند الاستدعاء.',
        tokens: [{ token: 'return', role: 'كلمة إرجاع', meaning: 'تخرج بالقيمة من الدالة وتوقف ما بعدها داخل الدالة', termId: 'js-return' }],
        whyNameOrPattern: 'بدونه لن نتمكن من تمرير النتيجة لدالة formatCurrency.',
        runtimeEffect: 'يعيد الرقم 170 إلى المتغير net.',
        whatIfChanged: 'استبداله بـ console.log سيجعل net تساوي undefined!'
      }
    ],
    exercise: {
      title: 'ابنِ دالة حساب مساحة وإرجاعها',
      prompt: 'أنشئ دالة (أو Arrow Function) باسم calcArea تستقبل width و height وتُرجع (return) حاصل ضربهما، ثم اطبع calcArea(6, 4).',
      language: 'javascript',
      starterCode: `// عرّف الدالة calcArea باستخدام return
// ثم اطبع calcArea(6, 4)
`,
      solutionCode: `const calcArea = (width, height) => {
  return width * height;
};
console.log(calcArea(6, 4));`,
      hints: ['استخدم return width * height; داخل الدالة.', 'استدعها عبر console.log(calcArea(6, 4));.'],
      checks: [
        { id: 'c1', label: 'استخدام return لإرجاع النتيجة', kind: 'regex_match', expected: 'return|=>\\s*width', hint: 'أرجع الناتج باستخدام return.' },
        { id: 'c2', label: 'ناتج 6 × 4 يساوي 24 في Console', kind: 'stdout_includes', expected: '24', hint: 'اطبع calcArea(6, 4) ليظهر 24.' }
      ]
    },
    quiz: {
      id: 'q-js-9',
      type: 'find_bug',
      prompt: 'ما الخطأ في: const sum = (a, b) => { a + b }; console.log(sum(2, 3)); ؟',
      options: [
        'استخدمنا الأقواس المعقوفة {} بدون كلمة return فستطبع undefined',
        'الدالة السهمية لا تقبل معاملين',
        'يجب استخدام var',
        'يطبع 5 بدون مشاكل'
      ],
      correctAnswer: 'استخدمنا الأقواس المعقوفة {} بدون كلمة return فستطبع undefined',
      explanation: 'عند فتح جسم الدالة السهمية بـ {} يجب كتابة return صراحة؛ الإرجاع التلقائي يعمل فقط بدون {}.',
      wrongFeedback: {
        'الدالة السهمية لا تقبل معاملين': 'تقبل أي عدد من المعاملات بين ().',
        'يجب استخدام var': 'const هو الصحيح هنا.',
        'يطبع 5 بدون مشاكل': 'ستطبع undefined لغياب return.'
      }
    }
  },
  {
    id: 'js-10',
    track: 'javascript',
    order: 10,
    unitTitle: 'النطاق والبيئة',
    title: 'النطاق (Scope) وقواعد رؤية المتغيرات',
    subtitle: 'النطاق العام (Global) ونطاق الدالة والكتلة (Block Scope)',
    objective: 'تجنب أخطاء المتغيرات غير المعرّفة وفهم أين يُسمح بقراءة كل متغير.',
    durationMinutes: 8,
    prerequisites: ['js-9'],
    concepts: ['Scope', 'Global Scope', 'Block Scope', 'Function Scope'],
    relatedTerms: ['js-scope'],
    supportsStepTrace: true,
    steps: [
      {
        id: 'j10-s1',
        title: 'النوافذ ذات الاتجاه الواحد',
        explanation: 'الدوال والكتل { } تستطيع قراءة المتغيرات الخارجية، لكن الكود في الخارج لا يرى المتغيرات المعرّفة بـ let أو const داخل دالة أو كتلة if!',
        keyPoint: 'عرّف المتغير في أضيق نطاق يحتاجه حتى لا تتصادم الأسماء.'
      }
    ],
    exampleCode: `const appTitle = "مَدار";

function showGreeting() {
  const localUser = "مازن";
  console.log(appTitle, localUser);
}

showGreeting();
// console.log(localUser); // سيعطي ReferenceError هنا`,
    exampleLanguage: 'javascript',
    exampleLines: [
      {
        lineNumber: 4,
        code: '  const localUser = "مازن";',
        title: 'متغير محلي داخل نطاق الدالة',
        summary: 'يولد هذا المتغير عند استدعاء showGreeting ويموت عند نهايتها.',
        tokens: [{ token: 'localUser', role: 'متغير محلي', meaning: 'مرئي فقط داخل الدالة التي عُرّف بها', termId: 'js-scope' }],
        whyNameOrPattern: 'يعزل بيانات الدالة عن باقي البرنامج.',
        runtimeEffect: 'يعمل في السطر 5 لكنه غير موجود خارج الدالة.',
        whatIfChanged: 'لو احتجت قيمته خارجاً، أرجعها بـ return.'
      }
    ],
    exercise: {
      title: 'أصلح خطأ النطاق بـ return',
      prompt: 'الدالة getMessage تعرف رسالة محلية. أرجِع الرسالة عبر return واستقبلها في متغير خارجي ثم اطبعها.',
      language: 'javascript',
      starterCode: `function getMessage() {
  const secret = "تم إصلاح النطاق!";
  // أرجع secret هنا
}
const text = getMessage();
console.log(text);`,
      solutionCode: `function getMessage() {
  const secret = "تم إصلاح النطاق!";
  return secret;
}
const text = getMessage();
console.log(text);`,
      hints: ['أضف return secret; داخل الدالة getMessage.'],
      checks: [
        { id: 'c1', label: 'إرجاع القيمة خارج النطاق المحلي', kind: 'stdout_includes', expected: 'تم إصلاح النطاق!', hint: 'أرجِع secret عبر return.' }
      ]
    },
    quiz: {
      id: 'q-js-10',
      type: 'predict_output',
      prompt: 'ما النتيجة عند محاولة طباعة متغير عُرّف بـ let داخل كتلة if من خارج تلك الكتلة؟',
      options: ['ReferenceError: المتغير غير معرّف', 'يطبع القيمة القديمة', 'يطبع null', 'يحول let إلى const'],
      correctAnswer: 'ReferenceError: المتغير غير معرّف',
      explanation: 'كل من let و const يلتزمان بنطاق الكتلة (Block Scope) المحصورة بين { }.',
      wrongFeedback: {
        'يطبع القيمة القديمة': 'إلا إذا وُجد متغير آخر بنفس الاسم في النطاق الخارجي.',
        'يطبع null': 'المتغير غير موجود أصلاً في النطاق الخارجي.',
        'يحول let إلى const': 'النطاق لا يغير نوع التعريف.'
      }
    }
  },
  {
    id: 'js-11',
    track: 'javascript',
    order: 11,
    unitTitle: 'التفاعل مع واجهة الصفحة',
    title: 'شجرة DOM والأحداث (Events)',
    subtitle: 'اختيار العناصر وتعديلها والاستماع لنقرات المستخدم وإدخالاته',
    objective: 'ربط منطق JavaScript بعناصر HTML الحية بأمان عبر textContent و addEventListener.',
    durationMinutes: 11,
    prerequisites: ['js-10'],
    concepts: ['DOM', 'querySelector', 'textContent', 'Events', 'addEventListener'],
    relatedTerms: ['html-dom', 'js-event-listener', 'js-queryselector'],
    steps: [
      {
        id: 'j11-s1',
        title: 'استخدام textContent بأمان بدل innerHTML',
        explanation: 'عند عرض نص أدخله المستخدم، استخدم دائماً textContent وليس innerHTML حتى لا يتمكن أي نص خبيث من حقن وسوم <script> (حماية XSS).',
        keyPoint: 'textContent أسرع وأكثر أماناً لتحديث النصوص.'
      }
    ],
    exampleCode: `const stage = document.getElementById('output');
stage.innerHTML = '<button id="incBtn" style="padding:8px 14px;border-radius:8px;cursor:pointer;">زيادة العداد: <span id="val">0</span></button>';

let count = 0;
const btn = document.querySelector('#incBtn');
const valEl = document.querySelector('#val');

btn.addEventListener('click', () => {
  count++;
  valEl.textContent = String(count);
  console.log('العداد الآن:', count);
});`,
    exampleLanguage: 'javascript',
    exampleLines: [
      {
        lineNumber: 8,
        code: 'btn.addEventListener(\'click\', () => {',
        title: 'ربط حدث النقر بالزر',
        summary: 'يسجل دالة تعمل كلما ضغط المستخدم على الزر.',
        tokens: [{ token: 'addEventListener', role: 'مستمع أحداث', meaning: 'يربط نوع الحدث بدالة التنفيذ', termId: 'js-event-listener' }],
        whyNameOrPattern: 'يمكن ربط عدة مستمعات نظيفة على العنصر نفسه دون استبدالها.',
        runtimeEffect: 'يزيد العدّاد ويحدث الرقم داخل DOM فور كل نقرة.',
        whatIfChanged: 'نسيان استدعاء () بعد اسم الدالة المرجعية لن يشغلها، ووضع () عند التسجيل سيشغلها قبل النقر!'
      }
    ],
    exercise: {
      title: 'تحديث عنصر DOM بـ textContent',
      prompt: 'اختر العنصر #output عبر querySelector، وغيّر نصه باستخدام textContent إلى "أهلاً DOM"، وأضف زرّاً أو حدثاً يطبع رسالة في Console.',
      language: 'javascript',
      starterCode: `const box = document.querySelector('#output');
// عدّل textContent للـ box واطبع نفس الرسالة في console.log
`,
      solutionCode: `const box = document.querySelector('#output');
box.textContent = "أهلاً DOM";
console.log(box.textContent);`,
      hints: ['استخدم box.textContent = "أهلاً DOM";', 'اطبع box.textContent بـ console.log().'],
      checks: [
        { id: 'c1', label: 'استخدام querySelector و textContent', kind: 'regex_match', expected: 'textContent', hint: 'استعمل خاصية textContent.' },
        { id: 'c2', label: 'ظهور نص أهلاً DOM في الصفحة', kind: 'dom_text', target: '#output', expected: 'أهلاً DOM', hint: 'اضبط النص على "أهلاً DOM".' }
      ]
    },
    quiz: {
      id: 'q-js-11',
      type: 'best_choice',
      prompt: 'لماذا نفضل element.textContent على element.innerHTML عند عرض تعليق كتبه مستخدم؟',
      options: ['لحماية التطبيق من ثغرات حقن الأكواد (XSS)', 'لأن innerHTML لا تدعم العربية', 'لأن textContent تلون النص بالأخضر', 'لأن innerHTML ممنوعة في Vue'],
      correctAnswer: 'لحماية التطبيق من ثغرات حقن الأكواد (XSS)',
      explanation: 'تعامل textContent أي مدخل كنص خام وتمنع المتصفح من تفسيره كأكواد HTML أو JavaScript.',
      wrongFeedback: {
        'لأن innerHTML لا تدعم العربية': 'كلاهما يدعمان العربية.',
        'لأن textContent تلون النص بالأخضر': 'الألوان من مسؤولية CSS.',
        'لأن innerHTML ممنوعة في Vue': 'الأمر متعلق بالأمان في المتصفح ككل.'
      }
    }
  },
  {
    id: 'js-12',
    track: 'javascript',
    order: 12,
    unitTitle: 'البيانات والتخزين المحلي',
    title: 'JSON و Local Storage وحفظ البيانات',
    subtitle: 'تحويل المصفوفات والكائنات إلى نص للحفظ والاسترجاع الآمن',
    objective: 'حفظ بيانات التطبيق محلياً باستخدام JSON.stringify و JSON.parse مع حماية try/catch.',
    durationMinutes: 10,
    prerequisites: ['js-11'],
    concepts: ['JSON.stringify', 'JSON.parse', 'localStorage'],
    relatedTerms: ['js-json', 'js-localstorage'],
    steps: [
      {
        id: 'j12-s1',
        title: 'لماذا لا يقبل localStorage المصفوفات مباشرة؟',
        explanation: 'التخزين المحلي localStorage يخزن نصوصاً (Strings) فقط! لذلك نحول المصفوفات أو الكائنات لنص عبر JSON.stringify() قبل الحفظ، ونعيدها لكائن عبر JSON.parse() عند القراءة.',
        keyPoint: 'أحِط JSON.parse بكتلة try/catch دائماً حتى لا يتوقف تطبيقك إذا تلف النص المخزن.'
      }
    ],
    exampleCode: `const savedTasks = [{ id: 1, title: "حفظ التقدم" }];
const serialized = JSON.stringify(savedTasks);
localStorage.setItem('demo_tasks', serialized);

const raw = localStorage.getItem('demo_tasks');
const restored = raw ? JSON.parse(raw) : [];
console.log("المسترجع:", restored[0].title);`,
    exampleLanguage: 'javascript',
    exampleLines: [
      {
        lineNumber: 2,
        code: 'const serialized = JSON.stringify(savedTasks);',
        title: 'تحويل البيانات إلى نص JSON',
        summary: 'يجهز المصفوفة للتخزين النصي أو الإرسال عبر الشبكة.',
        tokens: [{ token: 'JSON.stringify', role: 'تحويل لنص', meaning: 'يحوّل كائنات JS إلى سلسلة JSON صالحة', termId: 'js-json' }],
        whyNameOrPattern: 'بدون التحويل سيتخزن النص "[object Object]" فتضيع البيانات!',
        runtimeEffect: 'ينتج نصاً بصيغة JSON القياسية.',
        whatIfChanged: 'استخدام String(savedTasks) يفسد بنية الكائنات.'
      }
    ],
    exercise: {
      title: 'احفظ واستعد مصفوفة ملاحظات',
      prompt: 'حوّل المصفوفة notes إلى نص بـ JSON.stringify وخزنها في localStorage بمفتاح "notes"، ثم اقرأها وحولها بـ JSON.parse واطبع طول المصفوفة.',
      language: 'javascript',
      starterCode: `const notes = ["فكرة 1", "فكرة 2"];
// احفظها بـ JSON.stringify ثم استعدها بـ JSON.parse واطبع length
`,
      solutionCode: `const notes = ["فكرة 1", "فكرة 2"];
localStorage.setItem("notes", JSON.stringify(notes));
const back = JSON.parse(localStorage.getItem("notes") || "[]");
console.log(back.length);`,
      hints: ['استخدم localStorage.setItem("notes", JSON.stringify(notes));', 'استعدها بـ JSON.parse(...) ثم اطبع .length.'],
      checks: [
        { id: 'c1', label: 'استخدام JSON.stringify و JSON.parse', kind: 'regex_match', expected: 'JSON\\.stringify[\\s\\S]*JSON\\.parse', hint: 'استخدم JSON.stringify و JSON.parse.' },
        { id: 'c2', label: 'طباعة عدد العناصر 2', kind: 'stdout_includes', expected: '2', hint: 'اطبع طول المصفوفة المسترجعة (2).' }
      ]
    },
    quiz: {
      id: 'q-js-12',
      type: 'predict_output',
      prompt: 'ماذا يُحفظ في localStorage إذا كتبت localStorage.setItem("user", { name: "Ali" }) بدون JSON.stringify؟',
      options: ['النص "[object Object]" وتضيع البيانات', 'الكائن كاملاً', 'رقم 1', 'يفتح نافذة تأكيد'],
      correctAnswer: 'النص "[object Object]" وتضيع البيانات',
      explanation: 'يحول المتصفح أي كائن يُمرر لـ localStorage إلى نص تلقائياً عبر toString()، مما ينتج "[object Object]".',
      wrongFeedback: {
        'الكائن كاملاً': 'localStorage لا يدعم تخزين الكائنات مباشرة.',
        'رقم 1': 'لا يعيد أرقاماً.',
        'يفتح نافذة تأكيد': 'لا يظهر أي تنبيه.'
      }
    }
  },
  {
    id: 'js-13',
    track: 'javascript',
    order: 13,
    unitTitle: 'تنظيم المشاريع الكبيرة',
    title: 'الوحدات البرمجية (ES Modules: export و import)',
    subtitle: 'تقسيم الكود إلى ملفات نظيفة قابلة لإعادة الاستخدام والصيانة',
    objective: 'فهم التصدير المسمى والافتراضي وكيفية بناء بنية ملفات منظمة في المشاريع الحقيقية.',
    durationMinutes: 8,
    prerequisites: ['js-12'],
    concepts: ['Modules', 'export', 'import', 'Named vs Default Export'],
    relatedTerms: ['js-modules'],
    steps: [
      {
        id: 'j13-s1',
        title: 'لماذا لا نضع التطبيق كله في ملف واحد؟',
        explanation: 'عندما يكبر المشروع، يصبح البحث في ملف واحد من آلاف السطور مستحيلاً. الوحدات (Modules) تسمح بوضع دوال الحساب في math.js وتصديرها عبر export، ثم استيراد ما تحتاجه فقط عبر import في ملف الواجهة.',
        keyPoint: 'التصدير المسمى export function x يفرض استخدام الاسم { x } عند الاستيراد، بينما export default يسمح بأي اسم.'
      }
    ],
    exampleCode: `// داخل ملف mathUtils.js:
// export const add = (a, b) => a + b;
// export default function formatScore(n) { return n + "%"; }

// داخل ملف التطبيق app.js:
// import formatScore, { add } from './mathUtils.js';

// محاكاة توضيحية لوحدة منظمة محلياً:
const MathModule = {
  add: (a, b) => a + b,
  formatScore: (n) => \`\${n}%\`
};
console.log(MathModule.formatScore(MathModule.add(40, 45)));`,
    exampleLanguage: 'javascript',
    exampleLines: [
      {
        lineNumber: 6,
        code: "// import formatScore, { add } from './mathUtils.js';",
        title: 'استيراد وحدة افتراضية ومسمّاة معاً',
        summary: 'يجلب التصدير الافتراضي دون أقواس {} والتصدير المسمى داخل {}.',
        tokens: [{ token: 'import', role: 'كلمة استيراد', meaning: 'تجلب دوال وبيانات من ملف آخر', termId: 'js-modules' }],
        whyNameOrPattern: 'تتيح للمحزمات (مثل Vite) حذف الدوال غير المستخدمة (Tree Shaking).',
        runtimeEffect: 'يجعل دوال الملف الخارجي متاحة في الملف الحالي بنطاق نظيف.',
        whatIfChanged: 'نسيان الأقواس {} مع التصدير المسمى يسبب خطأ SyntaxError.'
      }
    ],
    exercise: {
      title: 'تصميم وحدة مساعدة ومناداتها',
      prompt: 'أنشئ كائناً يمثل وحدة Utils تحتوي دالة greet(name) تعيد نصاً ترحيبياً، واستدعها واطبع النتيجة "أهلاً مَدار".',
      language: 'javascript',
      starterCode: `const Utils = {
  // أضف دالة greet(name) هنا
};
// اطبع Utils.greet("مَدار")
`,
      solutionCode: `const Utils = {
  greet: (name) => \`أهلاً \${name}\`
};
console.log(Utils.greet("مَدار"));`,
      hints: ['عرّف greet: (name) => `أهلاً ${name}`.', 'اطبع Utils.greet("مَدار") عبر console.log.'],
      checks: [
        { id: 'c1', label: 'طباعة أهلاً مَدار من الوحدة', kind: 'stdout_includes', expected: 'أهلاً مَدار', hint: 'تأكد من طباعة "أهلاً مَدار".' }
      ]
    },
    quiz: {
      id: 'q-js-13',
      type: 'best_choice',
      prompt: 'كيف نستورد دالة صُدّرت باستخدام export function calcTotal() ؟',
      options: [
        "import { calcTotal } from './file.js'",
        "import calcTotal from './file.js'",
        "export { calcTotal } from './file.js'",
        "include calcTotal from './file.js'"
      ],
      correctAnswer: "import { calcTotal } from './file.js'",
      explanation: 'التصدير المسمى (Named Export) يُستورد دائماً داخل أقواس معقوفة { }.',
      wrongFeedback: {
        "import calcTotal from './file.js'": 'هذه الصيغة تعمل فقط مع export default.',
        "export { calcTotal } from './file.js'": 'هذه تعيد التصدير ولا تستوردها للاستخدام المباشر.',
        "include calcTotal from './file.js'": 'لا توجد كلمة include في JavaScript.'
      }
    }
  },
  {
    id: 'js-14',
    track: 'javascript',
    order: 14,
    unitTitle: 'البرمجة غير المتزامنة والشبكة',
    title: 'Promises و async/await و Fetch API',
    subtitle: 'جلب البيانات دون تجميد الواجهة والانتظار النظيف للنتائج',
    objective: 'استخدام async و await مع fetch() وفهم حالات Promise الثلاث (Pending, Fulfilled, Rejected).',
    durationMinutes: 12,
    prerequisites: ['js-13'],
    concepts: ['Promises', 'async و await', 'Fetch API'],
    relatedTerms: ['js-promise', 'js-async-await', 'js-fetch'],
    steps: [
      {
        id: 'j14-s1',
        title: 'لماذا نحتاج البرمجة غير المتزامنة؟',
        explanation: 'طلب البيانات من خادم يستغرق أجزاءً من الثانية أو ثواني. لو انتظرت الصفحة بشكل متزامن لتجمدت الأزرار والتمرير! الوعد Promise يمثل نتيجة ستصل مستقبلاً، وتتيح async/await انتظارها بأسلوب سطري واضح.',
        keyPoint: 'لا تنسَ await قبل fetch() وقبل response.json() لأن كليهما يُعيدان Promise!'
      }
    ],
    exampleCode: `async function loadTasks() {
  try {
    const response = await fetch('/api/tasks');
    if (!response.ok) {
      throw new Error('فشل جلب المهام');
    }
    const tasks = await response.json();
    console.log("عدد المهام المجلوبة:", tasks.length);
    console.log("أول مهمة:", tasks[0].title);
  } catch (err) {
    console.error("خطأ شبكة:", err.message);
  }
}

loadTasks();`,
    exampleLanguage: 'javascript',
    exampleLines: [
      {
        lineNumber: 3,
        code: "    const response = await fetch('/api/tasks');",
        title: 'انتظار استجابة الشبكة',
        summary: 'يرسل طلباً إلى /api/tasks وينتظر دون تجميد المتصفح حتى تصل الاستجابة.',
        tokens: [
          { token: 'await', role: 'كلمة انتظار', meaning: 'تنتظر اكتمال Promise داخل دالة async', termId: 'js-async-await' },
          { token: 'fetch', role: 'واجهة طلبات', meaning: 'تبدأ طلباً وتُعيد Promise', termId: 'js-fetch' }
        ],
        whyNameOrPattern: 'مغلّفة داخل try/catch لالتقاط انقطاع الاتصال أو أخطاء الخادم.',
        runtimeEffect: 'يحصل response على كائن الاستجابة ثم تُقرأ البيانات بـ response.json().',
        whatIfChanged: 'نسيان await يجعل response مجرد Promise معلق لا يملك دالة .json()!'
      }
    ],
    exercise: {
      title: 'اجلب بيانات المنتجات بـ async/await',
      prompt: 'اكتب دالة async تجلب البيانات من المسار المحلي المحاكى "/api/products" عبر await fetch(...) ثم await res.json() واطبع اسم أول منتج.',
      language: 'javascript',
      starterCode: `async function showProducts() {
  // اجلب /api/products وحوّلها لـ JSON واطبع أول عنصر
}
showProducts();`,
      solutionCode: `async function showProducts() {
  const res = await fetch('/api/products');
  const products = await res.json();
  console.log(products[0].name);
}
showProducts();`,
      hints: ['const res = await fetch("/api/products");', 'const products = await res.json(); ثم اطبع products[0].name.'],
      checks: [
        { id: 'c1', label: 'استخدام async و await و fetch', kind: 'regex_match', expected: 'async[\\s\\S]*await\\s+fetch', hint: 'استخدم async و await مع fetch.' },
        { id: 'c2', label: 'ظهور بيانات المنتج الأول في Console', kind: 'stdout_includes', expected: 'HTML', hint: 'اطبع products[0].name.' }
      ]
    },
    quiz: {
      id: 'q-js-14',
      type: 'find_bug',
      prompt: 'ما الخطأ الشائع في: const data = await fetch("/api/user"); console.log(data.name); ؟',
      options: [
        'نسيان خطوة await data.json() لتحويل جسم الاستجابة إلى كائن JS',
        'استخدام const بدل let',
        'كلمة await غير موجودة في JS',
        'يجب حذف المسار'
      ],
      correctAnswer: 'نسيان خطوة await data.json() لتحويل جسم الاستجابة إلى كائن JS',
      explanation: 'الدالة fetch تعيد كائن Response يحتوي على حالة الاستجابة، وتحتاج إلى await response.json() لقراءة محتوى JSON.',
      wrongFeedback: {
        'استخدام const بدل let': 'const سليمة تماماً.',
        'كلمة await غير موجودة في JS': 'موجودة رسمياً منذ ES2017.',
        'يجب حذف المسار': 'المسار ضروري لتحديد عنوان الطلب.'
      }
    }
  },
  {
    id: 'js-15',
    track: 'javascript',
    order: 15,
    unitTitle: 'الجودة واكتشاف الأخطاء',
    title: 'معالجة الأخطاء (try/catch) والتنقيح (Debugging)',
    subtitle: 'قراءة رسائل الأخطاء الإنجليزية بثقة ومنع انهيار التطبيق',
    objective: 'التقاط الأخطاء المتوقعة عبر try/catch واستخدام أدوات التتبع لاكتشاف سبب العطل سريعاً.',
    durationMinutes: 10,
    prerequisites: ['js-14'],
    concepts: ['try / catch', 'throw Error', 'Debugging', 'قراءة رسائل الخطأ'],
    relatedTerms: ['js-try-catch', 'js-console'],
    supportsStepTrace: true,
    steps: [
      {
        id: 'j15-s1',
        title: 'لا تخف من رسالة الخطأ الحمراء!',
        explanation: 'رسالة الخطأ صديقك الذي يدلك على السطر والسبب: ReferenceError يعني اسماً غير معرّف، TypeError يعني استخدام نوع خاطئ، SyntaxError يعني قوساً أو علامة ناقصة.',
        keyPoint: 'عند التعامل مع مدخلات غير موثوقة مثل JSON.parse، ضعها داخل try/catch مع قيمة بديلة آمنة.'
      }
    ],
    exampleCode: `function parseUserSettings(rawText) {
  try {
    return JSON.parse(rawText);
  } catch (err) {
    console.log("تنبيه آمن: تعذر قراءة الإعدادات، استُخدم الافتراضي");
    return { theme: "dark" };
  }
}

const ok = parseUserSettings('{"theme":"light"}');
const broken = parseUserSettings("{broken-json");
console.log(ok.theme, broken.theme);`,
    exampleLanguage: 'javascript',
    exampleLines: [
      {
        lineNumber: 2,
        code: '  try {',
        title: 'منطقة المحاولة المحمية',
        summary: 'تنفذ JSON.parse وإذا وقع خطأ يقفز التنفيذ فوراً لكتلة catch دون تحطيم التطبيق.',
        tokens: [{ token: 'try', role: 'حارس أخطاء', meaning: 'يلتقط الأخطاء داخل الكتلة ويحولها إلى catch', termId: 'js-try-catch' }],
        whyNameOrPattern: 'أساسي عند تحليل ملفات الاستيراد أو استجابات الشبكة.',
        runtimeEffect: 'يعود بكائن افتراضي سليم عند فشل القراءة.',
        whatIfChanged: 'بدونه يتوقف السكربت كله عند استدعاء parseUserSettings("{broken").'
      }
    ],
    exercise: {
      title: 'حماية تقسيم الأرقام بـ try/catch',
      prompt: 'اكتب دالة safeDivide(a, b): إذا كانت b === 0 ارمِ خطأ throw new Error("لا يمكن القسمة على صفر") والتقطه في try/catch ليطبع رسالة الخطأ دون انهيار.',
      language: 'javascript',
      starterCode: `function safeDivide(a, b) {
  // إذا b === 0 ارمِ Error، وإلا أرجع a / b
}

try {
  console.log(safeDivide(10, 0));
} catch (err) {
  console.log("تم التقاط الخطأ:", err.message);
}`,
      solutionCode: `function safeDivide(a, b) {
  if (b === 0) {
    throw new Error("لا يمكن القسمة على صفر");
  }
  return a / b;
}

try {
  console.log(safeDivide(10, 0));
} catch (err) {
  console.log("تم التقاط الخطأ:", err.message);
}`,
      hints: ['اكتب if (b === 0) throw new Error("لا يمكن القسمة على صفر");', 'أرجع return a / b; بعد الشرط.'],
      checks: [
        { id: 'c1', label: 'رمي Error عند القسمة على صفر', kind: 'regex_match', expected: 'throw\\s+new\\s+Error', hint: 'استخدم throw new Error(...).' },
        { id: 'c2', label: 'التقاط الرسالة في Console بأمان', kind: 'stdout_includes', expected: 'لا يمكن القسمة على صفر', hint: 'تأكد من طباعة رسالة الخطأ داخل catch.' }
      ]
    },
    quiz: {
      id: 'q-js-15',
      type: 'best_choice',
      prompt: 'ماذا يخبرك الخطأ "TypeError: items.filter is not a function" غالباً؟',
      options: [
        'أن المتغير items ليس مصفوفة (ربما كائن أو null أو نص)',
        'أن دالة filter حُذفت من المتصفح',
        'أن هناك قوساً ناقصاً',
        'أن اسم المتغير يحتوي على أرقام'
      ],
      correctAnswer: 'أن المتغير items ليس مصفوفة (ربما كائن أو null أو نص)',
      explanation: 'تظهر is not a function عندما تحاول استدعاء ميثود غير موجود على النوع الحالي للمتغير.',
      wrongFeedback: {
        'أن دالة filter حُذفت من المتصفح': 'filter دالة قياسية في كل المتصفحات.',
        'أن هناك قوساً ناقصاً': 'الأقواس الناقصة تسبب SyntaxError وليس TypeError.',
        'أن اسم المتغير يحتوي على أرقام': 'الأرقام مسموحة بعد الحرف الأول.'
      }
    }
  }
]

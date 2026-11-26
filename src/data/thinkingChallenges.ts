import type { ThinkingChallenge } from '@/types'

export const THINKING_CHALLENGES: ThinkingChallenge[] = [
  {
    id: 'think-delete-task',
    title: 'إنشاء زر لحذف مهمة محددة',
    track: 'javascript',
    problemStatement:
      'لدينا قائمة مهام تعرض في الواجهة. نريد عندما يضغط المستخدم على زر "حذف" بجانب مهمة معينة أن تختفي تلك المهمة فقط وتبقى بقية المهام.',
    analysisQuestions: [
      {
        question: '1. أين توجد بيانات المهام فعلياً وكيف نميز كل مهمة عن غيرها؟',
        options: [
          'في مصفوفة كائنات tasks، ونميز كل مهمة بمعرّف فريد id',
          'في نص HTML عشوائي دون معرفات',
          'في عنوان الصفحة title'
        ],
        correctIndex: 0,
        feedback: 'ممتاز! استخدام مصفوفة كائنات مع id فريد يمنع حذف مهمتين متشابهتين في الاسم بالخطأ.'
      },
      {
        question: '2. عند النقر على زر الحذف، هل يجب تعديل المصفوفة أم مجرد إخفاء الزر؟',
        options: [
          'تحديث المصفوفة باستبعاد المهمة المطلوبة فتتحدث الواجهة تبعاً لها',
          'إخفاء النص بـ CSS فقط',
          'مسح المصفوفة كلها'
        ],
        correctIndex: 0,
        feedback: 'البيانات هي مصدر الحقيقة؛ تعديلها يضمن تزامن العدد والإحصاءات والواجهة معاً.'
      }
    ],
    algorithmStepsCorrect: [
      'تحديد المعرّف الفريد (id) للمهمة التي ضغط المستخدم على زر حذفها',
      'تمرير هذا الـ id إلى دالة removeTask(id)',
      'تصفية مصفوفة tasks لإبقاء كل مهمة لا يساوي معرّفها id المطلوب',
      'تخزين المصفوفة الجديدة في الحالة التفاعلية لتحديث الواجهة تلقائياً'
    ],
    toolDecision: {
      prompt: 'ما الدالة الأنسب في JavaScript لتصفية المصفوفة وإبقاء باقي المهام بأمان؟',
      options: ['tasks.filter(t => t.id !== id)', 'tasks.pop()', 'tasks.map(t => t.id === id)'],
      correctIndex: 0,
      reason: 'لأن filter(t => t.id !== id) تُنشئ مصفوفة جديدة خالية من المهمة ذات المعرف id أيّاً كان موقعها في القائمة!'
    },
    starterCode: `let tasks = [\n  { id: 1, title: "قراءة الدرس" },\n  { id: 2, title: "حذف هذه المهمة" },\n  { id: 3, title: "مراجعة المشروع" }\n];\n\nfunction removeTask(id) {\n  // اكتب خطوة التصفية باستخدام filter لإزالة المهمة ذات id المحدد\n}\n\nremoveTask(2);\nconsole.log("المتبقي:", tasks.map(t => t.id));`,
    solutionCode: `let tasks = [\n  { id: 1, title: "قراءة الدرس" },\n  { id: 2, title: "حذف هذه المهمة" },\n  { id: 3, title: "مراجعة المشروع" }\n];\n\nfunction removeTask(id) {\n  tasks = tasks.filter(t => t.id !== id);\n}\n\nremoveTask(2);\nconsole.log("المتبقي:", tasks.map(t => t.id));`,
    checks: [
      { id: 'c1', label: 'استخدام filter مع !==', kind: 'regex_match', expected: '\\.filter\\(.*!==', hint: 'استخدم tasks = tasks.filter(t => t.id !== id);' },
      { id: 'c2', label: 'بقاء المعرفين 1 و 3 دون 2', kind: 'stdout_includes', expected: '3', hint: 'احذف 2 وأبقِ 1 و 3.' }
    ]
  },
  {
    id: 'think-filter-price',
    title: 'تصفية المنتجات ضمن ميزانية محددة',
    track: 'javascript',
    problemStatement:
      'يريد المستخدم إدخال حد أقصى للسعر، فتُعرض له المنتجات المناسبة لميزانيته فقط مع إضافة ضريبة 10% للعرض النهائي.',
    analysisQuestions: [
      {
        question: '1. ما العمليتان المنفصلتان في هذا الطلب؟',
        options: [
          'أولاً استبعاد المنتجات الأغلى من الحد (تصفية)، ثم حساب السعر مع الضريبة (تحويل)',
          'حذف المنتجات من قاعدة البيانات نهائياً',
          'ترتيب الأسماء أبجدياً فقط'
        ],
        correctIndex: 0,
        feedback: 'تقسيم المشكلة إلى خطوتين واضحتين (تصفية ثم تحويل) يجعل الحل سهلاً جداً!'
      }
    ],
    algorithmStepsCorrect: [
      'استقبال المصفوفة والحد الأقصى للسعر maxBudget',
      'تصفية المنتجات التي يقل سعرها أو يساوي maxBudget',
      'تحويل كل منتج ناجح لحساب السعر الجديد مع ضريبة 10%',
      'إرجاع القائمة النهائية وعرضها للمستخدم'
    ],
    toolDecision: {
      prompt: 'ما التسلسل الأنسب من دوال المصفوفات؟',
      options: ['filter() ثم map()', 'forEach() ثم pop()', 'find() فقط'],
      correctIndex: 0,
      reason: 'filter() تختار العناصر المناسبة للميزانية، و map() تحسب السعر الجديد لكل منها.'
    },
    starterCode: `const items = [\n  { name: "كتاب", price: 30 },\n  { name: "جهاز", price: 200 },\n  { name: "مذكرة", price: 20 }\n];\nfunction affordableWithTax(list, maxBudget) {\n  // اجمع filter ثم map\n}\nconsole.log(affordableWithTax(items, 50));`,
    solutionCode: `const items = [\n  { name: "كتاب", price: 30 },\n  { name: "جهاز", price: 200 },\n  { name: "مذكرة", price: 20 }\n];\nfunction affordableWithTax(list, maxBudget) {\n  return list\n    .filter(item => item.price <= maxBudget)\n    .map(item => ({ ...item, total: item.price * 1.1 }));\n}\nconsole.log(affordableWithTax(items, 50));`,
    checks: [
      { id: 'c1', label: 'استخدام filter ثم map', kind: 'regex_match', expected: '\\.filter\\([\\s\\S]*\\.map\\(', hint: 'استعمل filter ثم map.' },
      { id: 'c2', label: 'النتيجة تحتوي كتاب ومذكرة', kind: 'stdout_includes', expected: 'كتاب', hint: 'تأكد من إرجاع وطباعة العناصر المطابقة.' }
    ]
  },
  {
    id: 'think-cart-total',
    title: 'حساب المجموع الكلي لسلة التسوق',
    track: 'javascript',
    problemStatement:
      'كل منتج في السلة له سعر (price) وكمية (qty). نريد دالة تحسب المبلغ الإجمالي الصحيح وتعيد 0 إذا كانت السلة فارغة.',
    analysisQuestions: [
      {
        question: '1. ما المدخلات وما نوع المخرج المتوقع من هذه الدالة؟',
        options: [
          'المدخل مصفوفة كائنات السلة، والمخرج رقم واحد يمثل المجموع (0 إذا فرغت)',
          'المدخل نص والمخرج مصفوفة',
          'لا توجد مدخلات'
        ],
        correctIndex: 0,
        feedback: 'تحديد نوع المدخل والمخرج (Input/Output) هو الخطوة الأولى لأي خوارزمية ناجحة.'
      }
    ],
    algorithmStepsCorrect: [
      'تهيئة متغير المجموع التراكمي بالقيمة 0',
      'المرور على كل منتج في مصفوفة السلة',
      'ضرب السعر × الكمية وإضافته للمجموع التراكمي',
      'إرجاع المجموع النهائي بعد انتهاء كل العناصر'
    ],
    toolDecision: {
      prompt: 'أي دالة مصفوفة تختزل العناصر إلى رقم واحد نهائي؟',
      options: ['cart.reduce((sum, item) => sum + item.price * item.qty, 0)', 'cart.filter(...)', 'cart.find(...)'],
      correctIndex: 0,
      reason: 'reduce مصممة لدمج كل عناصر المصفوفة في قيمة واحدة مع نقطة بداية آمنة 0.'
    },
    starterCode: `const cart = [\n  { name: "قلم", price: 5, qty: 3 },\n  { name: "دفتر", price: 20, qty: 2 }\n];\nfunction calcTotal(items) {\n  // احسب (price * qty) لكل عنصر باستخدام reduce\n}\nconsole.log("المجموع:", calcTotal(cart));`,
    solutionCode: `const cart = [\n  { name: "قلم", price: 5, qty: 3 },\n  { name: "دفتر", price: 20, qty: 2 }\n];\nfunction calcTotal(items) {\n  return items.reduce((sum, item) => sum + item.price * item.qty, 0);\n}\nconsole.log("المجموع:", calcTotal(cart));`,
    checks: [
      { id: 'c1', label: 'استخدام reduce()', kind: 'regex_match', expected: '\\.reduce\\(', hint: 'استخدم items.reduce(..., 0).' },
      { id: 'c2', label: 'طباعة المجموع الصحيح 55', kind: 'stdout_includes', expected: '55', hint: '5*3 + 20*2 = 55.' }
    ]
  },
  {
    id: 'think-live-search',
    title: 'البحث الفوري غير الحساس لحالة الأحرف والمسافات',
    track: 'javascript',
    problemStatement:
      'عندما يكتب المستخدم "  vue  " في مربع البحث، نريد أن تظهر النتيجة "Vue 3" رغم وجود مسافات زائدة واختلاف الحرف الكبير.',
    analysisQuestions: [
      {
        question: '1. لماذا تفشل المقارنة المباشرة item.includes(query) في كثير من الأحيان؟',
        options: [
          'لأن المسافات الزائدة واختلاف الأحرف الكبيرة/الصغيرة تمنع التطابق',
          'لأن includes لا تعمل مع النصوص',
          'لأن المتصفح يحذف المسافات تلقائياً'
        ],
        correctIndex: 0,
        feedback: 'تطبيع النص (Normalization) بـ trim() و toLowerCase() يحل هذه المشكلة الشائعة.'
      }
    ],
    algorithmStepsCorrect: [
      'تنظيف نص البحث عبر إزالة المسافات trim() وتحويله لحروف صغيرة toLowerCase()',
      'إذا كان نص البحث فارغاً، إعادة القائمة كاملة',
      'وإلا تصفية القائمة بتحويل كل عنوان لحروف صغيرة وفحص includes()'
    ],
    toolDecision: {
      prompt: 'ما التركيبة النظيفة لتطبيع كلمة البحث؟',
      options: ['query.trim().toLowerCase()', 'query.push()', 'query.split()'],
      correctIndex: 0,
      reason: 'trim() تزيل المسافات من الأطراف و toLowerCase() توحد حالة الأحرف.'
    },
    starterCode: `const courses = ["HTML5 Basics", "CSS Grid", "Vue 3 Guide"];\nfunction searchCourses(list, rawQuery) {\n  // طبّع rawQuery بـ trim().toLowerCase() وصفّ القائمة بـ filter\n}\nconsole.log(searchCourses(courses, "  vue  "));`,
    solutionCode: `const courses = ["HTML5 Basics", "CSS Grid", "Vue 3 Guide"];\nfunction searchCourses(list, rawQuery) {\n  const q = rawQuery.trim().toLowerCase();\n  if (!q) return list;\n  return list.filter(title => title.toLowerCase().includes(q));\n}\nconsole.log(searchCourses(courses, "  vue  "));`,
    checks: [
      { id: 'c1', label: 'استخدام trim و toLowerCase', kind: 'regex_match', expected: 'trim\\(\\)[\\s\\S]*toLowerCase\\(\\)', hint: 'استعمل trim().toLowerCase().' },
      { id: 'c2', label: 'العثور على Vue 3 Guide', kind: 'stdout_includes', expected: 'Vue 3 Guide', hint: 'اطبع النتيجة المتضمنة Vue 3 Guide.' }
    ]
  }
]

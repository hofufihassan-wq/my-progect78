import type { ProjectDefinition } from '@/types'

export const ALL_PROJECTS: ProjectDefinition[] = [
  {
    id: 'task-manager-18',
    title: 'مشروع إدارة المهام المتكامل (18 محطة)',
    subtitle: 'رحلة متصلة من صفحة HTML بسيطة إلى تطبيق Vue 3 مقسّم لمكونات احترافية',
    level: 'مشروع نهائي',
    techs: ['html', 'css', 'javascript', 'vue'],
    description:
      'في هذا المشروع الرئيسي تبني تطبيق إدارة مهام حقيقياً على 18 محطة متدرجة؛ في كل محطة تفهم لماذا احتجنا المفهوم البرمجي وكيف تطوّر التطبيق من المرحلة السابقة، مع معاينة حية وفحص سلوكي واختبار شرح الكود لنفسك.',
    stages: [
      {
        id: 'tm-1',
        order: 1,
        title: '1. إنشاء واجهة HTML الأساسية',
        conceptFocus: 'العناصر الدلالية والهيكل',
        whyHere: 'نحتاج أولاً لبناء الهيكل الدلالي الذي سيحمل عنوان التطبيق وقائمة المهام.',
        projectBenefit: 'يمنح التطبيق هيكلاً واضحاً وقابلاً للوصول قبل التلوين أو البرمجة.',
        language: 'html',
        previousSummary: 'نقطة البداية من الصفر.',
        starterCode: `<main id="app-shell">\n  <h1>مدير مهامي</h1>\n  <!-- أضف قائمة ul بها مهمة مبدئية li -->\n</main>`,
        referenceCode: `<main id="app-shell">\n  <header><h1>مدير مهامي</h1></header>\n  <ul id="task-list">\n    <li>تعلّم أساسيات HTML</li>\n    <li>بناء واجهة منظمة</li>\n  </ul>\n</main>`,
        hints: ['أضف وسم <ul> وبداخله عنصر <li> واحد على الأقل.'],
        checks: [
          { id: 'c1', label: 'وجود عنوان <h1>', kind: 'dom_exists', target: 'h1', hint: 'أبقِ <h1>.' },
          { id: 'c2', label: 'وجود قائمة <ul> وعنصر <li>', kind: 'dom_exists', target: 'li', hint: 'أضف <ul> وبداخلها <li>.' }
        ],
        selfExplainPrompt: 'لماذا بدأنا بوسم <main> و<ul> بدل وضع المهام داخل <div> مبعثرة؟'
      },
      {
        id: 'tm-2',
        order: 2,
        title: '2. تنسيق الواجهة باستخدام CSS',
        conceptFocus: 'Box Model و Flexbox والحواف',
        whyHere: 'العناصر الأولية متزاحمة؛ نحتاج حاوية داكنة مريحة وتباعداً نظيفاً.',
        projectBenefit: 'يحوّل الهيكل الخام إلى بطاقة عصرية واضحة ومريحة للعين.',
        language: 'html',
        previousSummary: 'تم بناء الهيكل الدلالي <h1> و <ul>.',
        starterCode: `<style>\n  .task-app { max-width: 460px; margin: 0 auto; padding: 20px; border-radius: 16px; background: #171c27; border: 1px solid rgba(255,255,255,0.1); }\n  /* أضف تنسيق .task-item بالزوايا والحشو */\n</style>\n<main class="task-app">\n  <h2>مدير مهامي</h2>\n  <ul style="list-style:none;padding:0;display:grid;gap:8px;">\n    <li class="task-item">تصميم البطاقة بـ CSS</li>\n  </ul>\n</main>`,
        referenceCode: `<style>\n  .task-app { max-width: 460px; margin: 0 auto; padding: 20px; border-radius: 16px; background: #171c27; border: 1px solid rgba(255,255,255,0.12); }\n  .task-item { padding: 12px 14px; border-radius: 10px; background: #202633; border: 1px solid rgba(98,217,232,0.25); }\n</style>\n<main class="task-app">\n  <h2>مدير مهامي</h2>\n  <ul style="list-style:none;padding:0;display:grid;gap:8px;">\n    <li class="task-item">تصميم البطاقة بـ CSS</li>\n  </ul>\n</main>`,
        hints: ['أضف قاعدة .task-item { padding: 12px; border-radius: 10px; background: #202633; }.'],
        checks: [
          { id: 'c1', label: 'وجود تنسيق .task-item', kind: 'regex_match', expected: '\\.task-item\\s*\\{', hint: 'أضف تنسيق .task-item في <style>.' },
          { id: 'c2', label: 'ظهور القائمة المنسقة', kind: 'dom_exists', target: '.task-item', hint: 'أبقِ العنصر بـ class="task-item".' }
        ],
        selfExplainPrompt: 'كيف ساعد padding و border-radius في تحسين قراءة المهام؟'
      },
      {
        id: 'tm-3',
        order: 3,
        title: '3. إنشاء حقل إدخال وزر إضافة',
        conceptFocus: 'النماذج <form> و <input> و <button>',
        whyHere: 'المستخدم يحتاج مكاناً يكتب فيه مهمته الجديدة ويرسلها.',
        projectBenefit: 'يجهّز نقطة الإدخال التفاعلية في أعلى مدير المهام.',
        language: 'html',
        previousSummary: 'أصبحت البطاقة منسقة ومرتبة.',
        starterCode: `<main style="max-width:460px;margin:0 auto;padding:18px;background:#171c27;border-radius:16px;">\n  <h2>مدير مهامي</h2>\n  <!-- أضف form يحتوي input#taskInput و button للإضافة -->\n</main>`,
        referenceCode: `<main style="max-width:460px;margin:0 auto;padding:18px;background:#171c27;border-radius:16px;">\n  <h2>مدير مهامي</h2>\n  <form id="taskForm" style="display:flex;gap:8px;">\n    <input id="taskInput" type="text" required placeholder="اكتب مهمة جديدة..." style="flex:1;padding:10px;border-radius:8px;background:#0d111a;color:#fff;border:1px solid #334155;" />\n    <button type="submit" style="padding:10px 16px;border-radius:8px;background:#568bff;color:#090c14;border:none;font-weight:700;">إضافة</button>\n  </form>\n</main>`,
        hints: ['أضف <form> بداخله <input id="taskInput" required /> و <button type="submit">إضافة</button>.'],
        checks: [
          { id: 'c1', label: 'وجود <form>', kind: 'dom_exists', target: 'form', hint: 'أضف <form>.' },
          { id: 'c2', label: 'وجود <input> و <button>', kind: 'dom_exists', target: 'input', hint: 'أضف <input> و <button>.' }
        ],
        selfExplainPrompt: 'لماذا نضع الحقل والزر داخل <form> بدل استخدام div؟'
      },
      {
        id: 'tm-4',
        order: 4,
        title: '4. استقبال المدخلات ومنع التحديث التلقائي',
        conceptFocus: 'Events و preventDefault()',
        whyHere: 'نريد قراءة ما كتبه المستخدم عند الإرسال دون إعادة تحميل الصفحة.',
        projectBenefit: 'يربط الواجهة بأول تفاعل برمجي حقيقي في JavaScript.',
        language: 'html',
        previousSummary: 'لدينا نموذج الإدخال جاهز في HTML.',
        starterCode: `<form id="taskForm">\n  <input id="taskInput" value="مراجعة JS" />\n  <button type="submit">إضافة</button>\n</form>\n<p id="preview"></p>\n<script>\n  const form = document.getElementById('taskForm');\n  const input = document.getElementById('taskInput');\n  const preview = document.getElementById('preview');\n  // اربط حدث submit مع preventDefault واقرأ input.value إلى preview\n</script>`,
        referenceCode: `<form id="taskForm">\n  <input id="taskInput" value="مراجعة JS" />\n  <button type="submit">إضافة</button>\n</form>\n<p id="preview"></p>\n<script>\n  const form = document.getElementById('taskForm');\n  const input = document.getElementById('taskInput');\n  const preview = document.getElementById('preview');\n  form.addEventListener('submit', (e) => {\n    e.preventDefault();\n    preview.textContent = input.value.trim();\n  });\n  preview.textContent = input.value.trim();\n</script>`,
        hints: ['استخدم form.addEventListener("submit", (e) => { e.preventDefault(); ... }).'],
        checks: [
          { id: 'c1', label: 'استخدام addEventListener و preventDefault', kind: 'regex_match', expected: 'preventDefault\\(\\)', hint: 'أضف e.preventDefault().' },
          { id: 'c2', label: 'قراءة قيمة الإدخال في الواجهة', kind: 'dom_text', target: '#preview', expected: 'مراجعة JS', hint: 'اعرض input.value في #preview.' }
        ],
        selfExplainPrompt: 'ماذا يحدث للتطبيق إذا نسينا e.preventDefault() عند إرسال النموذج؟'
      },
      {
        id: 'tm-5',
        order: 5,
        title: '5. إنشاء مصفوفة المهام المهيكلة',
        conceptFocus: 'Arrays و Objects',
        whyHere: 'تخزين المهام كنصوص داخل DOM فقط يصعّب البحث والحساب والحذف؛ نحتاج مصدر بيانات منظم.',
        projectBenefit: 'كل مهمة تملك id فريداً وعنواناً وحالة done داخل مصفوفة.',
        language: 'javascript',
        previousSummary: 'تمت قراءة المدخل بنجاح.',
        starterCode: `// أنشئ مصفوفة tasks تحتوي مهمتين ككائنات { id, title, done }\nconst tasks = [];\nconsole.log("عدد المهام:", tasks.length);`,
        referenceCode: `const tasks = [\n  { id: 1, title: "إعداد بنية المهام", done: true },\n  { id: 2, title: "إضافة دالة الحذف", done: false }\n];\nconsole.log("عدد المهام:", tasks.length);`,
        hints: ['ضع كائنين على الأقل داخل const tasks = [ { id: 1, title: "...", done: false }, ... ];'],
        checks: [
          { id: 'c1', label: 'وجود مصفوفة كائنات تحتوي title و id', kind: 'regex_match', expected: 'id\\s*:.*title\\s*:', hint: 'أضف id و title داخل كائنات tasks.' },
          { id: 'c2', label: 'المصفوفة غير فارغة', kind: 'stdout_includes', expected: '2', hint: 'أضف مهمتين ليطبع العدد 2.' }
        ],
        selfExplainPrompt: 'لماذا نعطي كل مهمة id فريداً بدلاً من الاعتماد على نص العنوان فقط؟'
      },
      {
        id: 'tm-6',
        order: 6,
        title: '6. إضافة مهمة جديدة باستخدام push()',
        conceptFocus: 'Array.prototype.push()',
        whyHere: 'نحتاج دالة تضيف مهمة جديدة بصياغة موحدة إلى نهاية المصفوفة.',
        projectBenefit: 'توحيد منطق الإضافة مع منع إضافة نصوص فارغة.',
        language: 'javascript',
        previousSummary: 'لدينا مصفوفة المهام المهيكلة.',
        starterCode: `const tasks = [{ id: 1, title: "مهمة أولى", done: false }];\nfunction addTask(title) {\n  // إذا كان title فارغاً أرجع، وإلا أضف كائناً عبر tasks.push(...)\n}\naddTask("مهمة ثانية");\nconsole.log(tasks.length, tasks[1]?.title);`,
        referenceCode: `const tasks = [{ id: 1, title: "مهمة أولى", done: false }];\nfunction addTask(title) {\n  const clean = title.trim();\n  if (!clean) return;\n  tasks.push({ id: Date.now(), title: clean, done: false });\n}\naddTask("مهمة ثانية");\nconsole.log(tasks.length, tasks[1]?.title);`,
        hints: ['استخدم tasks.push({ id: 2, title: title.trim(), done: false }); داخل addTask.'],
        checks: [
          { id: 'c1', label: 'استخدام push()', kind: 'regex_match', expected: '\\.push\\(', hint: 'استدعِ tasks.push().' },
          { id: 'c2', label: 'إضافة مهمة ثانية وظهورها في Console', kind: 'stdout_includes', expected: 'مهمة ثانية', hint: 'تأكد من طباعة عنوان المهمة المضافة.' }
        ],
        selfExplainPrompt: 'لماذا نتحقق من title.trim() قبل استدعاء push()؟'
      },
      {
        id: 'tm-7',
        order: 7,
        title: '7. حذف مهمة محددة باستخدام filter()',
        conceptFocus: 'Array.prototype.filter()',
        whyHere: 'عند ضغط زر الحذف، نريد استبعاد المهمة ذات المعرف المطلوب فقط وإبقاء البقية.',
        projectBenefit: 'حذف آمن ونقي لا يُفسد ترتيب الفهارس.',
        language: 'javascript',
        previousSummary: 'أصبحت الإضافة تعمل عبر push().',
        starterCode: `let tasks = [\n  { id: 1, title: "تصميم", done: false },\n  { id: 2, title: "اختبار", done: false }\n];\nfunction removeTask(id) {\n  // حدّث tasks باستخدام filter لإزالة المهمة التي يطابق معرّفها id\n}\nremoveTask(1);\nconsole.log("المتبقي:", tasks.length, tasks[0]?.title);`,
        referenceCode: `let tasks = [\n  { id: 1, title: "تصميم", done: false },\n  { id: 2, title: "اختبار", done: false }\n];\nfunction removeTask(id) {\n  tasks = tasks.filter(t => t.id !== id);\n}\nremoveTask(1);\nconsole.log("المتبقي:", tasks.length, tasks[0]?.title);`,
        hints: ['اكتب tasks = tasks.filter(t => t.id !== id);'],
        checks: [
          { id: 'c1', label: 'استخدام filter للحذف عبر !==', kind: 'regex_match', expected: '\\.filter\\(.*!==', hint: 'احتفظ بالعناصر التي t.id !== id.' },
          { id: 'c2', label: 'بقاء مهمة اختبار فقط', kind: 'stdout_includes', expected: 'اختبار', hint: 'تأكد من حذف id: 1 وبقاء id: 2.' }
        ],
        selfExplainPrompt: 'لماذا استخدمنا t.id !== id وليس === داخل filter؟'
      },
      {
        id: 'tm-8',
        order: 8,
        title: '8. تعديل عنوان مهمة موجودة',
        conceptFocus: 'map() و Spread Operator',
        whyHere: 'المستخدم أحياناً يخطئ في كتابة عنوان المهمة ويحتاج تعديله دون حذف المهمة.',
        projectBenefit: 'تحديث عنوان المهمة المستهدفة مع بقاء باقي المهام كما هي.',
        language: 'javascript',
        previousSummary: 'تم تنفيذ الإضافة والحذف.',
        starterCode: `let tasks = [{ id: 1, title: "عنوان قديم", done: false }];\nfunction editTask(id, newTitle) {\n  // استخدم map لتحديث title عند مطابقة id\n}\neditTask(1, "عنوان محدث");\nconsole.log(tasks[0].title);`,
        referenceCode: `let tasks = [{ id: 1, title: "عنوان قديم", done: false }];\nfunction editTask(id, newTitle) {\n  tasks = tasks.map(t => t.id === id ? { ...t, title: newTitle } : t);\n}\neditTask(1, "عنوان محدث");\nconsole.log(tasks[0].title);`,
        hints: ['tasks = tasks.map(t => t.id === id ? { ...t, title: newTitle } : t);'],
        checks: [
          { id: 'c1', label: 'استخدام map() في التعديل', kind: 'regex_match', expected: '\\.map\\(', hint: 'استخدم tasks.map().' },
          { id: 'c2', label: 'طباعة العنوان المحدث', kind: 'stdout_includes', expected: 'عنوان محدث', hint: 'تحقق من تحديث عنوان المهمة 1.' }
        ],
        selfExplainPrompt: 'كيف يفيدنا { ...t, title: newTitle } عند تعديل عنصر واحد داخل المصفوفة؟'
      },
      {
        id: 'tm-9',
        order: 9,
        title: '9. البحث عن مهمة (find و filter)',
        conceptFocus: 'find() للمهمة الفردية و filter() للبحث النصي',
        whyHere: 'مع كثرة المهام، يحتاج المستخدم للبحث بكلمة مفتاحية أو جلب مهمة برقمها.',
        projectBenefit: 'يعزل المهام المطابقة لبحث المستخدم لحظياً.',
        language: 'javascript',
        previousSummary: 'تم دعم إضافة وحذف وتعديل المهام.',
        starterCode: `const tasks = [\n  { id: 10, title: "تعلّم JavaScript" },\n  { id: 11, title: "بناء واجهة CSS" }\n];\nconst search = "JavaScript";\n// ابحث بـ filter عن المهام التي يحوي عنوانها كلمة search، وبـ find عن id === 11\n`,
        referenceCode: `const tasks = [\n  { id: 10, title: "تعلّم JavaScript" },\n  { id: 11, title: "بناء واجهة CSS" }\n];\nconst search = "JavaScript";\nconst matching = tasks.filter(t => t.title.includes(search));\nconst byId = tasks.find(t => t.id === 11);\nconsole.log("مطابق:", matching[0].title, "| بالمعرف:", byId.title);`,
        hints: ['tasks.filter(t => t.title.includes(search))', 'tasks.find(t => t.id === 11)'],
        checks: [
          { id: 'c1', label: 'استخدام filter و find', kind: 'regex_match', expected: '\\.filter\\([\\s\\S]*\\.find\\(', hint: 'استعمل filter للبحث النصي و find للمعرف.' },
          { id: 'c2', label: 'ظهور النتيجة في Console', kind: 'stdout_includes', expected: 'JavaScript', hint: 'اطبع النتائج عبر console.log.' }
        ],
        selfExplainPrompt: 'متى نختار find ومتى نختار filter في البحث؟'
      },
      {
        id: 'tm-10',
        order: 10,
        title: '10. تغيير حالة المهمة (Toggle done)',
        conceptFocus: 'عكس القيمة المنطقية !done',
        whyHere: 'نحتاج لتبديل حالة المهمة بين مكتملة وغير مكتملة بنقرة واحدة.',
        projectBenefit: 'يجعل الإنجاز تفاعلياً ويعكس التغيير فوراً في الواجهة.',
        language: 'javascript',
        previousSummary: 'أصبح البحث عن المهام جاهزاً.',
        starterCode: `let tasks = [{ id: 1, title: "مراجعة", done: false }];\nfunction toggleTask(id) {\n  // اقلب قيمة done للمهمة المطابقة\n}\ntoggleTask(1);\nconsole.log("حالة المهمة:", tasks[0].done);`,
        referenceCode: `let tasks = [{ id: 1, title: "مراجعة", done: false }];\nfunction toggleTask(id) {\n  tasks = tasks.map(t => t.id === id ? { ...t, done: !t.done } : t);\n}\ntoggleTask(1);\nconsole.log("حالة المهمة:", tasks[0].done);`,
        hints: ['استخدم { ...t, done: !t.done } للمهمة المطابقة.'],
        checks: [
          { id: 'c1', label: 'تحول الحالة إلى true في Console', kind: 'stdout_includes', expected: 'true', hint: 'بدّل done إلى !t.done واطبعها.' }
        ],
        selfExplainPrompt: 'لماذا نستخدم !t.done بدل كتابة true دائماً؟'
      },
      {
        id: 'tm-11',
        order: 11,
        title: '11. تصفية المهام حسب الحالة (الكل / النشطة / المكتملة)',
        conceptFocus: 'تبديل الفلترة دون حذف البيانات الأصلية',
        whyHere: 'المستخدم يريد رؤية المهام المتبقية فقط دون فقدان سجل المهام المنجزة.',
        projectBenefit: 'يعرض قائمة مشتقة من المصفوفة الأصلية حسب التبويب المختار.',
        language: 'javascript',
        previousSummary: 'المهام تدعم التبديل بين مكتمل ونشط.',
        starterCode: `const tasks = [\n  { id: 1, title: "A", done: true },\n  { id: 2, title: "B", done: false }\n];\nfunction getVisibleTasks(filterMode) {\n  // أرجع الكل لـ 'all'، أو done لـ 'completed'، أو !done لـ 'active'\n}\nconsole.log("النشطة:", getVisibleTasks('active').length);`,
        referenceCode: `const tasks = [\n  { id: 1, title: "A", done: true },\n  { id: 2, title: "B", done: false }\n];\nfunction getVisibleTasks(filterMode) {\n  if (filterMode === 'completed') return tasks.filter(t => t.done);\n  if (filterMode === 'active') return tasks.filter(t => !t.done);\n  return tasks;\n}\nconsole.log("النشطة:", getVisibleTasks('active').length);`,
        hints: ['استخدم if (filterMode === "active") return tasks.filter(t => !t.done);'],
        checks: [
          { id: 'c1', label: 'إرجاع 1 للمهام النشطة', kind: 'stdout_includes', expected: '1', hint: 'أرجع المصفوفة المصفاة للمهام النشطة.' }
        ],
        selfExplainPrompt: 'لماذا ننشئ قائمة عرض مصفّاة بدل حذف المهام المكتملة من tasks الأصلية؟'
      },
      {
        id: 'tm-12',
        order: 12,
        title: '12. حساب عدد المهام ونسبة الإنجاز',
        conceptFocus: 'إحصاءات مشتقة بـ filter و reduce',
        whyHere: 'عرض شريط تقدم واضح يحفز المتعلم والمستخدم على إكمال الباقي.',
        projectBenefit: 'حسابات دقيقة مرتبطة تلقائياً بالبيانات الحقيقية.',
        language: 'javascript',
        previousSummary: 'الفلاتر تعرض الحالات الثلاث بوضوح.',
        starterCode: `const tasks = [{ done: true }, { done: true }, { done: false }, { done: false }];\n// احسب doneCount و percent وأطبعهما (يجب طباعة 50)\n`,
        referenceCode: `const tasks = [{ done: true }, { done: true }, { done: false }, { done: false }];\nconst doneCount = tasks.filter(t => t.done).length;\nconst percent = tasks.length ? Math.round((doneCount / tasks.length) * 100) : 0;\nconsole.log("المكتمل:", doneCount, "| النسبة:", percent + "%");`,
        hints: ['doneCount = tasks.filter(t => t.done).length', 'تحقق من tasks.length قبل القسمة لتجنب القسمة على صفر!'],
        checks: [
          { id: 'c1', label: 'طباعة النسبة الصحيحة 50%', kind: 'stdout_includes', expected: '50', hint: 'احسب (doneCount / tasks.length) * 100.' }
        ],
        selfExplainPrompt: 'لماذا نتحقق أن tasks.length > 0 قبل حساب النسبة المئوية؟'
      },
      {
        id: 'tm-13',
        order: 13,
        title: '13. ترتيب المهام حسب الحالة والأولوية',
        conceptFocus: 'نسخ المصفوفة قبل sort()',
        whyHere: 'دالة sort() تعدل المصفوفة في مكانها! نسخها أولاً بـ [...tasks] يحمي الأصل.',
        projectBenefit: 'تضع المهام غير المكتملة في الأعلى ليركز المستخدم عليها.',
        language: 'javascript',
        previousSummary: 'تم حساب الإحصاءات والنسبة.',
        starterCode: `const tasks = [\n  { title: "منجزة", done: true, priority: 1 },\n  { title: "عاجلة", done: false, priority: 3 }\n];\n// رتب نسخة من tasks بحيث غير المكتمل أولاً ثم الأعلى أولوية\n`,
        referenceCode: `const tasks = [\n  { title: "منجزة", done: true, priority: 1 },\n  { title: "عاجلة", done: false, priority: 3 }\n];\nconst sorted = [...tasks].sort((a, b) => Number(a.done) - Number(b.done) || b.priority - a.priority);\nconsole.log("الأولى:", sorted[0].title);`,
        hints: ['استخدم [...tasks].sort(...) حتى لا تعدل tasks الأصلية.'],
        checks: [
          { id: 'c1', label: 'نسخ المصفوفة قبل الفرز', kind: 'regex_match', expected: '\\[\\.\\.\\.tasks\\]\\.sort', hint: 'اكتب [...tasks].sort(...).' },
          { id: 'c2', label: 'تصدر المهمة العاجلة غير المكتملة', kind: 'stdout_includes', expected: 'عاجلة', hint: 'اطبع sorted[0].title.' }
        ],
        selfExplainPrompt: 'ما الخطورة إذا استدعينا tasks.sort() مباشرة دون [...tasks]؟'
      },
      {
        id: 'tm-14',
        order: 14,
        title: '14. حفظ المهام في localStorage واستعادتها بأمان',
        conceptFocus: 'JSON.stringify + JSON.parse + try/catch',
        whyHere: 'بدون حفظ محلي ستضيع كل مهام المستخدم بمجرد تحديث المتصفح!',
        projectBenefit: 'استمرار البيانات بين الجلسات مع حماية من البيانات التالفة.',
        language: 'javascript',
        previousSummary: 'تم فرز المهام وتنسيق إحصاءاتها.',
        starterCode: `const KEY = 'tm_tasks_v1';\nfunction saveTasks(list) {\n  // احفظ عبر JSON.stringify\n}\nfunction loadTasks() {\n  // اقرأ واستعد عبر JSON.parse داخل try/catch\n}\nsaveTasks([{ id: 1, title: "مهمة محفوظة" }]);\nconsole.log(loadTasks()[0].title);`,
        referenceCode: `const KEY = 'tm_tasks_v1';\nfunction saveTasks(list) {\n  localStorage.setItem(KEY, JSON.stringify(list));\n}\nfunction loadTasks() {\n  try {\n    const raw = localStorage.getItem(KEY);\n    return raw ? JSON.parse(raw) : [];\n  } catch {\n    return [];\n  }\n}\nsaveTasks([{ id: 1, title: "مهمة محفوظة" }]);\nconsole.log(loadTasks()[0].title);`,
        hints: ['استخدم localStorage.setItem(KEY, JSON.stringify(list)) و try { JSON.parse(...) } catch { return [] }.'],
        checks: [
          { id: 'c1', label: 'استخدام try/catch مع JSON', kind: 'regex_match', expected: 'try[\\s\\S]*JSON\\.parse', hint: 'غلّف JSON.parse بـ try/catch.' },
          { id: 'c2', label: 'استرجاع المهمة المحفوظة', kind: 'stdout_includes', expected: 'مهمة محفوظة', hint: 'اطبع العنوان المسترجع.' }
        ],
        selfExplainPrompt: 'ماذا يفعل التطبيق إذا وجد نصاً تالفاً غير صالح للـ JSON في localStorage؟'
      },
      {
        id: 'tm-15',
        order: 15,
        title: '15. تحويل التطبيق إلى Vue 3 (ref + v-model + v-for)',
        conceptFocus: 'البرمجة التصريحية التفاعلية في Vue 3',
        whyHere: 'استبدال تحديث DOM اليدوي بقالب Vue تفاعلي أنظف وأقل عرضة للأخطاء.',
        projectBenefit: 'الواجهة تتحدث تلقائياً بمجرد تعديل tasks.value!',
        language: 'vue',
        previousSummary: 'التطبيق يعمل كاملاً في JS التقليدية مع الحفظ.',
        starterCode: `<template>\n  <div class="tm">\n    <form @submit.prevent="addTask">\n      <input v-model.trim="newTitle" placeholder="مهمة جديدة..." />\n      <button type="submit">إضافة</button>\n    </form>\n    <ul>\n      <!-- اعرض tasks بـ v-for و :key -->\n    </ul>\n  </div>\n</template>\n<script setup>\nimport { ref } from 'vue'\nconst newTitle = ref('')\nconst tasks = ref([{ id: 1, title: 'أول مهمة في Vue', done: false }])\nfunction addTask() {\n  if (!newTitle.value) return\n  tasks.value.push({ id: Date.now(), title: newTitle.value, done: false })\n  newTitle.value = ''\n}\n</script>`,
        referenceCode: `<template>\n  <div class="tm">\n    <form @submit.prevent="addTask">\n      <input v-model.trim="newTitle" placeholder="مهمة جديدة..." />\n      <button type="submit">إضافة</button>\n    </form>\n    <ul>\n      <li v-for="t in tasks" :key="t.id">{{ t.title }}</li>\n    </ul>\n  </div>\n</template>\n<script setup>\nimport { ref } from 'vue'\nconst newTitle = ref('')\nconst tasks = ref([{ id: 1, title: 'أول مهمة في Vue', done: false }])\nfunction addTask() {\n  if (!newTitle.value) return\n  tasks.value.push({ id: Date.now(), title: newTitle.value, done: false })\n  newTitle.value = ''\n}\n</script>`,
        hints: ['أضف <li v-for="t in tasks" :key="t.id">{{ t.title }}</li> داخل <ul>.'],
        checks: [
          { id: 'c1', label: 'استخدام v-for مع :key', kind: 'regex_match', expected: 'v-for[\\s\\S]*:key', hint: 'اربط القائمة بـ v-for و :key.' },
          { id: 'c2', label: 'عرض المهام التفاعلية', kind: 'vue_reactive', expected: 'أول مهمة في Vue', hint: 'اعرض {{ t.title }}.' }
        ],
        selfExplainPrompt: 'ما الذي اختفى من الكود عند انتقالنا من JS التقليدية إلى Vue 3؟'
      },
      {
        id: 'tm-16',
        order: 16,
        title: '16. تقسيم التطبيق إلى Components مستقلة',
        conceptFocus: 'هيكلة المكونات وإعادة الاستخدام',
        whyHere: 'ترك النموذج والإحصاءات وبطاقة المهمة في مكون واحد ضخم يصعّب تطويرها.',
        projectBenefit: 'تقسيم المسؤوليات إلى TaskItem و TaskStats لتبسيط الصيانة.',
        language: 'vue',
        previousSummary: 'المشروع يعمل في مكون Vue واحد.',
        starterCode: `<template>\n  <div class="tm">\n    <h4>مدير المهام المقسم لمكونات:</h4>\n    <TaskSummary :total="tasks.length" />\n    <TaskItem v-for="t in tasks" :key="t.id" :title="t.title" />\n  </div>\n</template>\n<script setup>\nimport { ref, defineComponent, h } from 'vue'\nconst tasks = ref([{ id: 1, title: 'فصل المكونات' }])\nconst TaskSummary = defineComponent({ props: { total: Number }, setup: (p) => () => h('p', 'الإجمالي: ' + p.total) })\nconst TaskItem = defineComponent({ props: { title: String }, setup: (p) => () => h('div', '• ' + p.title) })\n</script>`,
        referenceCode: `<template>\n  <div class="tm">\n    <h4>مدير المهام المقسم لمكونات:</h4>\n    <TaskSummary :total="tasks.length" />\n    <TaskItem v-for="t in tasks" :key="t.id" :title="t.title" />\n  </div>\n</template>\n<script setup>\nimport { ref, defineComponent, h } from 'vue'\nconst tasks = ref([{ id: 1, title: 'فصل المكونات' }, { id: 2, title: 'تجربة TaskItem' }])\nconst TaskSummary = defineComponent({ props: { total: Number }, setup: (p) => () => h('p', 'الإجمالي: ' + p.total) })\nconst TaskItem = defineComponent({ props: { title: String }, setup: (p) => () => h('div', { style: 'padding:6px 10px;border:1px solid #568bff;border-radius:8px;margin-top:6px;' }, '• ' + p.title) })\n</script>`,
        hints: ['مرر المهام عبر <TaskItem v-for="t in tasks" :key="t.id" :title="t.title" />.'],
        checks: [
          { id: 'c1', label: 'استدعاء المكونات المنفصلة داخل القالب', kind: 'vue_reactive', expected: 'فصل المكونات', hint: 'اعرض TaskItem و TaskSummary.' }
        ],
        selfExplainPrompt: 'كيف يساعد تقسيم TaskItem كمكون مستقل عند إضافة ميزات مثل التعديل أو الوسوم؟'
      },
      {
        id: 'tm-17',
        order: 17,
        title: '17. التواصل الآمن عبر Props و Emits',
        conceptFocus: 'Props Down, Events Up',
        whyHere: 'عندما يضغط المستخدم حذف أو إكمال داخل TaskItem، يجب أن يخبر الأب لتحديث المصفوفة.',
        projectBenefit: 'مكون ابن نقي لا يعدّل بيانات الأب مباشرة بل يرسل emit.',
        language: 'vue',
        previousSummary: 'فصلنا TaskItem عن المكون الرئيسي.',
        starterCode: `<template>\n  <div>\n    <TaskRow v-for="t in tasks" :key="t.id" :task="t" @toggle="toggleTask" @remove="removeTask" />\n  </div>\n</template>\n<script setup>\nimport { ref, defineComponent, h } from 'vue'\nconst tasks = ref([{ id: 1, title: 'فهم Props و Emits', done: false }])\nfunction toggleTask(id) {\n  tasks.value = tasks.value.map(t => t.id === id ? { ...t, done: !t.done } : t)\n}\nfunction removeTask(id) {\n  tasks.value = tasks.value.filter(t => t.id !== id)\n}\nconst TaskRow = defineComponent({\n  props: { task: Object },\n  emits: ['toggle', 'remove'],\n  setup(props, { emit }) {\n    return () => h('div', { style: 'display:flex;gap:8px;align-items:center;padding:8px;border:1px solid #334155;border-radius:8px;' }, [\n      h('span', { style: props.task.done ? 'text-decoration:line-through;color:#3ddc97;' : '' }, props.task.title),\n      h('button', { onClick: () => emit('toggle', props.task.id) }, 'تبديل'),\n      h('button', { onClick: () => emit('remove', props.task.id) }, 'حذف')\n    ])\n  }\n})\n</script>`,
        referenceCode: `<template>\n  <div>\n    <TaskRow v-for="t in tasks" :key="t.id" :task="t" @toggle="toggleTask" @remove="removeTask" />\n    <p v-if="!tasks.length">لا توجد مهام متبقية!</p>\n  </div>\n</template>\n<script setup>\nimport { ref, defineComponent, h } from 'vue'\nconst tasks = ref([{ id: 1, title: 'فهم Props و Emits', done: false }])\nfunction toggleTask(id) {\n  tasks.value = tasks.value.map(t => t.id === id ? { ...t, done: !t.done } : t)\n}\nfunction removeTask(id) {\n  tasks.value = tasks.value.filter(t => t.id !== id)\n}\nconst TaskRow = defineComponent({\n  props: { task: Object },\n  emits: ['toggle', 'remove'],\n  setup(props, { emit }) {\n    return () => h('div', { style: 'display:flex;gap:8px;align-items:center;padding:8px;border:1px solid #568bff;border-radius:8px;' }, [\n      h('span', { style: props.task.done ? 'text-decoration:line-through;color:#3ddc97;' : '' }, props.task.title),\n      h('button', { onClick: () => emit('toggle', props.task.id) }, 'تبديل'),\n      h('button', { onClick: () => emit('remove', props.task.id) }, 'حذف')\n    ])\n  }\n})\n</script>`,
        hints: ['جرب النقر على تبديل وحذف في المعاينة وشاهد تدفق @toggle و @remove.'],
        checks: [
          { id: 'c1', label: 'تمرير :task والاستماع لـ @toggle و @remove', kind: 'regex_match', expected: '@toggle[\\s\\S]*@remove', hint: 'استمع للأحداث في المكون الأب.' },
          { id: 'c2', label: 'عمل المكون التفاعلي', kind: 'vue_reactive', expected: 'فهم Props و Emits', hint: 'تحقق من ظهور المهمة في المعاينة.' }
        ],
        selfExplainPrompt: 'اشرح لشخص مبتدئ مسار الحدث منذ ضغط زر الحذف حتى اختفاء المهمة من الشاشة.'
      },
      {
        id: 'tm-18',
        order: 18,
        title: '18. تحسين التطبيق النهائي (تصفية + computed + حفظ)',
        conceptFocus: 'النسخة الإنتاجية المتكاملة لمدير المهام',
        whyHere: 'دمج البحث، التصفية حسب الحالة، الإحصاءات الحية، والحفظ المحلي في تجربة مصقولة.',
        projectBenefit: 'مشروع متكامل قابل للاستخدام والنشر تفخر بشرح كل سطر فيه!',
        language: 'vue',
        previousSummary: 'المكونات تتواصل عبر Props و Emits بنجاح.',
        starterCode: `<template>\n  <div class="final-tm">\n    <header class="top">\n      <h3>مَهامي الاحترافي</h3>\n      <span>{{ doneCount }} / {{ tasks.length }} مكتمل</span>\n    </header>\n    <form @submit.prevent="addTask" class="row">\n      <input v-model.trim="draft" placeholder="أضف مهمة..." />\n      <button type="submit">إضافة</button>\n    </form>\n    <div class="filters">\n      <button v-for="f in ['all','active','done']" :key="f" @click="filter=f" :class="{ on: filter===f }">\n        {{ f === 'all' ? 'الكل' : f === 'active' ? 'النشطة' : 'المكتملة' }}\n      </button>\n    </div>\n    <p v-if="!visibleTasks.length" class="empty">لا توجد مهام في هذا القسم.</p>\n    <ul v-else>\n      <li v-for="t in visibleTasks" :key="t.id" class="item">\n        <label><input type="checkbox" v-model="t.done" /> <span :class="{ strike: t.done }">{{ t.title }}</span></label>\n        <button @click="remove(t.id)">✕</button>\n      </li>\n    </ul>\n  </div>\n</template>\n<script setup>\nimport { ref, computed, watch } from 'vue'\nconst draft = ref('')\nconst filter = ref('all')\nconst tasks = ref(JSON.parse(localStorage.getItem('madar_tm_final') || 'null') || [\n  { id: 1, title: 'إكمال مشروع إدارة المهام', done: true },\n  { id: 2, title: 'بناء المشروع النهائي القادم', done: false }\n])\nconst doneCount = computed(() => tasks.value.filter(t => t.done).length)\nconst visibleTasks = computed(() => {\n  if (filter.value === 'active') return tasks.value.filter(t => !t.done)\n  if (filter.value === 'done') return tasks.value.filter(t => t.done)\n  return tasks.value\n})\nwatch(tasks, (val) => localStorage.setItem('madar_tm_final', JSON.stringify(val)), { deep: true })\nfunction addTask() {\n  if (!draft.value) return\n  tasks.value.push({ id: Date.now(), title: draft.value, done: false })\n  draft.value = ''\n}\nfunction remove(id) { tasks.value = tasks.value.filter(t => t.id !== id) }\n</script>\n<style scoped>\n.final-tm { padding: 16px; border-radius: 16px; background: #121722; border: 1px solid rgba(255,255,255,0.1); display: grid; gap: 12px; }\n.top { display: flex; justify-content: space-between; align-items: center; }\n.row { display: flex; gap: 8px; }\ninput[type="text"], input:not([type]) { flex: 1; padding: 8px 12px; border-radius: 8px; background: #090a0f; color: #fff; border: 1px solid #334155; }\n.filters { display: flex; gap: 6px; }\n.filters button { padding: 4px 10px; border-radius: 99px; background: #171c27; color: #a0a9ba; border: 1px solid rgba(255,255,255,0.08); cursor: pointer; }\n.filters button.on { background: #568bff; color: #090c14; font-weight: 700; }\nul { list-style: none; padding: 0; margin: 0; display: grid; gap: 6px; }\n.item { display: flex; justify-content: space-between; align-items: center; padding: 8px 12px; background: #171c27; border-radius: 10px; }\n.strike { text-decoration: line-through; color: #3ddc97; }\n</style>`,
        referenceCode: `<template>\n  <div class="final-tm">\n    <header class="top">\n      <h3>مَهامي الاحترافي</h3>\n      <span>{{ doneCount }} / {{ tasks.length }} مكتمل</span>\n    </header>\n    <form @submit.prevent="addTask" class="row">\n      <input v-model.trim="draft" placeholder="أضف مهمة..." />\n      <button type="submit">إضافة</button>\n    </form>\n    <div class="filters">\n      <button v-for="f in ['all','active','done']" :key="f" @click="filter=f" :class="{ on: filter===f }">\n        {{ f === 'all' ? 'الكل' : f === 'active' ? 'النشطة' : 'المكتملة' }}\n      </button>\n    </div>\n    <p v-if="!visibleTasks.length" class="empty">لا توجد مهام في هذا القسم.</p>\n    <ul v-else>\n      <li v-for="t in visibleTasks" :key="t.id" class="item">\n        <label><input type="checkbox" v-model="t.done" /> <span :class="{ strike: t.done }">{{ t.title }}</span></label>\n        <button @click="remove(t.id)">✕</button>\n      </li>\n    </ul>\n  </div>\n</template>\n<script setup>\nimport { ref, computed, watch } from 'vue'\nconst draft = ref('')\nconst filter = ref('all')\nconst tasks = ref(JSON.parse(localStorage.getItem('madar_tm_final') || 'null') || [\n  { id: 1, title: 'إكمال مشروع إدارة المهام', done: true },\n  { id: 2, title: 'بناء المشروع النهائي القادم', done: false }\n])\nconst doneCount = computed(() => tasks.value.filter(t => t.done).length)\nconst visibleTasks = computed(() => {\n  if (filter.value === 'active') return tasks.value.filter(t => !t.done)\n  if (filter.value === 'done') return tasks.value.filter(t => t.done)\n  return tasks.value\n})\nwatch(tasks, (val) => localStorage.setItem('madar_tm_final', JSON.stringify(val)), { deep: true })\nfunction addTask() {\n  if (!draft.value) return\n  tasks.value.push({ id: Date.now(), title: draft.value, done: false })\n  draft.value = ''\n}\nfunction remove(id) { tasks.value = tasks.value.filter(t => t.id !== id) }\n</script>`,
        hints: ['جرّب إضافة مهمة وتبديل حالة الفلاتر ثم تحقق من سلامة computed و watch.'],
        checks: [
          { id: 'c1', label: 'استخدام computed و watch في التطبيق النهائي', kind: 'regex_match', expected: 'computed[\\s\\S]*watch', hint: 'أبقِ على computed و watch.' },
          { id: 'c2', label: 'ظهور الإحصاءات والمهام التفاعلية', kind: 'vue_reactive', expected: 'مكتمل', hint: 'شغّل التطبيق وتحقق من العرض.' }
        ],
        selfExplainPrompt: 'لماذا احتجنا { deep: true } في watch عند مراقبة مصفوفة الكائنات tasks؟'
      }
    ]
  },
  {
    id: 'personal-portfolio',
    title: 'صفحة شخصية تفاعلية (HTML + CSS)',
    subtitle: 'تصميم بطاقة تعريف متجاوبة بألوان داكنة وقائمة مهارات متوازنة',
    level: 'مبتدئ',
    techs: ['html', 'css'],
    description: 'تطبيق عملي سريع يجمع الوسوم الدلالية مع Flexbox و border-radius لصناعة صفحة تعريف أنيقة.',
    stages: [
      {
        id: 'pp-1',
        order: 1,
        title: 'بناء البطاقة التعريفية وتنسيق المهارات',
        conceptFocus: 'Semantic HTML + Flexbox + Glassmorphism',
        whyHere: 'أول مشروع حقيقي يمكنك نشره بعد إنهاء HTML و CSS مباشرة.',
        projectBenefit: 'يثبت مهارات البنية والمحاذاة والزوايا.',
        language: 'html',
        starterCode: `<style>\n  .bio { max-width: 480px; margin: 0 auto; padding: 22px; border-radius: 18px; background: #171c27; border: 1px solid rgba(255,255,255,0.1); }\n  .tags { display: flex; flex-wrap: wrap; gap: 8px; list-style: none; padding: 0; }\n  .tags li { padding: 6px 12px; border-radius: 99px; background: rgba(98,217,232,0.14); color: #62d9e8; }\n</style>\n<article class="bio">\n  <header><h1>عبدالله — مطور ويب</h1></header>\n  <p>أبني واجهات عربية سريعة ومتاحة للجميع.</p>\n  <ul class="tags">\n    <li>HTML5</li>\n    <li>CSS3</li>\n  </ul>\n</article>`,
        referenceCode: `<style>\n  .bio { max-width: 480px; margin: 0 auto; padding: 22px; border-radius: 18px; background: #171c27; border: 1px solid rgba(255,255,255,0.12); }\n  .tags { display: flex; flex-wrap: wrap; gap: 8px; list-style: none; padding: 0; }\n  .tags li { padding: 6px 12px; border-radius: 99px; background: rgba(98,217,232,0.16); color: #62d9e8; font-weight: 600; }\n</style>\n<article class="bio">\n  <header><h1>عبدالله — مطور ويب</h1></header>\n  <p>أبني واجهات عربية سريعة ومتاحة للجميع.</p>\n  <ul class="tags">\n    <li>HTML5</li>\n    <li>CSS3</li>\n    <li>JavaScript</li>\n  </ul>\n</article>`,
        hints: ['أضف مهارة ثالثة داخل <ul class="tags"> وجرب تعديل الاسم والنبذة.'],
        checks: [
          { id: 'c1', label: 'وجود <article> و <h1> و <ul>', kind: 'dom_exists', target: 'article', hint: 'استخدم الوسم الدلالي <article>.' }
        ],
        selfExplainPrompt: 'لماذا أضفنا flex-wrap: wrap إلى قائمة المهارات .tags؟'
      }
    ]
  },
  {
    id: 'products-catalog',
    title: 'صفحة منتجات مع بحث وتصفية وحساب السلة',
    subtitle: 'تطبيق عملي على filter و map و reduce و Vue 3',
    level: 'متوسط',
    techs: ['javascript', 'vue'],
    description: 'صفحة متجر مصغرة تدعم البحث الفوري في المنتجات وإضافة عناصر للسلة وحساب الإجمالي.',
    stages: [
      {
        id: 'pc-1',
        order: 1,
        title: 'البحث الفوري وإجمالي السلة عبر computed',
        conceptFocus: 'v-model + computed + filter + reduce',
        whyHere: 'يربط مهارات المصفوفات في JS بتفاعلية Vue 3 في سيناريو تجاري حقيقي.',
        projectBenefit: 'يتدرب المتعلم على تجنب تعديل القائمة الأصلية أثناء البحث.',
        language: 'vue',
        starterCode: `<template>\n  <div class="shop">\n    <input v-model="q" placeholder="ابحث عن دورة..." />\n    <ul>\n      <li v-for="p in filtered" :key="p.id">\n        <span>{{ p.name }} ({{ p.price }} ر.س)</span>\n        <button @click="cart.push(p)">+ للسلة</button>\n      </li>\n    </ul>\n    <p>في السلة: {{ cart.length }} | الإجمالي: <strong>{{ total }} ر.س</strong></p>\n  </div>\n</template>\n<script setup>\nimport { ref, computed } from 'vue'\nconst q = ref('')\nconst products = ref([\n  { id: 1, name: 'دورة HTML & CSS', price: 45 },\n  { id: 2, name: 'دورة JavaScript العميقة', price: 85 },\n  { id: 3, name: 'تطبيقات Vue 3', price: 95 }\n])\nconst cart = ref([])\nconst filtered = computed(() => products.value.filter(p => p.name.includes(q.value)))\nconst total = computed(() => cart.value.reduce((s, x) => s + x.price, 0))\n</script>`,
        referenceCode: `<template>\n  <div class="shop">\n    <input v-model="q" placeholder="ابحث عن دورة..." />\n    <ul>\n      <li v-for="p in filtered" :key="p.id">\n        <span>{{ p.name }} ({{ p.price }} ر.س)</span>\n        <button @click="cart.push(p)">+ للسلة</button>\n      </li>\n    </ul>\n    <p>في السلة: {{ cart.length }} | الإجمالي: <strong>{{ total }} ر.س</strong></p>\n  </div>\n</template>\n<script setup>\nimport { ref, computed } from 'vue'\nconst q = ref('')\nconst products = ref([\n  { id: 1, name: 'دورة HTML & CSS', price: 45 },\n  { id: 2, name: 'دورة JavaScript العميقة', price: 85 },\n  { id: 3, name: 'تطبيقات Vue 3', price: 95 }\n])\nconst cart = ref([])\nconst filtered = computed(() => products.value.filter(p => p.name.toLowerCase().includes(q.value.trim().toLowerCase())))\nconst total = computed(() => cart.value.reduce((s, x) => s + x.price, 0))\n</script>`,
        hints: ['استخدم filtered و total المحسوبتين بـ computed().'],
        checks: [
          { id: 'c1', label: 'ظهور المنتجات وحساب الإجمالي', kind: 'vue_reactive', expected: 'الإجمالي:', hint: 'تحقق من عمل computed للبحث والسلة.' }
        ],
        selfExplainPrompt: 'لماذا فصلنا products عن filtered في هذا المتجر؟'
      }
    ]
  },
  {
    id: 'kanban-vue-app',
    title: 'لوحة Kanban وملاحظات بتطبيق Vue متعدد المكونات',
    subtitle: 'المشروع النهائي: نقل البطاقات بين الأعمدة + الحفظ + Props/Emits',
    level: 'متقدم',
    techs: ['html', 'css', 'javascript', 'vue'],
    description: 'لوحة عمل حقيقية بثلاثة أعمدة (مطلوب، قيد التنفيذ، مكتمل) مع إمكانية إضافة البطاقات ونقلها وحفظها.',
    stages: [
      {
        id: 'kb-1',
        order: 1,
        title: 'بناء لوحة Kanban بثلاثة أعمدة تفاعلية',
        conceptFocus: 'State Filtering + CSS Grid + Interactive Transitions',
        whyHere: 'تحدي متكامل يجمع CSS Grid وتفاعلية Vue 3 ومعالجة المصفوفات.',
        projectBenefit: 'مشروع عرض قوي يبرهن إتقان المسار الكامل.',
        language: 'vue',
        starterCode: `<template>\n  <div class="board">\n    <form @submit.prevent="addCard" class="add-row">\n      <input v-model.trim="newTitle" placeholder="بطاقة عمل جديدة..." />\n      <button type="submit">إضافة</button>\n    </form>\n    <div class="cols">\n      <section v-for="col in columns" :key="col.id" class="col">\n        <h4>{{ col.label }} ({{ byStatus(col.id).length }})</h4>\n        <div v-for="card in byStatus(col.id)" :key="card.id" class="card">\n          <span>{{ card.title }}</span>\n          <button v-if="col.id !== 'done'" @click="advance(card.id)">تقدم →</button>\n        </div>\n      </section>\n    </div>\n  </div>\n</template>\n<script setup>\nimport { ref } from 'vue'\nconst newTitle = ref('')\nconst columns = [\n  { id: 'todo', label: 'المطلوب' },\n  { id: 'doing', label: 'قيد التنفيذ' },\n  { id: 'done', label: 'مكتمل' }\n]\nconst cards = ref([\n  { id: 1, title: 'تصميم اللوحة', status: 'done' },\n  { id: 2, title: 'برمجة نقل البطاقات', status: 'doing' },\n  { id: 3, title: 'مراجعة نهائية', status: 'todo' }\n])\nconst byStatus = (st) => cards.value.filter(c => c.status === st)\nfunction addCard() {\n  if (!newTitle.value) return\n  cards.value.push({ id: Date.now(), title: newTitle.value, status: 'todo' })\n  newTitle.value = ''\n}\nfunction advance(id) {\n  cards.value = cards.value.map(c => {\n    if (c.id !== id) return c\n    return { ...c, status: c.status === 'todo' ? 'doing' : 'done' }\n  })\n}\n</script>\n<style scoped>\n.board { display: grid; gap: 12px; }\n.add-row { display: flex; gap: 8px; }\n.add-row input { flex: 1; padding: 8px; border-radius: 8px; background: #090a0f; color: #fff; border: 1px solid #334155; }\n.cols { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }\n.col { background: #171c27; padding: 10px; border-radius: 12px; border: 1px solid rgba(255,255,255,0.08); }\n.card { margin-top: 8px; padding: 8px; border-radius: 8px; background: #202633; display: flex; justify-content: space-between; align-items: center; gap: 6px; font-size: 13px; }\n</style>`,
        referenceCode: `<template>\n  <div class="board">\n    <form @submit.prevent="addCard" class="add-row">\n      <input v-model.trim="newTitle" placeholder="بطاقة عمل جديدة..." />\n      <button type="submit">إضافة</button>\n    </form>\n    <div class="cols">\n      <section v-for="col in columns" :key="col.id" class="col">\n        <h4>{{ col.label }} ({{ byStatus(col.id).length }})</h4>\n        <div v-for="card in byStatus(col.id)" :key="card.id" class="card">\n          <span>{{ card.title }}</span>\n          <button v-if="col.id !== 'done'" @click="advance(card.id)">تقدم →</button>\n        </div>\n      </section>\n    </div>\n  </div>\n</template>\n<script setup>\nimport { ref } from 'vue'\nconst newTitle = ref('')\nconst columns = [\n  { id: 'todo', label: 'المطلوب' },\n  { id: 'doing', label: 'قيد التنفيذ' },\n  { id: 'done', label: 'مكتمل' }\n]\nconst cards = ref([\n  { id: 1, title: 'تصميم اللوحة', status: 'done' },\n  { id: 2, title: 'برمجة نقل البطاقات', status: 'doing' },\n  { id: 3, title: 'مراجعة نهائية', status: 'todo' }\n])\nconst byStatus = (st) => cards.value.filter(c => c.status === st)\nfunction addCard() {\n  if (!newTitle.value) return\n  cards.value.push({ id: Date.now(), title: newTitle.value, status: 'todo' })\n  newTitle.value = ''\n}\nfunction advance(id) {\n  cards.value = cards.value.map(c => c.id === id ? { ...c, status: c.status === 'todo' ? 'doing' : 'done' } : c)\n}\n</script>`,
        hints: ['جرّب تحريك بطاقة من "المطلوب" إلى "قيد التنفيذ" إلى "مكتمل" بالنقر على زر التقدم.'],
        checks: [
          { id: 'c1', label: 'عرض الأعمدة الثلاثة وتصفيتها', kind: 'vue_reactive', expected: 'قيد التنفيذ', hint: 'تأكد من عمل الأعمدة الثلاثة.' }
        ],
        selfExplainPrompt: 'كيف ساعدتنا دالة byStatus و advance على إدارة اللوحة دون تكرار مصفوفات منفصلة؟'
      }
    ]
  }
]

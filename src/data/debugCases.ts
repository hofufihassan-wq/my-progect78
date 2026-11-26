import type { DebugCase } from '@/types'

export const DEBUG_CASES: DebugCase[] = [
  {
    id: 'dbg-1',
    title: 'تغيير متغير مُعرّف بـ const',
    track: 'javascript',
    difficulty: 'أساسي',
    bugCategory: 'const vs let',
    scenario: 'نحاول زيادة عداد النقاط أثناء اللعب لكن البرنامج يتوقف فوراً.',
    language: 'javascript',
    brokenCode: `const points = 10;\npoints = points + 5;\nconsole.log("النقاط:", points);`,
    fixedCode: `let points = 10;\npoints = points + 5;\nconsole.log("النقاط:", points);`,
    englishError: 'TypeError: Assignment to constant variable.',
    arabicErrorExplanation: 'عُرّف المتغير points باستخدام const ثم حاولنا إعادة إسناده في السطر الثاني. يجب استخدام let للمتغيرات التي تتغير قيمتها.',
    hints: ['انظر إلى كلمة التعريف في السطر الأول.', 'غيّر const إلى let لأن points تتغير قيمتها.'],
    checks: [{ id: 'c1', label: 'طباعة النقاط الجديدة 15 دون خطأ', kind: 'stdout_includes', expected: '15', hint: 'يجب أن تطبع النقاط 15.' }]
  },
  {
    id: 'dbg-2',
    title: 'الخلط بين الإسناد = والمقارنة الصارمة ===',
    track: 'javascript',
    difficulty: 'أساسي',
    bugCategory: '= vs ===',
    scenario: 'رغم أن عمر المستخدم 15 سنة، تطبع الدالة "مرحباً" أو تفشل!',
    language: 'javascript',
    brokenCode: `const role = "guest";\nif (role = "admin") {\n  console.log("صلاحية كاملة");\n} else {\n  console.log("زائر");\n}`,
    fixedCode: `const role = "guest";\nif (role === "admin") {\n  console.log("صلاحية كاملة");\n} else {\n  console.log("زائر");\n}`,
    englishError: 'TypeError: Assignment to constant variable (or silent logic bug with let).',
    arabicErrorExplanation: 'استخدمنا علامة = (إسناد) داخل شرط if بدل === (مقارنة صارمة)! فيريد السطر تعيين "admin" داخل ثابت role.',
    hints: ['افحص الشرط داخل if(...).', 'استبدل = بـ === للمقارنة الصارمة.'],
    checks: [{ id: 'c1', label: 'طباعة "زائر" عند role = "guest"', kind: 'stdout_includes', expected: 'زائر', hint: 'استعمل === داخل if.' }]
  },
  {
    id: 'dbg-3',
    title: 'نسيان return داخل دالة',
    track: 'javascript',
    difficulty: 'أساسي',
    bugCategory: 'Missing return',
    scenario: 'دالة حساب الضريبة تطبع undefined بدل السعر الإجمالي!',
    language: 'javascript',
    brokenCode: `function addTax(price) {\n  const total = price * 1.15;\n}\nconst finalAmount = addTax(100);\nconsole.log("الإجمالي:", finalAmount);`,
    fixedCode: `function addTax(price) {\n  const total = price * 1.15;\n  return total;\n}\nconst finalAmount = addTax(100);\nconsole.log("الإجمالي:", finalAmount);`,
    englishError: 'Logic Bug: finalAmount evaluates to undefined.',
    arabicErrorExplanation: 'حسبت الدالة total لكنها لم تُعدها بكلمة return، فأرجعت الدالة undefined افتراضياً.',
    hints: ['أضف تعليمة return total; قبل إغلاق قوس الدالة.'],
    checks: [{ id: 'c1', label: 'إرجاع وطباعة 115 في Console', kind: 'stdout_includes', expected: '115', hint: 'أرجع total عبر return.' }]
  },
  {
    id: 'dbg-4',
    title: 'استخدام متغير غير معرف (ReferenceError)',
    track: 'javascript',
    difficulty: 'أساسي',
    bugCategory: 'Undefined Variable',
    scenario: 'خطأ إملائي في اسم المتغير أو نسيان تعريفه يمنع الترحيب بالمستخدم.',
    language: 'javascript',
    brokenCode: `const userName = "فيصل";\nconsole.log("مرحباً يا", username);`,
    fixedCode: `const userName = "فيصل";\nconsole.log("مرحباً يا", userName);`,
    englishError: 'ReferenceError: username is not defined',
    arabicErrorExplanation: 'JavaScript حساسة لحالة الأحرف (Case-sensitive): المتغير معرف باسم userName بحرف N كبير، لكنه استُدعي باسم username بحرف n صغير.',
    hints: ['قارن كتابة الاسم في السطر 1 والسطر 2.'],
    checks: [{ id: 'c1', label: 'طباعة مرحباً يا فيصل', kind: 'stdout_includes', expected: 'فيصل', hint: 'طابق اسم المتغير userName.' }]
  },
  {
    id: 'dbg-5',
    title: 'الخلط بين filter() و map()',
    track: 'javascript',
    difficulty: 'متوسط',
    bugCategory: 'filter vs map',
    scenario: 'أردنا مضاعفة كل رقم في المصفوفة فكتبنا filter بدل map؛ لماذا رجعت نفس الأرقام؟',
    language: 'javascript',
    brokenCode: `const nums = [2, 4, 6];\nconst doubled = nums.filter(n => n * 2);\nconsole.log("المضاعفة:", doubled);`,
    fixedCode: `const nums = [2, 4, 6];\nconst doubled = nums.map(n => n * 2);\nconsole.log("المضاعفة:", doubled);`,
    englishError: 'Logic Bug: filter expects a boolean condition, returning [2, 4, 6] instead of [4, 8, 12].',
    arabicErrorExplanation: 'تُقيّم filter ما يرجع داخلها كشرط true/false وتُبقي العنصر الأصلي! أما تحويل القيم فيتم عبر map().',
    hints: ['نريد تحويل القيم وليس تصفية العناصر.', 'استبدل .filter بـ .map.'],
    checks: [
      { id: 'c1', label: 'استخدام map()', kind: 'regex_match', expected: '\\.map\\(', hint: 'استبدل filter بـ map.' },
      { id: 'c2', label: 'ظهور الناتج 12 في Console', kind: 'stdout_includes', expected: '12', hint: 'يجب أن تظهر [4, 8, 12].' }
    ]
  },
  {
    id: 'dbg-6',
    title: 'نسيان الأقواس () عند استدعاء دالة',
    track: 'javascript',
    difficulty: 'أساسي',
    bugCategory: 'Missing Parentheses',
    scenario: 'بدل طباعة رسالة الترحيب، يطبع البرنامج نص الدالة نفسها ƒ getStatus()!',
    language: 'javascript',
    brokenCode: `function getStatus() {\n  return "جاهز للانطلاق";\n}\nconst msg = getStatus;\nconsole.log(msg);`,
    fixedCode: `function getStatus() {\n  return "جاهز للانطلاق";\n}\nconst msg = getStatus();\nconsole.log(msg);`,
    englishError: 'Logic Bug: msg holds the Function reference instead of its return value.',
    arabicErrorExplanation: 'كتابة اسم الدالة دون أقواس () يشير إلى الدالة نفسها ككائن ولا يشغلها! أضف () لاستدعائها.',
    hints: ['أضف () بعد getStatus في السطر 4.'],
    checks: [{ id: 'c1', label: 'طباعة "جاهز للانطلاق"', kind: 'stdout_includes', expected: 'جاهز للانطلاق', hint: 'استدعِ getStatus().' }]
  },
  {
    id: 'dbg-7',
    title: 'خطأ النطاق (Scope) داخل دالة',
    track: 'javascript',
    difficulty: 'متوسط',
    bugCategory: 'Scope Error',
    scenario: 'المتغير result عُرف داخل الدالة ثم حاولنا طباعته خارجها.',
    language: 'javascript',
    brokenCode: `function compute() {\n  const result = 42;\n}\ncompute();\nconsole.log(result);`,
    fixedCode: `function compute() {\n  const result = 42;\n  return result;\n}\nconst finalResult = compute();\nconsole.log(finalResult);`,
    englishError: 'ReferenceError: result is not defined',
    arabicErrorExplanation: 'المتغير result محصور في النطاق المحلي لدالة compute. أرجعه عبر return واستقبله في متغير خارجي.',
    hints: ['أضف return result; داخل الدالة وخزّن ناتج compute() في متغير لطباعته.'],
    checks: [{ id: 'c1', label: 'طباعة 42 بنجاح دون ReferenceError', kind: 'stdout_includes', expected: '42', hint: 'أرجع result من الدالة واطبعه.' }]
  },
  {
    id: 'dbg-8',
    title: 'نسيان .value في Vue ref()',
    track: 'vue',
    difficulty: 'أساسي',
    bugCategory: 'Vue .value',
    scenario: 'الزر لا يغيّر قيمة العداد داخل <script setup> رغم تعريفه بـ ref(1).',
    language: 'vue',
    brokenCode: `<template>\n  <div>\n    <p>المستوى: {{ level }}</p>\n    <button @click="up">رفع المستوى</button>\n  </div>\n</template>\n<script setup>\nimport { ref } from 'vue'\nconst level = ref(1)\nfunction up() {\n  level++\n}\n</script>`,
    fixedCode: `<template>\n  <div>\n    <p>المستوى: {{ level }}</p>\n    <button @click="up">رفع المستوى</button>\n  </div>\n</template>\n<script setup>\nimport { ref } from 'vue'\nconst level = ref(1)\nfunction up() {\n  level.value++\n}\n</script>`,
    englishError: 'TypeError: Assignment to constant variable (level is a Ref object).',
    arabicErrorExplanation: 'داخل <script setup> يكون المتغير المعرّف بـ ref() غلافاً، وتعديل قيمته يكون عبر level.value++ وليس level++.',
    hints: ['عدّل السطر داخل دالة up إلى level.value++.'],
    checks: [
      { id: 'c1', label: 'استخدام level.value++', kind: 'regex_match', expected: 'level\\.value\\+\\+', hint: 'أضف .value قبل ++.' },
      { id: 'c2', label: 'عمل المكون التفاعلي', kind: 'vue_reactive', expected: 'المستوى:', hint: 'تأكد من سلامة المكون.' }
    ]
  },
  {
    id: 'dbg-9',
    title: 'خطأ ربط v-model مع متغير غير تفاعلي',
    track: 'vue',
    difficulty: 'متوسط',
    bugCategory: 'Vue v-model',
    scenario: 'يكتب المستخدم في الحقل ولكن النص التفاعلي أسفله لا يتحدث!',
    language: 'vue',
    brokenCode: `<template>\n  <div>\n    <input v-model="note" placeholder="اكتب ملاحظة..." />\n    <p>المكتوب: {{ note }}</p>\n  </div>\n</template>\n<script setup>\nlet note = 'بداية'\n</script>`,
    fixedCode: `<template>\n  <div>\n    <input v-model="note" placeholder="اكتب ملاحظة..." />\n    <p>المكتوب: {{ note }}</p>\n  </div>\n</template>\n<script setup>\nimport { ref } from 'vue'\nconst note = ref('بداية')\n</script>`,
    englishError: 'Reactivity Warning: v-model requires a reactive ref() or reactive() property.',
    arabicErrorExplanation: 'المتغير العادي let note لا تراقبه Vue! استبدله بـ const note = ref("بداية") مع استيراد ref ليتحدث القالب لحظياً.',
    hints: ['استورد { ref } from "vue" وعرّف const note = ref("بداية").'],
    checks: [
      { id: 'c1', label: 'تحويل note إلى ref()', kind: 'regex_match', expected: 'ref\\(', hint: 'استخدم ref() لتغليف note.' },
      { id: 'c2', label: 'ظهور النص التفاعلي', kind: 'vue_reactive', expected: 'بداية', hint: 'تأكد من استيراد ref.' }
    ]
  },
  {
    id: 'dbg-10',
    title: 'أخطاء Props و Emits في مكون Vue',
    track: 'vue',
    difficulty: 'متقدم',
    bugCategory: 'Vue Props & Emits',
    scenario: 'المكون الابن يحاول تعديل الـ Prop مباشرة أو نسي تمرير الحدث للأب!',
    language: 'vue',
    brokenCode: `<template>\n  <div>\n    <p>العنوان: {{ title }}</p>\n    <button @click="title = 'معدل'">تعديل غير آمن</button>\n  </div>\n</template>\n<script setup>\nconst { title = 'مهمة' } = defineProps({ title: String })\n</script>`,
    fixedCode: `<template>\n  <div>\n    <p>العنوان: {{ title }}</p>\n    <button @click="requestRename">اطلب التعديل من الأب</button>\n    <p v-if="emitted">أُرسل طلب التعديل للأب ✓</p>\n  </div>\n</template>\n<script setup>\nimport { ref } from 'vue'\nconst { title = 'مهمة' } = defineProps({ title: String })\nconst emit = defineEmits(['rename'])\nconst emitted = ref(false)\nfunction requestRename() {\n  emit('rename', 'معدل')\n  emitted.value = true\n}\n</script>`,
    englishError: 'Vue Warning: Attempting to mutate prop "title" directly. Props are readonly.',
    arabicErrorExplanation: 'الـ Props للقراءة فقط من الأب! لا تغير title داخل الابن مباشرة؛ بل أرسل حدثاً عبر defineEmits(["rename"]) ليقوم الأب بالتعديل.',
    hints: ['أضف const emit = defineEmits(["rename"]) وأطلق emit("rename", "معدل") داخل دالة بدل تعديل title مباشرة.'],
    checks: [
      { id: 'c1', label: 'استخدام defineEmits و emit بدل تعديل Prop', kind: 'regex_match', expected: 'defineEmits[\\s\\S]*emit\\(', hint: 'استبدل تعيين title بإطلاق emit.' },
      { id: 'c2', label: 'عمل المكون التفاعلي', kind: 'vue_reactive', expected: 'العنوان:', hint: 'تأكد من صحة القالب.' }
    ]
  },
  {
    id: 'dbg-11',
    title: 'تلف التطبيق عند JSON.parse لنص غير صالح',
    track: 'javascript',
    difficulty: 'متوسط',
    bugCategory: 'Unsafe JSON.parse',
    scenario: 'عند وجود نص فاسد في البيانات المخزنة ينهار البرنامج كله!',
    language: 'javascript',
    brokenCode: `const raw = "{invalid-json";\nconst settings = JSON.parse(raw);\nconsole.log("الثيم:", settings.theme);`,
    fixedCode: `const raw = "{invalid-json";\nlet settings = { theme: "dark" };\ntry {\n  settings = JSON.parse(raw);\n} catch {\n  console.log("بيانات غير صالحة — استُخدم الافتراضي");\n}\nconsole.log("الثيم:", settings.theme);`,
    englishError: 'SyntaxError: Expected property name or "}" in JSON at position 1',
    arabicErrorExplanation: 'دالة JSON.parse ترمي SyntaxError إذا كان النص غير قياسي. أحِطها دائماً بـ try/catch مع قيمة احتياطية آمنة.',
    hints: ['ضع JSON.parse داخل try { ... } catch { ... } واحتفظ بقيمة افتراضية { theme: "dark" }.'],
    checks: [
      { id: 'c1', label: 'استخدام try/catch لحماية JSON.parse', kind: 'regex_match', expected: 'try[\\s\\S]*catch', hint: 'أضف try و catch.' },
      { id: 'c2', label: 'طباعة الثيم الاحتياطي dark دون انهيار', kind: 'stdout_includes', expected: 'dark', hint: 'تأكد من استمرار الكود لطباعة الثيم.' }
    ]
  },
  {
    id: 'dbg-12',
    title: 'ربط :key ثابت كنص بدل التعبير البرمجي',
    track: 'vue',
    difficulty: 'متوسط',
    bugCategory: 'Vue :key Binding',
    scenario: 'كُتبت سمة key بدون نقطتين (:) مما يجعل Vue تعتبرها النص الحرفي "item.id" لكل العناصر!',
    language: 'vue',
    brokenCode: `<template>\n  <ul>\n    <li v-for="item in items" key="item.id">{{ item.name }}</li>\n  </ul>\n</template>\n<script setup>\nconst items = [{ id: 1, name: 'أول' }, { id: 2, name: 'ثانٍ' }]\n</script>`,
    fixedCode: `<template>\n  <ul>\n    <li v-for="item in items" :key="item.id">{{ item.name }}</li>\n  </ul>\n</template>\n<script setup>\nconst items = [{ id: 1, name: 'أول' }, { id: 2, name: 'ثانٍ' }]\n</script>`,
    englishError: 'Vue Template Warning: Duplicate keys detected: "item.id".',
    arabicErrorExplanation: 'نسيان النقطتين : قبل key يجعل القيمة نصاً ثابتاً "item.id" متطابقاً لكل صفوف القائمة! اكتب :key="item.id".',
    hints: ['أضف النقطتين : قبل key لتصبح :key="item.id".'],
    checks: [
      { id: 'c1', label: 'ربط :key ديناميكياً بالنقطتين', kind: 'regex_match', expected: ':key="item\\.id"', hint: 'غيّر key إلى :key.' },
      { id: 'c2', label: 'ظهور العناصر في المعاينة', kind: 'vue_reactive', expected: 'ثانٍ', hint: 'تحقق من سلامة v-for.' }
    ]
  }
]

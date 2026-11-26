import type { Lesson } from '@/types'

export const VUE_LESSONS: Lesson[] = [
  {
    id: 'vue-1',
    track: 'vue',
    order: 1,
    unitTitle: 'مدخل إلى Vue 3 والمكونات الأحادية',
    title: 'لماذا Vue 3؟ والفرق بين JS التقليدية و Single File Components',
    subtitle: 'فهم البرمجة التصريحية وبنية <template> و <script setup> و <style>',
    objective: 'إدراك كيف تلغي Vue فوضى تحديث DOM اليدوي، وبناء أول مكون Vue 3 SFC يعمل فعلياً.',
    durationMinutes: 10,
    prerequisites: ['js-15'],
    concepts: ['لماذا نستخدم Vue؟', 'JS التقليدية vs Vue', 'Single File Components', 'template / script setup / style'],
    relatedTerms: ['vue-sfc', 'vue-script-setup'],
    comparisonExample: {
      title: 'مقارنة: تحديث النص في JavaScript التقليدية مقابل Vue 3',
      leftLabel: 'JavaScript التقليدية (DOM يدوي)',
      leftCode: `let count = 0;\nconst el = document.querySelector('#num');\nbtn.addEventListener('click', () => {\n  count++;\n  el.textContent = count;\n});`,
      rightLabel: 'Vue 3 (تصريحية تفاعلية)',
      rightCode: `<script setup>\nimport { ref } from 'vue'\nconst count = ref(0)\n</script>\n<template>\n  <button @click="count++">{{ count }}</button>\n</template>`,
      takeaway: 'في Vue تصف العلاقة بين البيانات والواجهة مرة واحدة؛ وعندما تتغير البيانات تتكفل Vue بتحديث DOM بكفاءة ودقة.'
    },
    steps: [
      {
        id: 'v1-s1',
        title: 'أجزاء ملف المكون الواحد (.vue SFC)',
        explanation: 'ملف .vue يجمع ثلاثة أقسام واضحة في مكان واحد: <template> لهيكل الواجهة، و<script setup> للمنطق والبيانات التفاعلية، و<style scoped> لتنسيقات هذا المكون دون أن تتسرب لغيره!',
        keyPoint: 'لا تحتاج إلى return في <script setup>؛ أي متغير أو دالة تعرّفها تصبح متاحة مباشرة داخل <template>.'
      }
    ],
    exampleCode: `<template>
  <div class="welcome-box">
    <h3>{{ title }}</h3>
    <p>{{ subtitle }}</p>
  </div>
</template>

<script setup>
const title = 'أهلاً بك في Vue 3'
const subtitle = 'هنا تُربط البيانات بالواجهة بشكل تصريحي ونظيف.'
</script>

<style scoped>
.welcome-box {
  padding: 16px;
  border-radius: 14px;
  border: 1px solid rgba(98, 217, 232, 0.35);
  background: rgba(23, 28, 39, 0.9);
}
h3 { color: #62d9e8; margin: 0 0 6px; }
</style>`,
    exampleLanguage: 'vue',
    exampleLines: [
      {
        lineNumber: 3,
        code: '    <h3>{{ title }}</h3>',
        title: 'الاستيفاء النصي {{ }}',
        summary: 'يعرض قيمة المتغير title داخل الوسم h3 بأمان تام ضد XSS.',
        tokens: [{ token: '{{ title }}', role: 'استيفاء قالب', meaning: 'يربط نص القالب بمتغير في script setup', termId: 'vue-sfc' }],
        whyNameOrPattern: 'الأقواس المزدوجة تجعل الواجهة تعكس حالة البيانات دائماً.',
        runtimeEffect: 'تستبدل Vue القوسين بقيمة title تلقائياً.',
        whatIfChanged: 'لو كتبنا title بدون {{ }} فستظهر كلمة title حرفياً!'
      }
    ],
    exercise: {
      title: 'ابنِ أول مكون Vue SFC لك',
      prompt: 'أنشئ مكون Vue يعرض متغير appName داخل <h2> باستخدام {{ appName }} مع تنسيق بسيط في <style scoped>.',
      language: 'vue',
      starterCode: `<template>
  <div class="card">
    <!-- اعرض appName داخل h2 -->
  </div>
</template>

<script setup>
const appName = 'مَدار Vue'
</script>

<style scoped>
.card { padding: 16px; border-radius: 12px; border: 1px solid #568bff; }
</style>`,
      solutionCode: `<template>
  <div class="card">
    <h2>{{ appName }}</h2>
  </div>
</template>

<script setup>
const appName = 'مَدار Vue'
</script>

<style scoped>
.card { padding: 16px; border-radius: 12px; border: 1px solid #568bff; }
</style>`,
      hints: ['اكتب <h2>{{ appName }}</h2> داخل <div class="card">.'],
      checks: [
        { id: 'c1', label: 'استخدام {{ appName }} داخل h2', kind: 'vue_reactive', target: '\\{\\{\\s*appName\\s*\\}\\}', expected: 'مَدار Vue', hint: 'اعرض {{ appName }} داخل <h2>.' }
      ]
    },
    quiz: {
      id: 'q-vue-1',
      type: 'best_choice',
      prompt: 'ما فائدة السمة scoped في <style scoped> داخل ملف .vue؟',
      options: [
        'تقصر تطبيق التنسيقات على هذا المكون فقط دون التأثير على بقية المكونات',
        'تخفي المكون من الشاشة',
        'تحول CSS إلى JavaScript',
        'تمنع استخدام الألوان'
      ],
      correctAnswer: 'تقصر تطبيق التنسيقات على هذا المكون فقط دون التأثير على بقية المكونات',
      explanation: 'تضيف Vue سمة فريدة مثل data-v-xxx تلقائياً لتعزل تنسيقات كل مكون بأمان.',
      wrongFeedback: {
        'تخفي المكون من الشاشة': 'لا تخفي أي عنصر.',
        'تحول CSS إلى JavaScript': 'تظل قواعد CSS حقيقية مع نطاق معزول.',
        'تمنع استخدام الألوان': 'تدعم كافة خصائص CSS.'
      }
    }
  },
  {
    id: 'vue-2',
    track: 'vue',
    order: 2,
    unitTitle: 'التفاعلية الأساسية (Reactivity)',
    title: 'التفاعلية بـ ref و .value و reactive',
    subtitle: 'متى نستخدم ref، ولماذا نكتب .value في script فقط وليس في template؟',
    objective: 'إتقان إدارة الحالة التفاعلية وتحديثها عبر .value وفهم الفارق بين ref و reactive.',
    durationMinutes: 11,
    prerequisites: ['vue-1'],
    concepts: ['ref', 'reactive', '.value'],
    relatedTerms: ['vue-ref', 'vue-reactive', 'vue-dot-value'],
    steps: [
      {
        id: 'v2-s1',
        title: 'لماذا نحتاج ref() وما سر .value؟',
        explanation: 'في JavaScript العادية، تغيير رقم عادي مثل let n = 0 لا يخبر الواجهة أن تتحدث. أما ref(0) فتغلف القيمة بكائن تفاعلي يراقب خاصية .value! داخل <script setup> نعدل count.value، بينما داخل <template> تفك Vue التغليف تلقائياً فتكتب {{ count }} فقط.',
        keyPoint: 'نسيان .value داخل <script setup> هو أشهر خطأ لمبتدئي Vue؛ أما reactive() فتُستخدم للكائنات وتُعدل خصائصها مباشرة دون .value لكن لا تُستبدل بالكامل.'
      }
    ],
    exampleCode: `<template>
  <div class="box">
    <p>العدّاد: <strong>{{ count }}</strong></p>
    <p>المستخدم: {{ user.name }} ({{ user.points }} نقطة)</p>
    <button @click="increment">+1 زيادة</button>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'

const count = ref(0)
const user = reactive({ name: 'سارة', points: 10 })

function increment() {
  count.value++
  user.points += 5
}
</script>

<style scoped>
.box { padding: 16px; border-radius: 12px; background: #171c27; border: 1px solid rgba(255,255,255,0.1); }
button { margin-top: 8px; padding: 8px 16px; border-radius: 8px; background: #568bff; color: #090c14; border: none; font-weight: 700; cursor: pointer; }
</style>`,
    exampleLanguage: 'vue',
    exampleLines: [
      {
        lineNumber: 12,
        code: 'const count = ref(0)',
        title: 'إنشاء قيمة تفاعلية بـ ref',
        summary: 'يغلف الصفر داخل مرجع تفاعلي يخبر Vue بإعادة رسم الواجهة عند تغيّره.',
        tokens: [
          { token: 'const', role: 'ثابت مرجعي', meaning: 'يحفظ كائن الـ ref نفسه', termId: 'js-const' },
          { token: 'ref', role: 'دالة تفاعلية', meaning: 'تنشئ قيمة تفاعلية عبر .value', termId: 'vue-ref' }
        ],
        whyNameOrPattern: 'توصي وثائق Vue 3 الرسمية باستخدام ref() كخيار افتراضي لمعظم الحالات.',
        runtimeEffect: 'يعرض {{ count }} الرقم 0 ثم يرتفع تلقائياً مع كل نقرة.',
        whatIfChanged: 'كتابة count++ بدون .value داخل increment سترمي خطأ على ثابت const!'
      }
    ],
    exercise: {
      title: 'زر إعجاب تفاعلي بـ ref()',
      prompt: 'أنشئ متغيراً تفاعلياً likes = ref(0) ودالة addLike تزيد likes.value، واربطها بزر يعرض عدد الإعجابات.',
      language: 'vue',
      starterCode: `<template>
  <div>
    <p>الإعجابات: {{ likes }}</p>
    <!-- أضف زر @click="addLike" -->
  </div>
</template>

<script setup>
import { ref } from 'vue'
// عرّف likes = ref(0) ودالة addLike
</script>`,
      solutionCode: `<template>
  <div>
    <p>الإعجابات: {{ likes }}</p>
    <button @click="addLike">أعجبني</button>
  </div>
</template>

<script setup>
import { ref } from 'vue'
const likes = ref(0)
function addLike() {
  likes.value++
}
</script>`,
      hints: ['const likes = ref(0)', 'داخل addLike اكتب likes.value++ ثم أضف <button @click="addLike">.'],
      checks: [
        { id: 'c1', label: 'تعريف ref واستخدام .value', kind: 'regex_match', expected: 'ref\\([\\s\\S]*\\.value', hint: 'استعمل ref(0) و likes.value++.' },
        { id: 'c2', label: 'ظهور الإعجابات وزر التفاعل في المعاينة', kind: 'vue_reactive', target: '@click', expected: 'الإعجابات', hint: 'أضف زر @click.' }
      ]
    },
    quiz: {
      id: 'q-vue-2',
      type: 'find_bug',
      prompt: 'لماذا لا يزداد العدّاد عند الضغط على الزر في هذا الكود: const count = ref(0); function inc() { count++; } ؟',
      options: [
        'نسيان .value داخل <script setup> (يجب كتابة count.value++)',
        'لأن count يجب أن يُعرّف بـ var',
        'لأن Vue لا تدعم الأرقام في ref',
        'لأن الزر يحتاج href'
      ],
      correctAnswer: 'نسيان .value داخل <script setup> (يجب كتابة count.value++)',
      explanation: 'الـ ref كائن غلاف، لذا قراءته وتعديله داخل JavaScript يتمان عبر .value دائماً.',
      wrongFeedback: {
        'لأن count يجب أن يُعرّف بـ var': 'const صحيح تماماً مع ref().',
        'لأن Vue لا تدعم الأرقام في ref': 'ref يدعم الأرقام والنصوص والمصفوفات والكائنات.',
        'لأن الزر يحتاج href': 'الأزرار تستخدم @click وليس href.'
      }
    }
  },
  {
    id: 'vue-3',
    track: 'vue',
    order: 3,
    unitTitle: 'الربط والتوجيهات الأساسية',
    title: 'v-model و v-bind (:) للربط التفاعلي',
    subtitle: 'التحكم الثنائي بالحقول وربط السمات والأنماط الديناميكية',
    objective: 'ربط حقول الإدخال بالبيانات لحظياً عبر v-model، وربط خصائص HTML/CSS بالبيانات عبر :v-bind.',
    durationMinutes: 10,
    prerequisites: ['vue-2'],
    concepts: ['v-model', 'v-bind (:)', 'Dynamic Classes'],
    relatedTerms: ['vue-v-model', 'vue-v-bind'],
    steps: [
      {
        id: 'v3-s1',
        title: 'الربط ثنائي الاتجاه vs أحادي الاتجاه',
        explanation: 'v-bind (واختصارها النقطتان :) تنقل القيمة من البيانات إلى سمة العنصر مثل :disabled="isBusy" أو :class="{ active: isDone }". أما v-model فتربط الحقل بالاتجاهين: كتابة المستخدم تحدث المتغير، وتغيير المتغير يحدث الحقل!',
        keyPoint: 'يمكنك إضافة .trim مع v-model.trim لإزالة المسافات الزائدة تلقائياً!'
      }
    ],
    exampleCode: `<template>
  <div class="box">
    <input v-model.trim="taskTitle" placeholder="اكتب اسم المهمة..." />
    <p>المعاينة الحية: {{ taskTitle || 'لا يوجد نص بعد' }}</p>
    <button :disabled="!taskTitle" :class="{ ready: Boolean(taskTitle) }">
      حفظ المهمة
    </button>
  </div>
</template>

<script setup>
import { ref } from 'vue'
const taskTitle = ref('')
</script>

<style scoped>
.box { display: grid; gap: 10px; padding: 16px; background: #171c27; border-radius: 12px; }
input { padding: 8px 12px; border-radius: 8px; border: 1px solid #334155; background: #0d111a; color: #fff; }
button { padding: 8px 14px; border-radius: 8px; border: none; background: #334155; color: #94a3b8; }
button.ready { background: #3ddc97; color: #090c14; font-weight: 700; cursor: pointer; }
</style>`,
    exampleLanguage: 'vue',
    exampleLines: [
      {
        lineNumber: 3,
        code: '    <input v-model.trim="taskTitle" placeholder="اكتب اسم المهمة..." />',
        title: 'الربط ثنائي الاتجاه مع إزالة الفراغات',
        summary: 'يحدّث taskTitle فور كل حرف يكتبه المستخدم ويزيل المسافات من الطرفين.',
        tokens: [{ token: 'v-model', role: 'توجيه ربط ثنائي', meaning: 'يزامن value الحقل مع المتغير التفاعلي', termId: 'vue-v-model' }],
        whyNameOrPattern: 'يلغي الحاجة لكتابة document.getElementById و input.addEventListener يدوياً.',
        runtimeEffect: 'كل حرف يظهر في المعاينة الحية فوراً، ويفعل الزر تلقائياً.',
        whatIfChanged: 'استخدام value="taskTitle" بدون : أو v-model يعرض نص "taskTitle" حرفياً!'
      }
    ],
    exercise: {
      title: 'حقل اسم تفاعلي مع زر معطّل عند الفراغ',
      prompt: 'اربط <input> بمتغير username عبر v-model، واجعل الزر يحمل :disabled="!username".',
      language: 'vue',
      starterCode: `<template>
  <div>
    <!-- أضف input مع v-model وزر مع :disabled -->
    <p>أهلاً {{ username }}</p>
  </div>
</template>

<script setup>
import { ref } from 'vue'
const username = ref('')
</script>`,
      solutionCode: `<template>
  <div>
    <input v-model="username" placeholder="اسمك..." />
    <button :disabled="!username">دخول</button>
    <p>أهلاً {{ username }}</p>
  </div>
</template>

<script setup>
import { ref } from 'vue'
const username = ref('')
</script>`,
      hints: ['<input v-model="username" />', '<button :disabled="!username">دخول</button>'],
      checks: [
        { id: 'c1', label: 'استخدام v-model', kind: 'regex_match', expected: 'v-model', hint: 'أضف v-model="username" إلى الحقل.' },
        { id: 'c2', label: 'استخدام v-bind (:disabled)', kind: 'regex_match', expected: ':disabled|v-bind:disabled', hint: 'أضف :disabled="!username" للزر.' }
      ]
    },
    quiz: {
      id: 'q-vue-3',
      type: 'best_choice',
      prompt: 'ما الرمز المختصر لتوجيه v-bind في قوالب Vue 3؟',
      options: [': (النقطتان الرأسيتان)', '@ (علامة آت)', '# (المربع)', '$ (الدولار)'],
      correctAnswer: ': (النقطتان الرأسيتان)',
      explanation: 'الاختصار :src يعادل تماماً v-bind:src، بينما @ هو اختصار v-on للأحداث.',
      wrongFeedback: {
        '@ (علامة آت)': '@ هو اختصار v-on للأحداث مثل @click.',
        '# (المربع)': '# هو اختصار v-slot.',
        '$ (الدولار)': 'لا يُستخدم كاختصار لـ v-bind.'
      }
    }
  },
  {
    id: 'vue-4',
    track: 'vue',
    order: 4,
    unitTitle: 'العرض الشرطي والقوائم',
    title: 'v-if و v-else و v-show',
    subtitle: 'متى نزيل العنصر من DOM ومتى نخفيه فقط بـ CSS؟',
    objective: 'اختيار التوجيه الشرطي الأنسب للأداء وسلوك دورة الحياة.',
    durationMinutes: 9,
    prerequisites: ['vue-3'],
    concepts: ['v-if', 'v-else', 'v-show'],
    relatedTerms: ['vue-v-if', 'vue-v-show'],
    steps: [
      {
        id: 'v4-s1',
        title: 'الفرق الفعلي في DOM والأداء',
        explanation: 'v-if يحذف العنصر أو ينشئه فعلياً في DOM حسب الشرط (وهذا أنسب لما لا يتغير كثيراً أو لرسائل v-else). أما v-show فيبقي العنصر في DOM ويضع style="display: none" عند الإخفاء (أنسب للأشياء التي تُفتح وتُغلق باستمرار).',
        keyPoint: 'يجب أن يأتي v-else مباشرة بعد عنصر يحمل v-if أو v-else-if بدون فواصل بينهما.'
      }
    ],
    exampleCode: `<template>
  <div class="box">
    <button @click="showDetails = !showDetails">
      {{ showDetails ? 'إخفاء التفاصيل' : 'عرض التفاصيل' }}
    </button>
    <p v-if="showDetails" class="ok">هذه التفاصيل مبنية فعلياً في DOM الآن!</p>
    <p v-else class="muted">التفاصيل مخفية عبر v-else.</p>
  </div>
</template>

<script setup>
import { ref } from 'vue'
const showDetails = ref(true)
</script>

<style scoped>
.box { padding: 14px; border-radius: 12px; background: #171c27; }
.ok { color: #3ddc97; }
.muted { color: #a0a9ba; }
</style>`,
    exampleLanguage: 'vue',
    exampleLines: [
      {
        lineNumber: 6,
        code: '    <p v-if="showDetails" class="ok">هذه التفاصيل مبنية فعلياً في DOM الآن!</p>',
        title: 'عرض شرطي حقيقي عبر v-if',
        summary: 'ينشئ الفقرة في DOM إذا كان showDetails يساوي true، ويحذفها كلياً إذا صار false.',
        tokens: [{ token: 'v-if', role: 'توجيه شرطي', meaning: 'يتحكم في وجود العنصر داخل DOM', termId: 'vue-v-if' }],
        whyNameOrPattern: 'مرتبط بـ v-else في السطر التالي للتبديل النظيف.',
        runtimeEffect: 'عند النقر يتبدل العنصر المعروض فوراً.',
        whatIfChanged: 'لو استُبدل بـ v-show لما أمكن ربطه بـ v-else!'
      }
    ],
    exercise: {
      title: 'رسالة حالة دخول بـ v-if و v-else',
      prompt: 'استخدم متغيراً isLogged = ref(false) لعرض ترحيب عند true أو رسالة "سجّل الدخول" عند false عبر v-if و v-else مع زر تبديل.',
      language: 'vue',
      starterCode: `<template>
  <div>
    <button @click="isLogged = !isLogged">تبديل الحالة</button>
    <!-- أضف فقرة v-if وأخرى v-else -->
  </div>
</template>

<script setup>
import { ref } from 'vue'
const isLogged = ref(false)
</script>`,
      solutionCode: `<template>
  <div>
    <button @click="isLogged = !isLogged">تبديل الحالة</button>
    <p v-if="isLogged">أهلاً بعودتك!</p>
    <p v-else>يرجى تسجيل الدخول للمتابعة</p>
  </div>
</template>

<script setup>
import { ref } from 'vue'
const isLogged = ref(false)
</script>`,
      hints: ['أضف v-if="isLogged" على الفقرة الأولى.', 'أضف v-else مباشرة على الفقرة الثانية.'],
      checks: [
        { id: 'c1', label: 'استخدام v-if و v-else', kind: 'regex_match', expected: 'v-if[\\s\\S]*v-else', hint: 'أضف v-if ثم v-else.' },
        { id: 'c2', label: 'ظهور نص الحالة الأولية', kind: 'vue_reactive', expected: 'الدخول', hint: 'أضف نص رسالة الدخول في v-else.' }
      ]
    },
    quiz: {
      id: 'q-vue-4',
      type: 'best_choice',
      prompt: 'إذا كان لديك تبويب أو لوحة تُبدّل ظهورها عشرات المرات في الدقيقة، فأيهما أنسب عادةً؟',
      options: ['v-show لأنها تخفي بـ CSS دون هدم وإعادة بناء DOM', 'v-if دائماً', 'v-for', 'v-model'],
      correctAnswer: 'v-show لأنها تخفي بـ CSS دون هدم وإعادة بناء DOM',
      explanation: 'تكلفة تبديل v-show منخفضة جداً للتغييرات المتكررة لأنها تغير display فقط.',
      wrongFeedback: {
        'v-if دائماً': 'v-if يعيد إنشاء وتدمير المكونات الفرعية في كل تبديل.',
        'v-for': 'v-for خاصة بتكرار القوائم.',
        'v-model': 'v-model خاصة بربط حقول الإدخال.'
      }
    }
  },
  {
    id: 'vue-5',
    track: 'vue',
    order: 5,
    unitTitle: 'العرض الشرطي والقوائم',
    title: 'عرض القوائم بـ v-for وأهمية :key',
    subtitle: 'تكرار المصفوفات ديناميكياً ومنع خلط حالة العناصر عند الحذف والترتيب',
    objective: 'عرض قوائم البيانات باستخدام v-for مع ربط :key فريد ثابت (مثل id وليس index).',
    durationMinutes: 10,
    prerequisites: ['vue-4'],
    concepts: ['v-for', ':key الفريد', 'حذف وإضافة عناصر القائمة'],
    relatedTerms: ['vue-v-for', 'vue-key'],
    steps: [
      {
        id: 'v5-s1',
        title: 'لماذا تصر Vue على :key الفريد؟',
        explanation: 'عندما تحذف مهمة من منتصف القائمة، تستخدم Vue سمة :key لتعرف بالضبط أي عنصر حُذف فلا تعيد رسم كل القائمة أو تخلط حقول الإدخال بين المهام!',
        keyPoint: 'استخدم دائماً معرف العنصر الفريد مثل :key="task.id"، وتجنب استخدام index في القوائم القابلة للحذف والفرز.'
      }
    ],
    exampleCode: `<template>
  <div class="box">
    <ul>
      <li v-for="task in tasks" :key="task.id" class="row">
        <span>{{ task.title }}</span>
        <button @click="removeTask(task.id)">حذف</button>
      </li>
    </ul>
  </div>
</template>

<script setup>
import { ref } from 'vue'
const tasks = ref([
  { id: 1, title: 'بناء هيكل HTML' },
  { id: 2, title: 'إتقان v-for و :key' }
])
function removeTask(id) {
  tasks.value = tasks.value.filter(t => t.id !== id)
}
</script>

<style scoped>
.row { display: flex; justify-content: space-between; margin-bottom: 8px; padding: 8px; background: #171c27; border-radius: 8px; }
</style>`,
    exampleLanguage: 'vue',
    exampleLines: [
      {
        lineNumber: 4,
        code: '      <li v-for="task in tasks" :key="task.id" class="row">',
        title: 'تكرار العناصر بمفتاح فريد',
        summary: 'ينشئ <li> لكل كائن في tasks ويربطه بمعرفه الفريد task.id.',
        tokens: [
          { token: 'v-for', role: 'حلقة قالب', meaning: 'تولد عناصر DOM بناءً على مصفوفة', termId: 'vue-v-for' },
          { token: ':key', role: 'معرّف تتبع', meaning: 'يحافظ على هوية كل عقدة DOM عند التعديل', termId: 'vue-key' }
        ],
        whyNameOrPattern: 'لاحظ استخدام filter() في removeTask لإزالة المهمة بنقاء تام.',
        runtimeEffect: 'عند حذف أي عنصر تختفي عقده المحددة فقط بسلاسة.',
        whatIfChanged: 'وضع :key="index" عند وجود حقول إدخال قد يربط بيانات الصف المحذوف بالصف التالي!'
      }
    ],
    exercise: {
      title: 'قائمة مهارات قابلة للعرض بـ v-for و :key',
      prompt: 'اعرض مصفوفة skills داخل <li> باستخدام v-for="skill in skills" و :key="skill.id".',
      language: 'vue',
      starterCode: `<template>
  <ul>
    <!-- أضف li بـ v-for و :key -->
  </ul>
</template>

<script setup>
import { ref } from 'vue'
const skills = ref([
  { id: 101, name: 'HTML5' },
  { id: 102, name: 'Vue 3' }
])
</script>`,
      solutionCode: `<template>
  <ul>
    <li v-for="skill in skills" :key="skill.id">
      {{ skill.name }}
    </li>
  </ul>
</template>

<script setup>
import { ref } from 'vue'
const skills = ref([
  { id: 101, name: 'HTML5' },
  { id: 102, name: 'Vue 3' }
])
</script>`,
      hints: ['<li v-for="skill in skills" :key="skill.id">{{ skill.name }}</li>'],
      checks: [
        { id: 'c1', label: 'استخدام v-for مع :key', kind: 'regex_match', expected: 'v-for[\\s\\S]*:key', hint: 'أضف v-for و :key معاً.' },
        { id: 'c2', label: 'ظهور العناصر في المعاينة', kind: 'vue_reactive', expected: 'Vue 3', hint: 'اعرض {{ skill.name }} داخل <li>.' }
      ]
    },
    quiz: {
      id: 'q-vue-5',
      type: 'best_choice',
      prompt: 'ما أفضل قيمة نمررها إلى :key داخل v-for لقائمة مهام تُضاف وتُحذف وتُرتّب؟',
      options: ['معرّف فريد ثابت مثل task.id', 'رقم الفهرس index دائماً', 'رقم عشوائي Math.random()', 'ترك :key فارغاً'],
      correctAnswer: 'معرّف فريد ثابت مثل task.id',
      explanation: 'المعرّف الثابت يضمن تتبعاً دقيقاً؛ أما Math.random() فسيجبر Vue على هدم وإعادة إنشاء كل العناصر في كل تحديث!',
      wrongFeedback: {
        'رقم الفهرس index دائماً': 'يتغير index عند الحذف أو الترتيب من البداية.',
        'رقم عشوائي Math.random()': 'يتغير في كل رندر فيدمّر الأداء وحالة الحقول.',
        'ترك :key فارغاً': 'يخالف قواعد Vue وقد يسبب أخطاء تحديث.'
      }
    }
  },
  {
    id: 'vue-6',
    track: 'vue',
    order: 6,
    unitTitle: 'الذكاء التفاعلي والمراقبة',
    title: 'computed و watch في Vue 3',
    subtitle: 'اشتقاق البيانات بكفاءة مع التخزين المؤقت، ومراقبة التغييرات الجانبية',
    objective: 'فهم متى نستخدم computed() لاحتساب قيم مشتقة ومتى نستخدم watch() للأعمال الجانبية مثل الحفظ.',
    durationMinutes: 11,
    prerequisites: ['vue-5'],
    concepts: ['computed', 'watch', 'البيانات المشتقة'],
    relatedTerms: ['vue-computed', 'vue-watch'],
    steps: [
      {
        id: 'v6-s1',
        title: 'الفرق الذهبي بين computed و watch',
        explanation: 'computed تُستخدم عندما تريد قيمة محسوبة من بيانات موجودة (مثل عدد المهام المكتملة أو المصفوفة المصفّاة) وتُخزّن النتيجة مؤقتاً (Cached). أما watch فتستمع لتغيير متغير لتنفيذ فعل جانبي مثل الحفظ في localStorage أو استدعاء API.',
        keyPoint: 'لا تخزن قيمة مشتقة في ref منفصل وتحدثها يدوياً بـ watch إذا أمكن حسابها بـ computed!'
      }
    ],
    exampleCode: `<template>
  <div class="box">
    <p>المتبقي للإنجاز: {{ remainingCount }} من {{ tasks.length }}</p>
    <p>{{ statusNotice }}</p>
    <button @click="completeFirst">إنجاز أول مهمة</button>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'

const tasks = ref([
  { id: 1, title: 'مراجعة computed', done: false },
  { id: 2, title: 'تطبيق watch', done: true }
])
const statusNotice = ref('بانتظار التغيير...')

const remainingCount = computed(() => tasks.value.filter(t => !t.done).length)

watch(remainingCount, (newVal, oldVal) => {
  statusNotice.value = \`تغير المتبقي من \${oldVal} إلى \${newVal}\`
})

function completeFirst() {
  tasks.value[0].done = !tasks.value[0].done
}
</script>`,
    exampleLanguage: 'vue',
    exampleLines: [
      {
        lineNumber: 18,
        code: 'const remainingCount = computed(() => tasks.value.filter(t => !t.done).length)',
        title: 'خاصية محسوبة تتحدث تلقائياً',
        summary: 'تحسب عدد المهام غير المكتملة وتعيد الحساب فقط إذا تغيرت tasks.',
        tokens: [{ token: 'computed', role: 'قيمة محسوبة', meaning: 'تنشئ ref للقراءة فقط مشتقاً من بيانات أخرى', termId: 'vue-computed' }],
        whyNameOrPattern: 'تضمن عدم تناقض العداد مع المصفوفة أبداً.',
        runtimeEffect: 'عند نقر الزر تتغير done فتُحدّث remainingCount تلقائياً ويشتغل watch.',
        whatIfChanged: 'نسخ القيمة يدوياً قد يجعلك تنسى تحديثها عند حذف مهمة.'
      }
    ],
    exercise: {
      title: 'حساب إجمالي السلة عبر computed',
      prompt: 'احسب totalPrice باستخدام computed(() => items.value.reduce((s, x) => s + x.price, 0)) واعرضه في القالب.',
      language: 'vue',
      starterCode: `<template>
  <div>
    <p>الإجمالي: {{ totalPrice }} ريال</p>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
const items = ref([{ name: 'كتاب', price: 40 }, { name: 'دورة', price: 60 }])
// عرّف totalPrice باستخدام computed
</script>`,
      solutionCode: `<template>
  <div>
    <p>الإجمالي: {{ totalPrice }} ريال</p>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
const items = ref([{ name: 'كتاب', price: 40 }, { name: 'دورة', price: 60 }])
const totalPrice = computed(() => items.value.reduce((sum, item) => sum + item.price, 0))
</script>`,
      hints: ['const totalPrice = computed(() => items.value.reduce((sum, x) => sum + x.price, 0))'],
      checks: [
        { id: 'c1', label: 'استخدام computed()', kind: 'regex_match', expected: 'computed\\(', hint: 'استخدم computed().' },
        { id: 'c2', label: 'ظهور الإجمالي الصحيح 100 في الواجهة', kind: 'vue_reactive', expected: '100', hint: 'تحقق من ظهور 100.' }
      ]
    },
    quiz: {
      id: 'q-vue-6',
      type: 'best_choice',
      prompt: 'أيهما أنسب لحساب المجموع الكلي لعناصر مصفوفة تتغير باستمرار؟',
      options: ['computed()', 'watch()', 'v-show', 'onMounted()'],
      correctAnswer: 'computed()',
      explanation: 'computed() مصممة خصيصاً لاشتقاق قيم من حالة تفاعلية مع التخزين المؤقت التلقائي.',
      wrongFeedback: {
        'watch()': 'watch للأعمال الجانبية كالطلب أو التخزين، وليس لحساب قيمة مشتقة.',
        'v-show': 'v-show للتحكم بالظهور البصري.',
        'onMounted()': 'onMounted تعمل مرة واحدة عند تركيب المكون.'
      }
    }
  },
  {
    id: 'vue-7',
    track: 'vue',
    order: 7,
    unitTitle: 'الأحداث والمكونات المترابطة',
    title: 'الأحداث (Events) ومعدّلاتها (@submit.prevent)',
    subtitle: 'التقاط النقرات وضغطات المفاتيح وإرسال النماذج بنظافة في Vue 3',
    objective: 'التعامل مع أحداث @click و @keyup.enter و @submit.prevent وتمرير المعاملات للدوال.',
    durationMinutes: 9,
    prerequisites: ['vue-6'],
    concepts: ['Events', '@click', 'Event Modifiers (.prevent, .enter)'],
    relatedTerms: ['vue-events'],
    steps: [
      {
        id: 'v7-s1',
        title: 'معدلات الأحداث (Modifiers) التي توفر عليك كتابة أكواد متكررة',
        explanation: 'بدل كتابة e.preventDefault() داخل كل دالة، أضف .prevent مباشرة: <form @submit.prevent="addTask">. وبدل فحص e.key === "Enter"، اكتب @keyup.enter="submit"!',
        keyPoint: 'استخدام @submit.prevent على <form> يدعم الإرسال بالزر وبمفتاح Enter معاً تلقائياً.'
      }
    ],
    exampleCode: `<template>
  <form @submit.prevent="addNote" class="box">
    <input v-model.trim="draft" placeholder="أضف ملاحظة واضغط Enter..." />
    <button type="submit">إضافة</button>
    <ul>
      <li v-for="(n, idx) in notes" :key="idx">{{ n }}</li>
    </ul>
  </form>
</template>

<script setup>
import { ref } from 'vue'
const draft = ref('')
const notes = ref(['أولى الملاحظات'])
function addNote() {
  if (!draft.value) return
  notes.value.push(draft.value)
  draft.value = ''
}
</script>`,
    exampleLanguage: 'vue',
    exampleLines: [
      {
        lineNumber: 2,
        code: '  <form @submit.prevent="addNote" class="box">',
        title: 'منع التحديث التلقائي عبر .prevent',
        summary: 'يستمع لحدث إرسال النموذج ويمنع إعادة تحميل الصفحة تلقائياً قبل استدعاء addNote.',
        tokens: [{ token: '@submit.prevent', role: 'حدث مع معدّل', meaning: 'يكافئ event.preventDefault() تلقائياً', termId: 'vue-events' }],
        whyNameOrPattern: 'يُبقي منطق addNote صافياً ومخصصاً لإضافة الملاحظة فقط.',
        runtimeEffect: 'تضاف الملاحظة للقائمة فوراً دون فقدان حالة التطبيق.',
        whatIfChanged: 'حذف .prevent يجعل النموذج يعيد تحميل الإطار ويمسح الملاحظات.'
      }
    ],
    exercise: {
      title: 'نموذج إضافة سريعة بـ @submit.prevent',
      prompt: 'اربط <form> بالحدث @submit.prevent="addItem" ليضيف النص المكتوب إلى المصفوفة items.',
      language: 'vue',
      starterCode: `<template>
  <form>
    <input v-model="text" />
    <button type="submit">أضف</button>
  </form>
  <p>العناصر: {{ items.join('، ') }}</p>
</template>

<script setup>
import { ref } from 'vue'
const text = ref('')
const items = ref(['مهمة 1'])
function addItem() {
  if (!text.value) return
  items.value.push(text.value)
  text.value = ''
}
</script>`,
      solutionCode: `<template>
  <form @submit.prevent="addItem">
    <input v-model="text" />
    <button type="submit">أضف</button>
  </form>
  <p>العناصر: {{ items.join('، ') }}</p>
</template>

<script setup>
import { ref } from 'vue'
const text = ref('')
const items = ref(['مهمة 1'])
function addItem() {
  if (!text.value) return
  items.value.push(text.value)
  text.value = ''
}
</script>`,
      hints: ['أضف @submit.prevent="addItem" إلى وسم <form>.'],
      checks: [
        { id: 'c1', label: 'استخدام @submit.prevent', kind: 'regex_match', expected: '@submit\\.prevent', hint: 'أضف @submit.prevent="addItem" لـ <form>.' },
        { id: 'c2', label: 'عمل المكون التفاعلي', kind: 'vue_reactive', expected: 'مهمة 1', hint: 'تأكد من عدم وجود أخطاء في القالب.' }
      ]
    },
    quiz: {
      id: 'q-vue-7',
      type: 'best_choice',
      prompt: 'ماذا يفعل المعدّل .prevent في @submit.prevent="save"؟',
      options: ['يستدعي event.preventDefault() لمنع إعادة تحميل الصفحة', 'يمنع تشغيل دالة save', 'يمنع الكتابة داخل الحقول', 'يحذف النموذج بعد الإرسال'],
      correctAnswer: 'يستدعي event.preventDefault() لمنع إعادة تحميل الصفحة',
      explanation: 'المعدل .prevent يمنع السلوك الافتراضي للمتصفح عند إرسال النماذج أو النقر على الروابط.',
      wrongFeedback: {
        'يمنع تشغيل دالة save': 'بل يشغل save بعد منع إعادة التحميل.',
        'يمنع الكتابة داخل الحقول': 'لا يؤثر على الكتابة.',
        'يحذف النموذج بعد الإرسال': 'يبقي النموذج في الصفحة.'
      }
    }
  },
  {
    id: 'vue-8',
    track: 'vue',
    order: 8,
    unitTitle: 'هيكلة التطبيقات بالمكونات',
    title: 'Components و Props و Emits',
    subtitle: 'تمرير البيانات للأسفل عبر defineProps وإرسال الأحداث للأعلى عبر defineEmits',
    objective: 'فهم قاعدة تدفق البيانات أحادي الاتجاه (Props Down, Events Up) وبناء مكونات متعاونة.',
    durationMinutes: 12,
    prerequisites: ['vue-7'],
    concepts: ['Components', 'Props', 'Emits', 'defineProps', 'defineEmits'],
    relatedTerms: ['vue-props', 'vue-emits'],
    steps: [
      {
        id: 'v8-s1',
        title: 'القاعدة الذهبية: Props Down, Events Up',
        explanation: 'المكوّن الأب يمرر البيانات للابن عبر Props (للقراءة فقط — لا يعدّلها الابن مباشرة!). وعندما يضغط المستخدم زراً داخل الابن (مثل حذف مهمة)، يرسل الابن إشعاراً للأب عبر emit("remove", id) ليتولى الأب تعديل المصفوفة.',
        keyPoint: 'في Vue 3.5 داخل <script setup>، تُعرّف الخصائص والأحداث عبر defineProps و defineEmits دون استيرادهما!'
      }
    ],
    exampleCode: `<template>
  <div class="box">
    <h4>مكون فرعي داخلي (TaskCard) بمحاكاة Props/Emits:</h4>
    <TaskCard :title="currentTask" @complete="handleComplete" />
    <p v-if="doneMsg" class="ok">{{ doneMsg }}</p>
  </div>
</template>

<script setup>
import { ref, defineComponent, h } from 'vue'

const currentTask = ref('تطبيق Props و Emits')
const doneMsg = ref('')

// تعريف مكون ابن توضيحي يوضح تدفق defineProps و emit:
const TaskCard = defineComponent({
  props: { title: String },
  emits: ['complete'],
  setup(props, { emit }) {
    return () => h('div', { style: 'padding:10px;border:1px solid #568bff;border-radius:10px;display:flex;justify-content:space-between;align-items:center;' }, [
      h('span', props.title),
      h('button', { onClick: () => emit('complete', props.title) }, 'إكمال')
    ])
  }
})

function handleComplete(title) {
  doneMsg.value = \`استلم الأب حدث الإكمال للمهمة: \${title}\`
}
</script>

<style scoped>
.ok { color: #3ddc97; margin-top: 8px; }
</style>`,
    exampleLanguage: 'vue',
    exampleLines: [
      {
        lineNumber: 4,
        code: '    <TaskCard :title="currentTask" @complete="handleComplete" />',
        title: 'استخدام مكون وتمرير Prop واستقبال Emit',
        summary: 'يمرر currentTask كخاصية :title ويستمع للحدث @complete الصادر من الابن.',
        tokens: [
          { token: ':title', role: 'تمرير Prop', meaning: 'ينقل البيانات من الأب للابن', termId: 'vue-props' },
          { token: '@complete', role: 'استماع Emit', meaning: 'يلتقط الحدث المرسل من الابن', termId: 'vue-emits' }
        ],
        whyNameOrPattern: 'يحفظ مصدر الحقيقة في الأب ويمنع تضارب البيانات.',
        runtimeEffect: 'النقر على زر الابن يطلق handleComplete في الأب.',
        whatIfChanged: 'تعديل الابن للـ prop مباشرة يسبب تحذيراً في Vue ولا يعدّل بيانات الأب.'
      }
    ],
    exercise: {
      title: 'مكون يستقبل عنواناً ويرسل حدث إغلاق',
      prompt: 'في المكون التالي، استخدم defineProps لاستقبال title (أو أعطه قيمة افتراضية) وأرسل حدثاً عبر emit أو دالة إكمال.',
      language: 'vue',
      starterCode: `<template>
  <div class="alert">
    <span>{{ title }}</span>
    <button @click="onAck">تم الفهم</button>
    <p v-if="acked">أُرسل التنبيه بنجاح</p>
  </div>
</template>

<script setup>
import { ref } from 'vue'
const { title = 'رسالة نظام' } = defineProps({ title: String })
const emit = defineEmits(['ack'])
const acked = ref(false)
function onAck() {
  // استدعِ emit('ack') واضبط acked.value = true
}
</script>`,
      solutionCode: `<template>
  <div class="alert">
    <span>{{ title }}</span>
    <button @click="onAck">تم الفهم</button>
    <p v-if="acked">أُرسل التنبيه بنجاح</p>
  </div>
</template>

<script setup>
import { ref } from 'vue'
const { title = 'رسالة نظام' } = defineProps({ title: String })
const emit = defineEmits(['ack'])
const acked = ref(false)
function onAck() {
  emit('ack')
  acked.value = true
}
</script>`,
      hints: ['داخل onAck اكتب emit("ack") ثم acked.value = true.'],
      checks: [
        { id: 'c1', label: 'استخدام defineProps و defineEmits و emit', kind: 'regex_match', expected: 'defineProps[\\s\\S]*defineEmits[\\s\\S]*emit\\(', hint: 'استدعِ emit("ack") داخل onAck.' },
        { id: 'c2', label: 'ظهور الرسالة في المعاينة', kind: 'vue_reactive', expected: 'رسالة نظام', hint: 'تحقق من سلامة القالب.' }
      ]
    },
    quiz: {
      id: 'q-vue-8',
      type: 'best_choice',
      prompt: 'لماذا يجب ألا يغيّر المكون الابن قيمة الـ Prop القادمة من الأب مباشرة؟',
      options: [
        'لأن الـ Props للقراءة فقط لتدفق البيانات بأمان؛ ويجب إرسال emit للأب ليُعدّل هو البيانات',
        'لأن Vue لا تدعم النصوص في Props',
        'لأن emit لا تعمل مع الأزرار',
        'لأن الـ Props تحذف عند التمرير'
      ],
      correctAnswer: 'لأن الـ Props للقراءة فقط لتدفق البيانات بأمان؛ ويجب إرسال emit للأب ليُعدّل هو البيانات',
      explanation: 'مبدأ تدفق البيانات في اتجاه واحد يجعل تتبع مصدر كل تغيير واضحاً وسهل التصحيح.',
      wrongFeedback: {
        'لأن Vue لا تدعم النصوص في Props': 'تدعم كل الأنواع.',
        'لأن emit لا تعمل مع الأزرار': 'تعمل مع أي حدث.',
        'لأن الـ Props تحذف عند التمرير': 'تبقى متفاعلة مع تغييرات الأب.'
      }
    }
  },
  {
    id: 'vue-9',
    track: 'vue',
    order: 9,
    unitTitle: 'القوالب المرنة ودورة الحياة',
    title: 'Slots و Lifecycle Hooks (onMounted / onUnmounted)',
    subtitle: 'تمرير محتوى HTML مخصص للمكونات وتنفيذ كود عند تركيبها وإزالتها',
    objective: 'تصميم بطاقات مرنة بـ <slot /> واستخدام onMounted و onUnmounted دون تسريب ذاكرة.',
    durationMinutes: 10,
    prerequisites: ['vue-8'],
    concepts: ['Slots', 'Lifecycle Hooks', 'onMounted', 'onUnmounted'],
    relatedTerms: ['vue-slots', 'vue-lifecycle'],
    steps: [
      {
        id: 'v9-s1',
        title: 'مرونة Slots وتوقيت onMounted',
        explanation: 'بدلاً من حصر البطاقة في نصوص Props، يتيح <slot /> للأب حقن أي أزرار أو أيقونات بداخلها! أما onMounted فتعمل بمجرد رسم المكون في DOM (مثالية لـ fetch أو focus)، و onUnmounted تنظف المؤقتات والمستمعات عند مغادرته.',
        keyPoint: 'لا تترك setInterval أو مستمع window يعمل بعد تدمير المكون؛ نظفه داخل onUnmounted.'
      }
    ],
    exampleCode: `<template>
  <div class="box">
    <PanelCard>
      <template #header>لوحة الإحصاءات</template>
      <p>تم تركيب المكون في الـ DOM: {{ mountedStatus }}</p>
    </PanelCard>
  </div>
</template>

<script setup>
import { ref, onMounted, defineComponent, h } from 'vue'

const mountedStatus = ref('جاري التركيب...')

onMounted(() => {
  mountedStatus.value = 'نعم — المكون جاهز في DOM ✓'
})

const PanelCard = defineComponent({
  setup(_p, { slots }) {
    return () => h('div', { style: 'padding:14px;border:1px solid #62d9e8;border-radius:12px;' }, [
      h('h4', { style: 'margin:0 0 8px;color:#62d9e8;' }, slots.header ? slots.header() : 'عنوان'),
      h('div', slots.default ? slots.default() : '')
    ])
  }
})
</script>`,
    exampleLanguage: 'vue',
    exampleLines: [
      {
        lineNumber: 15,
        code: 'onMounted(() => {',
        title: 'خطاف التركيب onMounted',
        summary: 'ينفذ الدالة تلقائياً لحظة جاهزية عناصر المكون داخل المتصفح.',
        tokens: [{ token: 'onMounted', role: 'خطاف دورة حياة', meaning: 'يعمل مرة واحدة بعد أول رندر للمكون في DOM', termId: 'vue-lifecycle' }],
        whyNameOrPattern: 'أنسب مكان للوصول لعنصر DOM أو جلب بيانات أولية.',
        runtimeEffect: 'تتغير mountedStatus فوراً إلى "جاهز في DOM".',
        whatIfChanged: 'محاولة الوصول لعناصر DOM قبل onMounted قد تعيد null.'
      }
    ],
    exercise: {
      title: 'استخدم onMounted لتحديث الحالة عند التشغيل',
      prompt: 'استورد onMounted من vue واجعله يغير قيمة readyText.value إلى "تم التحميل بنجاح".',
      language: 'vue',
      starterCode: `<template>
  <p>{{ readyText }}</p>
</template>

<script setup>
import { ref, onMounted } from 'vue'
const readyText = ref('انتظار...')
// استدعِ onMounted لتحديث readyText
</script>`,
      solutionCode: `<template>
  <p>{{ readyText }}</p>
</template>

<script setup>
import { ref, onMounted } from 'vue'
const readyText = ref('انتظار...')
onMounted(() => {
  readyText.value = 'تم التحميل بنجاح'
})
</script>`,
      hints: ['onMounted(() => { readyText.value = "تم التحميل بنجاح" })'],
      checks: [
        { id: 'c1', label: 'استخدام onMounted', kind: 'regex_match', expected: 'onMounted\\(', hint: 'استدعِ onMounted().' },
        { id: 'c2', label: 'ظهور تم التحميل بنجاح في المعاينة', kind: 'vue_reactive', expected: 'تم التحميل بنجاح', hint: 'عدّل readyText.value داخل onMounted.' }
      ]
    },
    quiz: {
      id: 'q-vue-9',
      type: 'best_choice',
      prompt: 'ما الفائدة الأساسية من خطاف onUnmounted؟',
      options: [
        'تنظيف المؤقتات والمستمعات المفتوحة عند إزالة المكون لمنع تسرب الذاكرة',
        'تشغيل الكود قبل فتح المتصفح',
        'إضافة تنسيقات CSS',
        'تعريف متغيرات جديدة في القالب'
      ],
      correctAnswer: 'تنظيف المؤقتات والمستمعات المفتوحة عند إزالة المكون لمنع تسرب الذاكرة',
      explanation: 'يحافظ تنظيف الموارد في onUnmounted على سرعة واستقرار التطبيقات طويلة الاستخدام.',
      wrongFeedback: {
        'تشغيل الكود قبل فتح المتصفح': 'يعمل عند إزالة المكون من الشجرة.',
        'إضافة تنسيقات CSS': 'التنسيقات في <style>.',
        'تعريف متغيرات جديدة في القالب': 'يحدث في <script setup>.'
      }
    }
  },
  {
    id: 'vue-10',
    track: 'vue',
    order: 10,
    unitTitle: 'المعمارية المتقدمة في Vue 3',
    title: 'Composables و Vue Router وإدارة الحالة (Pinia)',
    subtitle: 'عزل المنطق القابل لإعادة الاستخدام، التوجيه بين الصفحات، ومشاركة الحالة',
    objective: 'فهم بنية التطبيقات الكبيرة: دالة useXxx القابلة لإعادة الاستخدام، التنقل بالمسارات، ومخزن الحالة المركزي.',
    durationMinutes: 12,
    prerequisites: ['vue-9'],
    concepts: ['Composables', 'Vue Router', 'State Management (Pinia)'],
    relatedTerms: ['vue-composables', 'vue-router', 'vue-pinia'],
    steps: [
      {
        id: 'v10-s1',
        title: 'كيف نعيد استخدام المنطق التفاعلي؟ (Composables)',
        explanation: 'الـ Composable هو ببساطة دالة JavaScript تبدأ اسمها بـ use (مثل useTasks أو useCounter) وتستخدم ref و computed بداخلها ثم تعيدها، لتستدعيها في أي مكون دون تكرار الكود!',
        keyPoint: 'التفريق المعماري: Composable لإعادة استخدام منطق محلي؛ Pinia لمشاركة حالة عامة بين كل الصفحات؛ Vue Router للربط بين الصفحات والروابط.'
      }
    ],
    exampleCode: `<template>
  <div class="box">
    <h4>مثال Composable: useCounter()</h4>
    <p>العدّاد المستقل: <strong>{{ count }}</strong> (الضعف: {{ doubled }})</p>
    <button @click="inc">زيادة</button>
    <button @click="reset">تصفير</button>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'

// Composable قابل لإعادة الاستخدام في أي مكون:
function useCounter(start = 0) {
  const count = ref(start)
  const doubled = computed(() => count.value * 2)
  const inc = () => count.value++
  const reset = () => { count.value = start }
  return { count, doubled, inc, reset }
}

const { count, doubled, inc, reset } = useCounter(5)
</script>`,
    exampleLanguage: 'vue',
    exampleLines: [
      {
        lineNumber: 14,
        code: 'function useCounter(start = 0) {',
        title: 'دالة Composable بنمط use*',
        summary: 'تغلف حالة ref وقيمة computed ودوال التحكم لإعادة استخدامها في أي مكون.',
        tokens: [{ token: 'useCounter', role: 'Composable', meaning: 'دالة منطق تفاعلي قابلة للمشاركة', termId: 'vue-composables' }],
        whyNameOrPattern: 'البادئة use* هي العرف الرسمي المتفق عليه في مجتمع Vue 3.',
        runtimeEffect: 'كل استدعاء لـ useCounter يمنح المكون نسخة مستقلة من العدّاد.',
        whatIfChanged: 'نقل هذا المنطق إلى Pinia يجعله مشتركاً كنسخة واحدة بين الصفحات.'
      }
    ],
    exercise: {
      title: 'ابنِ Composable باسم useToggle',
      prompt: 'أكمل دالة useToggle(initial = false) لتعيد { isOpen, toggle } واستخدمها في القالب لتبديل نص من "مغلق" إلى "مفتوح".',
      language: 'vue',
      starterCode: `<template>
  <div>
    <p>الحالة: {{ isOpen ? 'مفتوح' : 'مغلق' }}</p>
    <button @click="toggle">تبديل</button>
  </div>
</template>

<script setup>
import { ref } from 'vue'
function useToggle(initial = false) {
  // عرّف isOpen و toggle وأرجعهما
}
const { isOpen, toggle } = useToggle(false)
</script>`,
      solutionCode: `<template>
  <div>
    <p>الحالة: {{ isOpen ? 'مفتوح' : 'مغلق' }}</p>
    <button @click="toggle">تبديل</button>
  </div>
</template>

<script setup>
import { ref } from 'vue'
function useToggle(initial = false) {
  const isOpen = ref(initial)
  const toggle = () => { isOpen.value = !isOpen.value }
  return { isOpen, toggle }
}
const { isOpen, toggle } = useToggle(false)
</script>`,
      hints: ['const isOpen = ref(initial)', 'const toggle = () => { isOpen.value = !isOpen.value }', 'return { isOpen, toggle }'],
      checks: [
        { id: 'c1', label: 'بناء Composable وإرجاع القيم', kind: 'regex_match', expected: 'return\\s*\\{\\s*isOpen', hint: 'أرجع { isOpen, toggle }.' },
        { id: 'c2', label: 'ظهور الحالة مغلق/مفتوح في المعاينة', kind: 'vue_reactive', expected: 'مغلق', hint: 'تأكد من عمل المكون بدون أخطاء.' }
      ]
    },
    quiz: {
      id: 'q-vue-10',
      type: 'best_choice',
      prompt: 'متى نلجأ لإدارة الحالة المركزية (Pinia) بدلاً من الاكتفاء بـ Props/Emits؟',
      options: [
        'عندما تحتاج صفحات أو مكونات متباعدة لمشاركة نفس البيانات مثل ملف المستخدم وسلة الشراء',
        'عندما نريد تلوين زر واحد',
        'عند كتابة صفحة HTML ثابتة',
        'لإزالة الحاجة إلى <template>'
      ],
      correctAnswer: 'عندما تحتاج صفحات أو مكونات متباعدة لمشاركة نفس البيانات مثل ملف المستخدم وسلة الشراء',
      explanation: 'تمنع Pinia ظاهرة تمرير الخصائص عبر 5 مستويات متداخلة (Prop Drilling) وتجمع الحالة في مخزن منظم.',
      wrongFeedback: {
        'عندما نريد تلوين زر واحد': 'الألوان مسؤولية CSS.',
        'عند كتابة صفحة HTML ثابتة': 'الصفحات الثابتة لا تحتاج إدارة حالة.',
        'لإزالة الحاجة إلى <template>': 'القوالب أساسية في مكونات Vue.'
      }
    }
  },
  {
    id: 'vue-11',
    track: 'vue',
    order: 11,
    unitTitle: 'المعمارية المتقدمة في Vue 3',
    title: 'ربط API وبناء التطبيقات المتكاملة',
    subtitle: 'إدارة حالات التحميل والخطأ والبيانات داخل مكونات Vue 3 الحقيقية',
    objective: 'بناء مكون متكامل يجلب بيانات عبر fetch داخل onMounted مع معالجة Loading و Error و Empty State.',
    durationMinutes: 12,
    prerequisites: ['vue-10'],
    concepts: ['API Integration', 'Loading / Error / Empty States', 'بناء التطبيقات المتكاملة'],
    relatedTerms: ['js-fetch', 'vue-lifecycle', 'vue-v-if'],
    steps: [
      {
        id: 'v11-s1',
        title: 'ثلاثية واجهة البيانات الاحترافية',
        explanation: 'أي مكون يتصل بخادم يجب أن يدير 3 حالات واضحة: (1) loading أثناء الانتظار، (2) error برسالة مفهومة وزر إعادة المحاولة عند الفشل، (3) عرض البيانات أو حالة فارغة عند النجاح!',
        keyPoint: 'استدعِ دالة الجلب داخل onMounted() واحفظ البيانات في ref().'
      }
    ],
    exampleCode: `<template>
  <div class="box">
    <h4>قائمة المهام من API:</h4>
    <p v-if="loading">جاري التحميل...</p>
    <p v-else-if="errorMsg" class="err">{{ errorMsg }}</p>
    <ul v-else>
      <li v-for="t in tasks" :key="t.id">
        {{ t.done ? '✅' : '⏳' }} {{ t.title }}
      </li>
    </ul>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'

const tasks = ref([])
const loading = ref(true)
const errorMsg = ref('')

onMounted(async () => {
  try {
    const res = await fetch('/api/tasks')
    if (!res.ok) throw new Error('فشل جلب المهام')
    tasks.value = await res.json()
  } catch (err) {
    errorMsg.value = err.message
  } finally {
    loading.value = false
  }
})
</script>

<style scoped>
.err { color: #ff647c; }
</style>`,
    exampleLanguage: 'vue',
    exampleLines: [
      {
        lineNumber: 28,
        code: '  } finally {',
        title: 'ضمان إيقاف مؤشر التحميل دائماً',
        summary: 'تُنفذ finally سواء نجح الطلب أو فشل حتى لا يظل المؤشر عالقاً في حالة loading.',
        tokens: [{ token: 'finally', role: 'كتلة ختامية', meaning: 'تُنفّذ بعد try و catch في كل الأحوال', termId: 'js-try-catch' }],
        whyNameOrPattern: 'تمنع تجمّد واجهة "جاري التحميل..." عند حدوث خطأ شبكة.',
        runtimeEffect: 'تتحول loading.value إلى false وتظهر البيانات أو رسالة الخطأ.',
        whatIfChanged: 'وضعها داخل try فقط سيبقي شاشة التحميل عالقة عند حدوث خطأ!'
      }
    ],
    exercise: {
      title: 'ربط قائمة منتجات بـ API في Vue',
      prompt: 'اجلب البيانات من "/api/products" داخل onMounted واعرض أسماء المنتجات باستخدام v-for مع حالة loading.',
      language: 'vue',
      starterCode: `<template>
  <div>
    <p v-if="loading">جاري تحميل المنتجات...</p>
    <ul v-else>
      <!-- اعرض products بـ v-for و :key -->
    </ul>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
const products = ref([])
const loading = ref(true)
onMounted(async () => {
  try {
    const res = await fetch('/api/products')
    products.value = await res.json()
  } finally {
    loading.value = false
  }
})
</script>`,
      solutionCode: `<template>
  <div>
    <p v-if="loading">جاري تحميل المنتجات...</p>
    <ul v-else>
      <li v-for="p in products" :key="p.id">{{ p.name }} — {{ p.price }}</li>
    </ul>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
const products = ref([])
const loading = ref(true)
onMounted(async () => {
  try {
    const res = await fetch('/api/products')
    products.value = await res.json()
  } finally {
    loading.value = false
  }
})
</script>`,
      hints: ['أضف <li v-for="p in products" :key="p.id">{{ p.name }}</li> داخل <ul>.'],
      checks: [
        { id: 'c1', label: 'استخدام v-for على products', kind: 'regex_match', expected: 'v-for="[^"]*products', hint: 'اعرض products بـ v-for.' },
        { id: 'c2', label: 'ظهور بيانات المنتجات المجلوبة فعلياً', kind: 'vue_reactive', expected: 'HTML', hint: 'اعرض {{ p.name }}.' }
      ]
    },
    quiz: {
      id: 'q-vue-11',
      type: 'best_choice',
      prompt: 'لماذا نضع loading.value = false داخل كتلة finally بدل وضعها نهاية try فقط؟',
      options: [
        'لضمان إيقاف مؤشر التحميل حتى لو فشل الطلب ودخل البرنامج في catch',
        'لتسريع الاتصال بالإنترنت',
        'لإخفاء أخطاء Vue',
        'لأن try لا تقبل القيم المنطقية'
      ],
      correctAnswer: 'لضمان إيقاف مؤشر التحميل حتى لو فشل الطلب ودخل البرنامج في catch',
      explanation: 'عند وقوع خطأ داخل try يقفز التنفيذ إلى catch ويتجاوز باقي try؛ لذا تضمن finally إغلاق حالة التحميل دائماً.',
      wrongFeedback: {
        'لتسريع الاتصال بالإنترنت': 'finally تنظم تدفق الحالات وليس سرعة الشبكة.',
        'لإخفاء أخطاء Vue': 'catch هي التي تتعامل مع الخطأ.',
        'لأن try لا تقبل القيم المنطقية': 'تقبل كل أنواع البيانات.'
      }
    }
  }
]

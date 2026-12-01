import * as acorn from 'acorn'
import type { CodeLanguage, CodeLineExplanation } from '@/types'

interface TokenKnowledge {
  role: string
  meaning: string
  termId?: string
}

export interface DocumentExplanationResult {
  detectedLanguage: CodeLanguage
  lines: CodeLineExplanation[]
  stats: {
    totalLines: number
    explainedLines: number
    emptyOrCommentLines: number
    htmlLines: number
    cssLines: number
    jsLines: number
    vueLines: number
  }
  syntaxWarning: string | null
}

const KNOWN_TOKENS: Record<string, TokenKnowledge> = {
  const: { role: 'كلمة تعريف ثابت', meaning: 'تُنشئ متغيراً لا يُعاد إسناده (مرجعه ثابت)', termId: 'js-const' },
  let: { role: 'كلمة تعريف متغير', meaning: 'تُنشئ متغيراً قابلاً لإعادة التعيين لاحقاً', termId: 'js-let' },
  var: { role: 'تعريف متغير قديم', meaning: 'يُفضل استبدالها بـ const أو let لتفادي مشاكل النطاق', termId: 'js-scope' },
  function: { role: 'تعريف دالة', meaning: 'تُنشئ دالة قابلة للاستدعاء وتقبل معاملات', termId: 'js-function' },
  return: { role: 'إرجاع قيمة', meaning: 'تُنهي الدالة وتُعيد النتيجة للمستدعي', termId: 'js-return' },
  if: { role: 'شرط', meaning: 'يفحص تعبيراً منطقياً وينفذ الكتلة عند تحققه', termId: 'js-if-else' },
  else: { role: 'البديل الشرطي', meaning: 'ينفذ إذا لم يتحقق شرط if', termId: 'js-if-else' },
  switch: { role: 'تفرع متعدد الحالات', meaning: 'يقارن قيمة واحدة بعدة حالات case منظمة', termId: 'js-switch' },
  for: { role: 'حلقة تكرار', meaning: 'تكرر كتلة أوامر عدداً محدداً من المرات', termId: 'js-for' },
  while: { role: 'حلقة شرطية', meaning: 'تكرر ما دام الشرط يساوي true', termId: 'js-while' },
  import: { role: 'استيراد وحدة', meaning: 'يجلب دوال أو مكتبات من ملف أو حزمة أخرى', termId: 'js-modules' },
  export: { role: 'تصدير وحدة', meaning: 'يجعل الدالة أو المتغير متاحاً للملفات الأخرى', termId: 'js-modules' },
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
  shift: { role: 'حذف من البداية', meaning: 'تحذف أول عنصر من المصفوفة وتُرجعه', termId: 'js-shift-unshift' },
  unshift: { role: 'إضافة للبداية', meaning: 'تُضيف عنصراً في بداية المصفوفة', termId: 'js-shift-unshift' },
  'document.querySelector': {
    role: 'اختيار عنصر DOM',
    meaning: 'يجلب أول عنصر في الصفحة يطابق محدد CSS الممرر',
    termId: 'js-queryselector'
  },
  querySelector: {
    role: 'اختيار عنصر DOM',
    meaning: 'يبحث عن أول عنصر مطابق لمحدد CSS داخل الصفحة أو الحاوية',
    termId: 'js-queryselector'
  },
  addEventListener: {
    role: 'مستمع حدث',
    meaning: 'يربط تفاعل المستخدم (مثل النقر أو الإدخال) بدالة تنفيذية',
    termId: 'js-event-listener'
  },
  'console.log': { role: 'طباعة للتحقق', meaning: 'تُظهر قيمة التعبير في سجل Console أثناء التطوير', termId: 'js-console' },
  'JSON.stringify': { role: 'تحويل لنص JSON', meaning: 'تحوّل كائناً أو مصفوفة إلى نص للحفظ أو الإرسال', termId: 'js-json' },
  'JSON.parse': { role: 'تحويل لكائن JS', meaning: 'تُعيد نص JSON إلى كائن أو مصفوفة قابلة للاستخدام', termId: 'js-json' },
  localStorage: { role: 'تخزين المتصفح', meaning: 'يحفظ بيانات نصية محلياً في المتصفح', termId: 'js-localstorage' },
  fetch: { role: 'جلب بيانات', meaning: 'يرسل طلباً غير متزامن ويعيد Promise بالاستجابة', termId: 'js-fetch' },
  async: { role: 'دالة غير متزامنة', meaning: 'تُتيح استخدام await داخل الدالة وتُرجع Promise', termId: 'js-async-await' },
  await: { role: 'انتظار وعد', meaning: 'تُعلّق تنفيذ السطر التالي حتى يكتمل الـ Promise', termId: 'js-async-await' },
  try: { role: 'مراقبة أخطاء', meaning: 'يجرّب تنفيذ كود قد يفشل ويمرر الخطأ إلى catch', termId: 'js-try-catch' },
  catch: { role: 'التقاط خطأ', meaning: 'يعالج الخطأ بأمان دون توقف كامل البرنامج', termId: 'js-try-catch' },
  'v-model': { role: 'ربط ثنائي الاتجاه', meaning: 'يربط قيمة حقل الإدخال بالمتغير التفاعلي تلقائياً', termId: 'vue-v-model' },
  'v-for': { role: 'تكرار عناصر القالب', meaning: 'يُولّد عناصر HTML لكل عنصر في مصفوفة', termId: 'vue-v-for' },
  'v-if': { role: 'عرض شرطي حقيقي', meaning: 'يُضيف العنصر أو يزيله كلياً من DOM حسب الشرط', termId: 'vue-v-if' },
  'v-else': { role: 'الفرع البديل في القالب', meaning: 'يعرض هذا العنصر إذا لم يتحقق شرط v-if السابق', termId: 'vue-v-if' },
  'v-show': { role: 'إخفاء بصري', meaning: 'يُبقي العنصر في DOM ويتحكم في display: none', termId: 'vue-v-show' },
  ':key': { role: 'مفتاح تتبع فريد', meaning: 'يمكّن Vue من تتبع كل عنصر بدقة عند إعادة الترتيب', termId: 'vue-key' },
  '@click': { role: 'مستمع نقر Vue', meaning: 'اختصار v-on:click لتشغيل دالة عند نقر المستخدم', termId: 'vue-events' },
  '@submit': { role: 'مستمع إرسال نموذج Vue', meaning: 'يشغّل دالة مخصصة عند إرسال النموذج', termId: 'vue-events' },
  '===': { role: 'مساواة صارمة', meaning: 'تقارن القيمة والنوع معاً دون تحويل ضمني', termId: 'js-strict-equality' },
  '!==': { role: 'عدم مساواة صارم', meaning: 'تفحص اختلاف القيمة أو النوع بدقة', termId: 'js-strict-equality' },
  '=>': { role: 'سهم الدالة السهمية', meaning: 'يربط المعاملات بجسم الدالة المختصرة', termId: 'js-arrow-function' },
  '=': { role: 'عامل الإسناد', meaning: 'يخزن القيمة الموجودة على اليمين داخل المتغير على اليسار', termId: 'js-const' },
  '[]': { role: 'مصفوفة فارغة', meaning: 'تُنشئ قائمة فارغة جاهزة لاستقبال العناصر لاحقاً', termId: 'js-array' },
  '()': { role: 'أقواس الاستدعاء', meaning: 'تستدعي الدالة لتنفيذها وإرجاع نتيجتها', termId: 'js-function' }
}

interface CssPropGuide {
  title: string
  responsibility: string
  role: string
  termId: string
  why: string
  whatIf: string
}

const CSS_PROPERTIES: Record<string, CssPropGuide> = {
  padding: {
    title: 'الحشوة الداخلية (Padding)',
    responsibility: 'المسافة الداخلية الفاصلة بين محتوى العنصر وحدوده (الإطار)',
    role: 'توسيع مساحة التنفس داخل العنصر دون تغيير المسافة مع العناصر الخارجية',
    termId: 'css-margin-padding',
    why: 'تعطي النص والأزرار مساحة مريحة داخل البطاقات وتمنع التصاق المحتوى بالحواف.',
    whatIf: 'حذفها أو تقليلها يجعل المحتوى ملتصقاً بالإطار ويُفقد التصميم توازنه البصري.'
  },
  'padding-top': {
    title: 'الحشوة العلوية (padding-top)',
    responsibility: 'المسافة الداخلية من الجهة العلوية فقط داخل العنصر',
    role: 'ضبط الفراغ الداخلي أعلى المحتوى',
    termId: 'css-margin-padding',
    why: 'مفيدة عندما نحتاج مساحة إضافية من الأعلى فقط دون تعديل بقية الجهات.',
    whatIf: 'تعديل القيمة يرفع أو يخفض بداية المحتوى داخل الصندوق.'
  },
  'padding-bottom': {
    title: 'الحشوة السفلية (padding-bottom)',
    responsibility: 'المسافة الداخلية من الجهة السفلية فقط داخل العنصر',
    role: 'ضبط الفراغ الداخلي أسفل المحتوى',
    termId: 'css-margin-padding',
    why: 'تمنح متنفساً بصرياً أسفل النصوص أو الأقسام قبل انتهاء البطاقة.',
    whatIf: 'تقليلها يقرب الحافة السفلية للصندوق من آخر سطر محتوى.'
  },
  'padding-left': {
    title: 'الحشوة اليسرى (padding-left)',
    responsibility: 'المسافة الداخلية من الجهة اليسرى داخل العنصر',
    role: 'ضبط الفراغ الداخلي يسار المحتوى',
    termId: 'css-margin-padding',
    why: 'تتحكم في البعد الداخلي عن الحد الأيسر للصندوق.',
    whatIf: 'في التصاميم العربية (RTL) يفضل أحياناً padding-inline لتتكيف مع الاتجاه تلقائياً.'
  },
  'padding-right': {
    title: 'الحشوة اليمنى (padding-right)',
    responsibility: 'المسافة الداخلية من الجهة اليمنى داخل العنصر',
    role: 'ضبط الفراغ الداخلي يمين المحتوى',
    termId: 'css-margin-padding',
    why: 'تمنح بداية النص العربي مسافة مناسبة عن يمين الحاوية.',
    whatIf: 'نقصها يجعل الحرف الأول ملاصقاً للحد الأيمن.'
  },
  'padding-inline': {
    title: 'الحشوة الأفقية الذكية (padding-inline)',
    responsibility: 'المسافة الداخلية على محور القراءة الأفقي (يمين ويسار تلقائياً حسب RTL/LTR)',
    role: 'ضبط الحشوة الجانبية بما يتوافق مع اتجاه اللغة',
    termId: 'css-margin-padding',
    why: 'أسلوب CSS حديث ممتاز للمواقع العربية والإنجليزية معاً.',
    whatIf: 'تغييرها يوسع أو يضيّق هوامش الجوانب الداخلية فوراً.'
  },
  'padding-block': {
    title: 'الحشوة العمودية الذكية (padding-block)',
    responsibility: 'المسافة الداخلية أعلى وأسفل العنصر',
    role: 'ضبط الارتفاع الداخلي المريح في الأعلى والأسفل',
    termId: 'css-margin-padding',
    why: 'اختصار حديث أوضح من تكرار padding-top و padding-bottom.',
    whatIf: 'تقليل القيمة يضغط ارتفاع البطاقة أو الزر عمودياً.'
  },
  margin: {
    title: 'الهامش الخارجي (Margin)',
    responsibility: 'المسافة الخارجية الفاصلة بين هذا العنصر والعناصر المجاورة له',
    role: 'إبعاد العنصر عن غيره أو توسيطه أفقياً عبر auto',
    termId: 'css-margin-padding',
    why: 'تنظّم التباعد الخارجي بين البطاقات والأقسام وتمنع تكدسها.',
    whatIf: 'إذا أُزيل الهامش تلتصق العناصر ببعضها مباشرة؛ وإذا كان 0 auto فلن يتوسط العنصر.'
  },
  'margin-top': {
    title: 'الهامش الخارجي العلوي (margin-top)',
    responsibility: 'يدفع العنصر للأسفل تاركاً مسافة خارجية فوقه',
    role: 'فصل العنصر عمودياً عما يسبقه في الصفحة',
    termId: 'css-margin-padding',
    why: 'يفصل العناوين أو الأقسام عما قبلها بانتظام.',
    whatIf: 'تعديل الرقم يرفع العنصر للأعلى أو يدفعه للأسفل.'
  },
  'margin-bottom': {
    title: 'الهامش الخارجي السفلي (margin-bottom)',
    responsibility: 'يترك مسافة خارجية أسفل العنصر تفصله عما يليه',
    role: 'منع التصاق العنصر بالعنصر التالي تحته',
    termId: 'css-margin-padding',
    why: 'قاعدة شائعة لبناء إيقاع عمودي مريح بين الفقرات والبطاقات.',
    whatIf: 'جعله 0 يلصق العنصر مباشرة بالعنصر الذي تحته.'
  },
  'margin-left': {
    title: 'الهامش الخارجي الأيسر (margin-left)',
    responsibility: 'المسافة الخارجية من جهة اليسار',
    role: 'دفع العنصر بعيداً عن العنصر المجاور يساراً',
    termId: 'css-margin-padding',
    why: 'يضبط الإزاحة الأفقية للعناصر المنفردة.',
    whatIf: 'إذا استخدمت margin-left: auto داخل Flex فستدفع العنصر لأقصى اليمين.'
  },
  'margin-right': {
    title: 'الهامش الخارجي الأيمن (margin-right)',
    responsibility: 'المسافة الخارجية من جهة اليمين',
    role: 'دفع العنصر بعيداً عن الجهة اليمنى',
    termId: 'css-margin-padding',
    why: 'يحدد الفراغ الخارجي على يمين الصندوق.',
    whatIf: 'تغييره يغير التموضع الأفقي بالنسبة للعناصر المجاورة.'
  },
  'margin-inline': {
    title: 'الهامش الأفقي الذكي (margin-inline)',
    responsibility: 'الهوامش الخارجية يميناً ويساراً (أو توسيط العنصر عبر auto)',
    role: 'موازنة العنصر أفقياً داخل الحاوية',
    termId: 'css-margin-padding',
    why: 'استخدام margin-inline: auto هي الطريقة الحديثة لتوسيط حاوية عرضها محدد.',
    whatIf: 'إزالتها تلغي التوسيط وتجعل الحاوية تبدأ من طرف السطر.'
  },
  width: {
    title: 'العرض (Width)',
    responsibility: 'تحديد العرض المطلوب للعنصر على الشاشة',
    role: 'ضبط المساحة الأفقية التي يشغلها العنصر',
    termId: 'css-box-model',
    why: 'يمنح التصميم قياسات متزنة ومقروءة بدل التمدد العشوائي.',
    whatIf: 'استخدام رقم ثابت مثل 900px بدون max-width قد يسبب شريط تمرير أفقي على الجوال!'
  },
  'max-width': {
    title: 'أقصى عرض مسموح (max-width)',
    responsibility: 'يمنع العنصر من التمدد أكثر من هذا الحد في الشاشات الكبيرة مع بقائه مرناً في الشاشات الصغيرة',
    role: 'جعل التصميم متجاوباً ومقروءاً في الحاسوب والجوال معاً',
    termId: 'css-box-model',
    why: 'أهم قاعدة لتصميم حاويات متجاوبة تحافظ على طول سطر مريح للعين.',
    whatIf: 'لو استبدلناها بـ width ثابت فقد يخرج العنصر خارج شاشة الجوال.'
  },
  'min-width': {
    title: 'أدنى عرض مسموح (min-width)',
    responsibility: 'يمنع العنصر من الانكماش لأقل من هذا الحد',
    role: 'حماية الأزرار والأعمدة من التضييق المفرط',
    termId: 'css-box-model',
    why: 'يضمن بقاء النص أو الزر واضحاً ولا يتكسر بشكل مشوه.',
    whatIf: 'إذا كانت القيمة كبيرة جداً على الجوال فقد تسبب تجاوزاً أفقياً.'
  },
  height: {
    title: 'الارتفاع (Height)',
    responsibility: 'تحديد الارتفاع الصريح للعنصر',
    role: 'ضبط الطول العمودي للصندوق أو الصورة أو القسم',
    termId: 'css-box-model',
    why: 'يُستخدم لتثبيت ارتفاع شريط أو أيقونة أو قسم واجهة (مثل 100vh لملء الشاشة).',
    whatIf: 'تحديد height ثابت لصندوق يحتوي نصاً متغيراً قد يقص النص؛ غالباً min-height أكثر أماناً.'
  },
  'min-height': {
    title: 'أدنى ارتفاع (min-height)',
    responsibility: 'يضمن أن لا يقل ارتفاع العنصر عن حد معين مع سماحه بالتمدد إذا زاد المحتوى',
    role: 'حماية التوازن البصري مع المرونة للنصوص الطويلة',
    termId: 'css-box-model',
    why: 'يمنع خروج النص خارج البطاقة إذا طال الكلام.',
    whatIf: 'تغييره يقلص أو يكبر الحد الأدنى لارتفاع القسم.'
  },
  'max-height': {
    title: 'أقصى ارتفاع (max-height)',
    responsibility: 'يقيد ارتفاع العنصر عند هذا الحد',
    role: 'منع تمدد القوائم أو الصناديق بشكل مبالغ فيه',
    termId: 'css-box-model',
    why: 'يُدمج عادة مع overflow-y: auto لإضافة تمرير داخلي عند امتلاء القائمة.',
    whatIf: 'بدون overflow قد يتسرب المحتوى الزائد فوق العناصر الأخرى.'
  },
  'box-sizing': {
    title: 'طريقة حساب مقاس الصندوق (box-sizing)',
    responsibility: 'تحديد هل يدخل الـ padding والحدود ضمن العرض الكلي أم يُضافان فوقه',
    role: 'ضمان دقة القياسات عند اختيار border-box',
    termId: 'css-box-model',
    why: 'قيمة border-box تجعل width: 100% + padding لا يتجاوز 100% أبداً.',
    whatIf: 'تركها على الافتراضي content-box قد يكبر العنصر فوق المتوقع عند إضافة padding.'
  },
  display: {
    title: 'نظام العرض والتخطيط (display)',
    responsibility: 'تحديد كيف يتصرف العنصر في الصفحة وكيف يرتب أبناءه (Flex / Grid / Block / إخفاء)',
    role: 'التحكم الأساسي في هندسة التخطيط واصطفاف العناصر',
    termId: 'css-display',
    why: 'هو المفتاح الرئيسي لتحويل العناصر إلى صفوف أو شبكات مرنة أو إخفائها.',
    whatIf: 'تغيير display من flex إلى block سيجعل العناصر تصطف فوق بعضها وتُعطل خصائص Flex.'
  },
  'flex-direction': {
    title: 'اتجاه Flexbox',
    responsibility: 'يحدد هل تصطف عناصر Flex أفقياً (row) أم عمودياً (column)',
    role: 'ضبط المحور الرئيسي لتوزيع الأبناء',
    termId: 'css-flexbox',
    why: 'يسمح بقلب التخطيط بين أفقي للحاسوب وعمودي للجوال بسطر واحد.',
    whatIf: 'عكسه يبدل وظيفة justify-content و align-items تبعاً للمحور.'
  },
  'flex-wrap': {
    title: 'التفاف عناصر Flex (flex-wrap)',
    responsibility: 'يسمح للعناصر بالنزول إلى سطر جديد عند ضيق المساحة',
    role: 'منع انضغاط العناصر أو خروجها عن الشاشة',
    termId: 'css-flexbox',
    why: 'أساسي للتصميم المتجاوب في البطاقات والوسوم (Badges).',
    whatIf: 'جعله nowrap يجبر جميع الأبناء على البقاء في صف واحد حتى لو انضغطت.'
  },
  'justify-content': {
    title: 'محاذاة المحور الرئيسي (justify-content)',
    responsibility: 'التحكم في توزيع المسافات ومحاذاة العناصر (توسيط، تباعد متساوٍ، بداية، نهاية)',
    role: 'ضبط التوزيع الأفقي عادة في صف Flex أو محاور Grid',
    termId: 'css-flexbox',
    why: 'يحقق محاذاة احترافية مثل space-between للشريط العلوي أو center للتوسيط.',
    whatIf: 'لا يعمل إلا إذا كان للعنصر الأب display: flex أو display: grid.'
  },
  'align-items': {
    title: 'محاذاة المحور المتقاطع (align-items)',
    responsibility: 'ضبط محاذاة العناصر عمودياً (في الصف الأفقي) أو أفقياً (في العمود)',
    role: 'توسيط الأيقونات والنصوص والأزرار على خط واحد متناسق',
    termId: 'css-flexbox',
    why: 'يمنع تفاوت ارتفاعات الأزرار والنصوص بجانب بعضها.',
    whatIf: 'تغييره إلى stretch يجعل كل الأبناء يتمددون بنفس ارتفاع أطول عنصر.'
  },
  flex: {
    title: 'نسبة تمدد وانكماش العنصر (flex)',
    responsibility: 'يحدد نصيب العنصر الابن من المساحة الفارغة داخل حاوية Flex',
    role: 'جعل العنصر يتمدد ليملأ الفراغ (مثل flex: 1) أو يأخذ حجماً مرناً',
    termId: 'css-flexbox',
    why: 'يختصر flex-grow و flex-shrink و flex-basis في تعليمة واحدة.',
    whatIf: 'بدون flex: 1 سيشغل العنصر حجم محتواه فقط ويترك باقي الشريط فارغاً.'
  },
  'grid-template-columns': {
    title: 'تقسيم أعمدة الشبكة (Grid Columns)',
    responsibility: 'يحدد عدد الأعمدة وعرض كل عمود داخل شبكة CSS Grid',
    role: 'بناء شبكات بطاقات ولوحات تحكم دقيقة ومتجاوبة',
    termId: 'css-grid',
    why: 'يتيح إنشاء أعمدة مرنة تتكيف تلقائياً مثل repeat(auto-fit, minmax(...)).',
    whatIf: 'تغيير هذه القيمة يغير عدد الأعمدة في السطر الواحد فوراً.'
  },
  'grid-template-rows': {
    title: 'تقسيم صفوف الشبكة (Grid Rows)',
    responsibility: 'يحدد ارتفاعات صفوف الشبكة في CSS Grid',
    role: 'تنظيم التوزيع العمودي للصفوف داخل الحاوية الشبكية',
    termId: 'css-grid',
    why: 'يعطي تحكماً صريحاً بارتفاع كل صف مثل الرأس والمحتوى والتذييل.',
    whatIf: 'حذفه يجعل المتصفح يحدد ارتفاع كل صف تلقائياً حسب محتواه.'
  },
  gap: {
    title: 'الفجوة بين العناصر (gap)',
    responsibility: 'يترك مسافة متساوية بين العناصر المتجاورة داخل Flex أو Grid دون هوامش معقدة',
    role: 'ترتيب الفراغات بين الأعمدة والصفوف بسطر واحد نظيف',
    termId: 'css-flexbox',
    why: 'أفضل من margin في التباعد الشبكي لأنه لا يضيف فراغاً زائداً على الحواف الخارجية.',
    whatIf: 'تصفيره يلصق كل البطاقات أو الأزرار ببعضها مباشرة.'
  },
  color: {
    title: 'لون النص (color)',
    responsibility: 'تحديد لون الخط للنصوص والأيقونات النصية داخل العنصر',
    role: 'ضبط وضوح القراءة والتباين اللوني للنص',
    termId: 'css-color-bg',
    why: 'التباين الجيد بين color و background أساسي لراحة العين وقابلية الوصول.',
    whatIf: 'اختيار لون قريب من لون الخلفية يجعل النص غير مقروء.'
  },
  background: {
    title: 'الخلفية الكاملة (background)',
    responsibility: 'تحديد لون الخلفية أو تدرّجها اللوني أو صورتها خلف المحتوى',
    role: 'تلوين الصندوق أو إضافة تدرج/صورة جمالية له',
    termId: 'css-color-bg',
    why: 'تمنح البطاقات والأزرار والصفحات هويتها البصرية وتميّزها.',
    whatIf: 'تعديلها يغير مظهر الخلفية بالكامل أو يكشف لون الأب خلفها.'
  },
  'background-color': {
    title: 'لون الخلفية (background-color)',
    responsibility: 'تعيين لون خلفية صلب أو شبه شفاف (RGBA/HSLA) للعنصر',
    role: 'تمييز حدود العنصر وإبراز تباين النص',
    termId: 'css-color-bg',
    why: 'أسرع وأوضح خاصية لوضع لون موحد للخلفية.',
    whatIf: 'إزالتها تجعل الخلفية شفافة وتُظهر ما تحت العنصر.'
  },
  'background-image': {
    title: 'صورة أو تدرج الخلفية (background-image)',
    responsibility: 'وضع صورة (url) أو تدرج لوني (gradient) كخلفية للعنصر',
    role: 'إضافة عمق بصري أو إضاءات خلف البطاقات والأقسام',
    termId: 'css-color-bg',
    why: 'تجعل الواجهة حيوية وحديثة دون إضافة وسوم <img> في HTML.',
    whatIf: 'عدم وضع لون احتياطي خلفها قد يظهر نصاً باهتاً إذا فشل تحميل الصورة.'
  },
  'font-size': {
    title: 'حجم الخط (font-size)',
    responsibility: 'التحكم في كِبَر أو صِغَر حجم الخط المقروء',
    role: 'بناء التسلسل البصري بين العناوين والفقرات والتفاصيل',
    termId: 'css-typography',
    why: 'الأحجام المتدرجة (مثل rem أو clamp) توجه عين القارئ لأهم المعلومات أولاً.',
    whatIf: 'تصغيره جداً يرهق القارئ، وتكبيره بإفراط قد يكسر الأسطر في الجوال.'
  },
  'font-weight': {
    title: 'سماكة الخط (font-weight)',
    responsibility: 'تحديد ثقل الخط (رفيع، عادي، متوسط، عريض Bold)',
    role: 'إبراز الكلمات المهمة والعناوين والأزرار',
    termId: 'css-typography',
    why: 'يميز العنوان (700/600) عن النص العادي (400) بوضوح دون تغيير اللون.',
    whatIf: 'استخدام وزن غير مدعوم في الخط يجعله المتصفح أقرب وزن متاح.'
  },
  'font-family': {
    title: 'نوع الخط (font-family)',
    responsibility: 'اختيار عائلة الخط المستخدمة لكتابة النص مع خطوط احتياطية',
    role: 'منح الموقع طابعاً عربياً أنيقاً أو خطاً أحادي العرض للأكواد',
    termId: 'css-typography',
    why: 'دائماً نضع أكثر من خط احتياطي (fallback) ليظهر خط مناسب على كل جهاز.',
    whatIf: 'إذا لم يوجد الخط الأول وكان الاحتياطي مفقوداً يعود المتصفح للخط الافتراضي البسيط.'
  },
  'line-height': {
    title: 'ارتفاع السطر (line-height)',
    responsibility: 'المسافة العمودية بين أسطر الفقرة الواحدة',
    role: 'تحسين راحة القراءة وخصوصاً للنصوص العربية المشكلة أو الطويلة',
    termId: 'css-typography',
    why: 'القيمة 1.5 إلى 1.7 تعطي النصوص العربية توازناً مريحاً تمنع تداخل الأسطر.',
    whatIf: 'جعله 1 أو أقل يسبب تلاصق الأسطر وصعوبة القراءة.'
  },
  'text-align': {
    title: 'محاذاة النص (text-align)',
    responsibility: 'توجيه النص لليمين أو اليسار أو المنتصف (center)',
    role: 'ترتيب محاذاة العناوين والأزرار والفقرات',
    termId: 'css-typography',
    why: 'في المواقع العربية تضمن start أو right بداية صحيحة دون اضطراب.',
    whatIf: 'توسيط فقرات طويلة جداً بـ center يُتعب القارئ أثناء تتبع بداية السطر.'
  },
  'text-decoration': {
    title: 'زخرفة النص (text-decoration)',
    responsibility: 'إضافة أو إزالة الخط أسفل أو فوق النص (مثل إزالة الخط تحت الروابط بـ none)',
    role: 'تحسين شكل أزرار الروابط <a> وجعلها أنيقة',
    termId: 'css-typography',
    why: 'الروابط تأتي افتراضياً بخط سفلي، و none تجعل أزرار التنقل أنظف.',
    whatIf: 'إذا أزلت الخط عن رابط داخل فقرة نصية فاجعل لونه واضحاً ليعرف المستخدم أنه رابط.'
  },
  border: {
    title: 'الإطار والحدود (border)',
    responsibility: 'رسم خط إطار حول حواف العنصر بسماكة ونمط ولون محدد',
    role: 'تحديد حدود البطاقات والحقول والأزرار بوضوح',
    termId: 'css-border-radius',
    why: 'تختصر border-width و border-style و border-color في سطر واحد.',
    whatIf: 'نسيان نوع الخط (مثل solid) يختفي معه الإطار تماماً! وفي الأزرار قد يجعل border: none الزر مسطحاً.'
  },
  'border-radius': {
    title: 'استدارة الزوايا (border-radius)',
    responsibility: 'تنعيم وتدوير زوايا العنصر بدل الزوايا الحادة (أو جعله دائرياً بـ 50% / 999px)',
    role: 'إعطاء الواجهة طابعاً عصرياً ناعماً في البطاقات والأزرار والصور',
    termId: 'css-border-radius',
    why: 'القيم المعتدلة (8px إلى 16px) مريحة للعين، و 50% تحوّل المربع لدائرة.',
    whatIf: 'جعله 0 يعيد الحواف حادة ومربعة تماماً.'
  },
  'box-shadow': {
    title: 'ظل الصندوق (box-shadow)',
    responsibility: 'إضافة ظل أو توهج حول العنصر لمنحه عمقاً ثلاثي الأبعاد',
    role: 'رفع البطاقات والأزرار بصرياً عن الخلفية وإبراز طبقتها',
    termId: 'css-color-bg',
    why: 'الظلال الناعمة تعبر عن ارتفاع العنصر أو تفاعله عند التمرير.',
    whatIf: 'المبالغة في وضوح الظل تجعل التصميم ثقيلاً ومزدحماً.'
  },
  'backdrop-filter': {
    title: 'تأثير الزجاج الضبابي (backdrop-filter)',
    responsibility: 'تطبيق تمويه (blur) أو تعديل لوني على ما يقع خلف العنصر الشفاف',
    role: 'صناعة تأثير الزجاج المصنفر (Glassmorphism) في الأشرطة والنوافذ',
    termId: 'css-color-bg',
    why: 'يعطي عمقاً فخماً عندما تكون الخلفية شبه شفافة (rgba).',
    whatIf: 'لا يظهر أثره إلا إذا كانت خلفية العنصر نفسه شفافة جزئياً.'
  },
  opacity: {
    title: 'الشفافية الكلية (opacity)',
    responsibility: 'التحكم في درجة وضوح أو شفافية العنصر ومحتواه معاً (من 0 مخفي إلى 1 كامل)',
    role: 'تخفيف العناصر غير النشطة أو عمل تأثيرات ظهور متدرجة',
    termId: 'css-color-bg',
    why: 'يُستخدم بكثرة مع transition لإنشاء حركة اختفاء وظهور سلسة.',
    whatIf: 'القيمة 0 تخفي العنصر بصرياً لكنه يبقى يشغل مكانه وقد يستقبل نقرات ما لم نضبط pointer-events.'
  },
  overflow: {
    title: 'إدارة المحتوى الفائض (overflow)',
    responsibility: 'يحدد ما يحدث إذا زاد المحتوى أو الصور عن مقاس الصندوق (قص hidden، أو تمرير auto)',
    role: 'منع خروج الصور أو الأكواد عن حدود البطاقة وتدمير التخطيط',
    termId: 'css-display',
    why: 'مهم مع border-radius لتقص الصور داخله بدقة، ومع الصناديق المحدودة للتمرير.',
    whatIf: 'overflow: hidden قد يخفي قوائم منسدلة أو ظلالاً خارجة عن الصندوق إذا لم ننتبه.'
  },
  position: {
    title: 'نظام التموضع (position)',
    responsibility: 'تحديد طريقة تموضع العنصر: عادي، نسبي، مطلق، ثابت (fixed)، أو لاصق (sticky)',
    role: 'تثبيت الشريط العلوي أو وضع شارات وأزرار في زوايا محددة',
    termId: 'css-position',
    why: 'يعطي حرية وضع عناصر فوق بعضها خارج التدفق التقليدي.',
    whatIf: 'استخدام absolute بدون ضبط position: relative على الحاوية الأب يربط العنصر بالصفحة كلها!'
  },
  top: {
    title: 'الإزاحة من الأعلى (top)',
    responsibility: 'يحدد المسافة بين الحافة العلوية للعنصر وحافة مرجعه (مع position غير static)',
    role: 'ضبط ارتفاع عنصر متموضع أو لاصق (sticky/fixed/absolute)',
    termId: 'css-position',
    why: 'مثلاً top: 0 مع position: sticky يثبت الشريط عند أعلى الشاشة أثناء التمرير.',
    whatIf: 'لا يعمل إطلاقاً إذا كان position للعنصر على القيمة الافتراضية static.'
  },
  bottom: {
    title: 'الإزاحة من الأسفل (bottom)',
    responsibility: 'يحدد بعد العنصر المتموضع عن الحافة السفلية لمرجعه',
    role: 'تثبيت أزرار عائمة أو تلميحات في أسفل الحاوية أو الشاشة',
    termId: 'css-position',
    why: 'شائع مع الأزرار العائمة أسفل الشاشة.',
    whatIf: 'لا يؤثر إذا لم يكن العنصر بوضع relative أو absolute أو fixed أو sticky.'
  },
  left: {
    title: 'الإزاحة من اليسار (left)',
    responsibility: 'يحدد بعد العنصر المتموضع عن الحافة اليسرى لمرجعه',
    role: 'تحريك عنصر مطلق أو ثابت أفقياً نحو اليمين من طرف اليسار',
    termId: 'css-position',
    why: 'يضبط موقع الإشعارات والشارات بدقة.',
    whatIf: 'عدم تفعيل position المناسب يجعل هذه الخاصية بلا تأثير.'
  },
  right: {
    title: 'الإزاحة من اليمين (right)',
    responsibility: 'يحدد بعد العنصر المتموضع عن الحافة اليمنى لمرجعه',
    role: 'وضع شارة إغلاق أو قائمة في الجانب الأيمن للحاوية',
    termId: 'css-position',
    why: 'مثالي لتثبيت عناصر الركن الأيمن بدون حساب عرض الشاشة.',
    whatIf: 'وضع left و right معاً بدون width قد يمدد العنصر بين الطرفين.'
  },
  'z-index': {
    title: 'ترتيب الطبقات (z-index)',
    responsibility: 'يحدد أي عنصر يظهر فوق الآخر عندما تتراكب العناصر في الصفحة',
    role: 'ضمان ظهور النوافذ المنبثقة والقوائم فوق باقي محتوى الصفحة',
    termId: 'css-position',
    why: 'الأرقام الأكبر تأتي للأمام والأصغر تبقى في الخلف.',
    whatIf: 'لا يعمل إلا على العناصر ذات position محدد أو أبناء Flex/Grid.'
  },
  transform: {
    title: 'التحويل الهندسي (transform)',
    responsibility: 'تحريك العنصر (translate) أو تكبيره (scale) أو تدويره (rotate) بسلاسة عبر كرت الشاشة',
    role: 'إضافة تفاعلات حيوية دون التسبب في إعادة حساب تخطيط الصفحة',
    termId: 'css-transform',
    why: 'تحريك العنصر بـ transform أسرع وأكثر سلاسة من تغيير top أو margin.',
    whatIf: 'لا يؤثر على مساحة العناصر المجاورة لأنه يعمل في طبقة الرسم البصري فقط.'
  },
  transition: {
    title: 'الانتقال الحركي السلس (transition)',
    responsibility: 'يحول التغيير المفاجئ في اللون أو الحجم أو الموقع إلى حركة انسيابية خلال زمن محدد',
    role: 'إضفاء نعومة واحترافية عند التمرير :hover أو تغيير الحالات',
    termId: 'css-transition',
    why: 'بدون transition يقفز الزر أو يتبدل اللون بلمح البصر بشكل جاف.',
    whatIf: 'جعله طويلاً جداً (مثل 2s) يجعل الواجهة تبدو بطيئة الاستجابة.'
  },
  animation: {
    title: 'الحركة المستمرة (animation)',
    responsibility: 'تشغيل سلسلة إطارات حركية (@keyframes) بشكل متكرر أو لمرة واحدة',
    role: 'تحريك مؤشرات التحميل أو الظهور المتدرج أو النبض',
    termId: 'css-animation',
    why: 'تعمل تلقائياً دون الحاجة لـ :hover أو تدخل المستخدم.',
    whatIf: 'كثرة الحركات اللانهائية تشتت القارئ ويجب احترام تفضيل reduce-motion.'
  },
  cursor: {
    title: 'شكل مؤشر الفأرة (cursor)',
    responsibility: 'تغيير شكل سهم الفأرة فوق العنصر (مثل pointer اليد القابلة للنقر)',
    role: 'إخبار المستخدم بصرياً بأن هذا العنصر قابل للنقر أو السحب أو غير متاح',
    termId: 'css-pseudo-classes',
    why: 'الأزرار المخصصة من div أو البطاقات التفاعلية تحتاج pointer لتبدو قابلة للنقر.',
    whatIf: 'تركها افتراضياً على زر قد يوحي للمستخدم أنه نص عادي لا يُضغط.'
  },
  'object-fit': {
    title: 'احتواء الصورة (object-fit)',
    responsibility: 'يحدد كيف تملأ الصورة (<img>) مقاسها المحدد بدون مطّ وتشويه (مثل cover لملء الإطار)',
    role: 'حماية نسب الصور داخل البطاقات الدائرية والمستطيلة',
    termId: 'css-box-model',
    why: 'قيمة cover تقص الحواف الزائدة بذكاء وتحافظ على تناسق ملامح الصورة.',
    whatIf: 'بدونها تتمدد الصورة أفقياً أو عمودياً وتبدو ممطوطة ومشوهة.'
  }
}

interface HtmlTagGuide {
  title: string
  responsibility: string
  role: string
  termId: string
  isVoid?: boolean
}

const HTML_TAGS: Record<string, HtmlTagGuide> = {
  html: { title: 'جذر مستند HTML', responsibility: 'الوسم الأب الأكبر الذي يضم كامل صفحة الويب', role: 'بداية المستند وتحديد لغته واتجاهه', termId: 'html-head-body' },
  head: { title: 'رأس الصفحة (غير مرئي)', responsibility: 'يحتوي إعدادات الصفحة والترميز والعنوان وروابط CSS (لا يظهر داخل الصفحة نفسها)', role: 'تعريف بيانات الميتا والخطوط والأنماط للمتصفح', termId: 'html-head-body' },
  meta: { title: 'بيانات وصفية (meta)', responsibility: 'يمرر إعدادات مهمة للمتصفح مثل ترميز UTF-8 وتجاوب الشاشة (viewport)', role: 'ضبط عرض الصفحة على الجوال ودعم اللغة العربية', termId: 'html-head-body', isVoid: true },
  title: { title: 'عنوان التبويب (title)', responsibility: 'النص الذي يظهر أعلى تبويب المتصفح وفي نتائج البحث', role: 'تسمية الصفحة للمستخدم ومحركات البحث', termId: 'html-head-body' },
  link: { title: 'ربط مورد خارجي (link)', responsibility: 'يربط الصفحة بملفات CSS خارجية أو أيقونات وخطوط', role: 'استيراد ملفات التنسيق والأيقونة', termId: 'html-head-body', isVoid: true },
  body: { title: 'جسم الصفحة المرئي (body)', responsibility: 'كل ما يُكتب داخل هذا الوسم هو ما يراه المستخدم فعلياً في الشاشة', role: 'الحاوية الرئيسية لجميع محتويات الصفحة', termId: 'html-head-body' },
  header: { title: 'ترويسة دلالية (header)', responsibility: 'يمثل مقدمة الصفحة أو الشريط العلوي والشعار', role: 'بناء هيكل دلالي واضح لقسم البداية', termId: 'html-semantic' },
  nav: { title: 'قائمة التنقل (nav)', responsibility: 'يحتوي روابط التنقل الرئيسية بين صفحات أو أقسام الموقع', role: 'مساعدة قارئات الشاشة ومحركات البحث في تمييز الروابط', termId: 'html-semantic' },
  main: { title: 'المحتوى الأساسي (main)', responsibility: 'يحوي المحتوى الرئيسي الفريد للصفحة', role: 'تحسين إمكانية الوصول والقفز السريع للمحتوى', termId: 'html-semantic' },
  section: { title: 'قسم موضوعي (section)', responsibility: 'يجمع مجموعة عناصر تشترك في موضوع أو وظيفة واحدة داخل الصفحة', role: 'تقسيم الصفحة إلى أقسام واضحة ومنظمة', termId: 'html-semantic' },
  article: { title: 'محتوى مستقل (article)', responsibility: 'مقال أو بطاقة منتج أو منشور قائم بذاته يمكن مشاركته منفصلاً', role: 'تمثيل وحدة محتوى متكاملة دلالياً', termId: 'html-semantic' },
  aside: { title: 'محتوى جانبي (aside)', responsibility: 'شريط جانبي أو بطاقة ملاحظة مرتبطة جانبياً بالمحتوى الأساسي', role: 'فصل المحتوى الثانوي عن الرئيسي', termId: 'html-semantic' },
  footer: { title: 'تذييل الصفحة (footer)', responsibility: 'الجزء السفلي الخاص بالحقوق أو الروابط السريعة أو معلومات التواصل', role: 'إنهاء الصفحة أو البطاقة بهيكل دلالي واضح', termId: 'html-semantic' },
  div: { title: 'حاوية عامة (div)', responsibility: 'صندوق تجميع عام يُستخدم لترتيب وتنسيق مجموعة عناصر بالـ CSS', role: 'تغليف العناصر لتطبيق Grid أو Flexbox أو بطاقة عليها', termId: 'html-elements' },
  span: { title: 'حاوية نصية سطرية (span)', responsibility: 'لتلوين أو تمييز كلمة أو جزء صغير داخل سطر واحد دون كسر السطر', role: 'تنسيق قطعة نصية محددة وسط فقرة', termId: 'html-paragraph' },
  h1: { title: 'العنوان الرئيسي الأكبر (h1)', responsibility: 'أهم عنوان في الصفحة ويُفضل وجود واحد رئيسي منه لوضوح الترتيب', role: 'تعريف الموضوع الأول للصفحة', termId: 'html-headings' },
  h2: { title: 'عنوان فرعي مستوى ثاني (h2)', responsibility: 'عنوان رئيسي للأقسام الداخلية تحت h1', role: 'تقسيم المحتوى إلى عناوين رئيسية مفهومة', termId: 'html-headings' },
  h3: { title: 'عنوان فرعي مستوى ثالث (h3)', responsibility: 'عنوان للبطاقات أو التفريعات داخل قسم h2', role: 'ترتيب هرمي متدرج للنصوص', termId: 'html-headings' },
  h4: { title: 'عنوان فرعي دقيق (h4)', responsibility: 'عنوان ثانوي صغير داخل البطاقات أو القوائم', role: 'تفصيل أجزاء صغيرة من الواجهة', termId: 'html-headings' },
  h5: { title: 'عنوان فرعي (h5)', responsibility: 'مستوى عنوان فرعي إضافي عند التفرع العميق', role: 'تسمية تفصيلية صغيرة', termId: 'html-headings' },
  h6: { title: 'أصغر عنوان دلالي (h6)', responsibility: 'أدنى مستوى في هرم العناوين الستة', role: 'وسم عنوان دقيق', termId: 'html-headings' },
  p: { title: 'فقرة نصية (p)', responsibility: 'يعرض فقرة نصية منظمة مع فراغ افتراضي قبلها وبعدها', role: 'كتابة الجمل والوصف بشكل مقروء', termId: 'html-paragraph' },
  a: { title: 'رابط تشعبي (a)', responsibility: 'ينقل المستخدم عند النقر إلى صفحة أو موقع أو قسم آخر عبر href', role: 'إنشاء روابط التنقل بين الصفحات', termId: 'html-link' },
  img: { title: 'عنصر صورة (img)', responsibility: 'يعرض صورة في الصفحة عبر مسار src ووصف بديل alt للوضوح وإمكانية الوصول', role: 'عرض الصور والوسائط البصرية', termId: 'html-img', isVoid: true },
  ul: { title: 'قائمة غير مرتبة (ul)', responsibility: 'حاوية لقائمة عناصر نقطية مترابطة (تُرتب بوسوم li بالداخل)', role: 'تنظيم القوائم والخصائص والروابط', termId: 'html-lists' },
  ol: { title: 'قائمة مرقمة (ol)', responsibility: 'حاوية لقائمة خطوات متسلسلة بالأرقام 1، 2، 3...', role: 'عرض التعليمات والخطوات المرتبة', termId: 'html-lists' },
  li: { title: 'عنصر قائمة (li)', responsibility: 'يمثل بنداً واحداً داخل قائمة ul أو ol', role: 'فصل كل عنصر قائمة كبند مستقل', termId: 'html-lists' },
  table: { title: 'جدول بيانات (table)', responsibility: 'يعرض بيانات مهيكلة في صفوف وأعمدة', role: 'تنظيم الجداول والتقارير الرقمية', termId: 'html-table' },
  tr: { title: 'صف جدول (tr)', responsibility: 'يمثل صفاً أفقياً واحداً داخل الجدول', role: 'تجميع خلايا الصف الواحد', termId: 'html-table' },
  th: { title: 'خلية رأس عمود (th)', responsibility: 'عنوان عمود أو صف في الجدول بخط بارز ودلالي', role: 'تسمية أعمدة الجدول', termId: 'html-table' },
  td: { title: 'خلية بيانات جدول (td)', responsibility: 'تعرض قيمة حقل واحد داخل صف الجدول', role: 'عرض محتوى الجدول', termId: 'html-table' },
  button: { title: 'زر تفاعلي (button)', responsibility: 'عنصر نقر حقيقي لتنفيذ إجراء (تشغيل دالة أو إرسال نموذج)', role: 'توفير تفاعل متوافق مع الفأرة ولوحة المفاتيح', termId: 'html-button' },
  form: { title: 'نموذج إدخال (form)', responsibility: 'يجمع حقول الإدخال لالتقاط بيانات المستخدم وإرسالها عند الضغط على submit', role: 'تنظيم نماذج التسجيل والبحث والتواصل', termId: 'html-form' },
  label: { title: 'تسمية حقل (label)', responsibility: 'يربط النص التوضيحي بحقل الإدخال لتحسين سهولة الاستخدام وإمكانية الوصول', role: 'جعل النقر على التسمية ينقل المؤشر داخل الحقل', termId: 'html-input' },
  input: { title: 'حقل إدخال (input)', responsibility: 'يسمح للمستخدم بكتابة نص أو رقم أو كلمة مرور أو اختيار تاريخ', role: 'استقبال مدخلات المستخدم التفاعلية', termId: 'html-input', isVoid: true },
  textarea: { title: 'مربع نص متعدد الأسطر (textarea)', responsibility: 'حقل إدخال واسع لكتابة رسائل أو ملاحظات أو أكواد طويلة', role: 'استقبال النصوص متعددة الأسطر', termId: 'html-input' },
  select: { title: 'قائمة منسدلة (select)', responsibility: 'تسمح للمستخدم باختيار قيمة من مجموعة خيارات محددة', role: 'توحيد الإدخال ومنع الأخطاء الإملائية', termId: 'html-input' },
  option: { title: 'خيار داخل قائمة (option)', responsibility: 'يمثل خياراً واحداً داخل قائمة select', role: 'تعريف الخيارات المتاحة للاختيار', termId: 'html-input' },
  template: { title: 'قسم قالب الواجهة Vue (<template>)', responsibility: 'يحتوي هيكل HTML والتوجيهات التفاعلية التي يعرضها مكون Vue', role: 'فصل بنية الواجهة عن منطق Script والتنسيق Style', termId: 'vue-sfc' },
  script: { title: 'قسم البرمجة والتفاعل (<script>)', responsibility: 'يربط الصفحة أو المكون بكود JavaScript أو منطق Vue التفاعلي', role: 'تشغيل المنطق والأحداث والتخزين وجلب البيانات', termId: 'vue-script-setup' },
  style: { title: 'قسم التنسيقات (<style>)', responsibility: 'يضم قواعد CSS المسؤولة عن ألوان الصفحة وأبعادها وترتيبها', role: 'تطبيق الأناقة والتصميم مباشرة داخل الملف', termId: 'css-selectors' },
  br: { title: 'كسر سطر إجباري (br)', responsibility: 'ينقل النص بعده لسطر جديد داخل الفقرة', role: 'فاصل سطر نصي بسيط', termId: 'html-paragraph', isVoid: true },
  hr: { title: 'خط فاصل أفقي (hr)', responsibility: 'يرسم خطاً فاصلاً بين موضوعين داخل المحتوى', role: 'فصل بصري ودلالي للأقسام', termId: 'html-paragraph', isVoid: true }
}

const VOID_HTML_TAGS = new Set(
  Object.entries(HTML_TAGS)
    .filter(([, g]) => g.isVoid)
    .map(([tag]) => tag)
)

/**
 * Automatically detects whether pasted code is HTML, CSS, JavaScript, or Vue 3 SFC.
 */
export function detectCodeLanguage(sourceCode: string): CodeLanguage {
  const code = sourceCode.trim()
  if (!code) return 'javascript'

  const hasVueMacroOrDirective =
    /<\s*script\s+setup|<\/template>|\b(defineProps|defineEmits|ref|reactive|computed|watch|onMounted)\s*\(|\bv-(model|for|if|else|show|bind|on)\b|@click|@submit|:key\b/.test(
      code
    )
  if (hasVueMacroOrDirective) return 'vue'

  const hasHtmlDocOrTags =
    /<!DOCTYPE\s+html/i.test(code) ||
    /<\/?(html|head|body|header|main|section|footer|div|span|h[1-6]|p|button|input|form|ul|ol|li|a|img|table|style|script)\b[^>]*>/i.test(
      code
    )
  if (hasHtmlDocOrTags) return 'html'

  const cssPropLines = (
    code.match(/^\s*([a-z-]+|--[a-zA-Z0-9_-]+)\s*:\s*[^;{}]+;\s*$/gm) || []
  ).length
  const hasCssBlocks =
    /(^|\n)\s*(@media|@keyframes|:root|body|html|[.#*a-zA-Z][a-zA-Z0-9_.:[\]="\s>*+~,-]*)\s*\{[^}]*\}/m.test(code) ||
    /^\s*@(media|keyframes|import|font-face)\b/m.test(code)
  const hasJsSyntax =
    /\b(const|let|var|function|return|import|export|async|await|console\.log|document\.|localStorage)\b|=>/.test(code)

  if ((cssPropLines >= 1 || hasCssBlocks) && !hasJsSyntax) return 'css'

  return 'javascript'
}

function makeCommentOrEmpty(
  lineCode: string,
  lineNumber: number,
  lang: CodeLanguage,
  isCommentLine: boolean
): CodeLineExplanation {
  const trimmed = lineCode.trim()
  const isEmpty = !trimmed && !isCommentLine
  return {
    lineNumber,
    code: lineCode,
    title: isCommentLine || trimmed ? 'تعليق توضيحي (Comment)' : 'سطر فارغ للتنظيم',
    summary:
      isCommentLine || trimmed
        ? 'هذا السطر تعليق توضيحي يقرأه المبرمجون لفهم الكود، ويتجاهله المتصفح تماماً عند التنفيذ.'
        : 'سطر فارغ يترك مسافة بصرية مريحة لفصل الكتل البرمجية وجعل الكود أسهل قراءة.',
    tokens: [],
    whyNameOrPattern: 'الفراغات والتعليقات المنظمة تجعل صيانة وتطوير الكود أسهل على الفريق وعليك لاحقاً.',
    runtimeEffect: 'لا ينفذ المتصفح أي إجراء برمجي أو بصري في هذا السطر.',
    whatIfChanged: 'حذف السطر الفارغ أو التعليق لا يغير نتيجة تشغيل الصفحة، لكنه قد يقلل وضوح التنظيم.',
    detectedLang: lang,
    responsibilityBadge: isEmpty ? 'فراغ تنظيمي' : 'تعليق توضيحي',
    isEmpty
  }
}

function describePaddingMarginValues(prop: string, rawVal: string): string | null {
  const val = rawVal.replace(/\s*!important\s*$/i, '').trim()
  const baseProp = prop.startsWith('padding') ? 'الحشوة الداخلية' : 'الهامش الخارجي'
  const parts = val.split(/\s+/).filter(Boolean)

  if (prop === 'margin' && parts.length === 2 && parts[0] === '0' && parts[1] === 'auto') {
    return `${baseProp}: 0 من الأعلى والأسفل، و auto لليمين واليسار لتوسيط العنصر أفقياً في منتصف المساحة المتاحة تلقائياً`
  }
  if ((prop === 'margin' || prop === 'margin-inline') && parts.length === 1 && parts[0] === 'auto') {
    return `${baseProp}: قيمة auto توزع الفراغ المتبقي بالتساوي لتوسيط العنصر`
  }
  if (parts.length === 1 && (prop === 'padding' || prop === 'margin')) {
    return `${baseProp} من جميع الجهات الأربع (أعلى، يمين، أسفل، يسار) بمقدار ${parts[0]}`
  }
  if (parts.length === 2 && (prop === 'padding' || prop === 'margin')) {
    return `${baseProp}: ${parts[0]} للأعلى والأسفل، و ${parts[1]} لليمين واليسار`
  }
  if (parts.length === 3 && (prop === 'padding' || prop === 'margin')) {
    return `${baseProp}: ${parts[0]} للأعلى، ${parts[1]} لليمين واليسار، و ${parts[2]} للأسفل`
  }
  if (parts.length === 4 && (prop === 'padding' || prop === 'margin')) {
    return `${baseProp} بالترتيب: ${parts[0]} أعلى، ${parts[1]} يمين، ${parts[2]} أسفل، ${parts[3]} يسار`
  }
  return null
}

function describeCssSelector(selector: string): string {
  const clean = selector.trim()
  if (clean === ':root') return 'جذر المستند بالكامل (يُستخدم عادة لتعريف متغيرات CSS العامة --var)'
  if (clean === '*') return 'جميع عناصر الصفحة بلا استثناء (مُحدِّد عام)'
  if (clean === 'body') return 'جسم الصفحة بالكامل (الخلفية العامة والخط الافتراضي والهوامش)'
  if (clean === 'html') return 'المستند الجذري (لتحديد حجم الخط الأساسي أو التمرير السلس)'
  if (clean.includes(':hover')) {
    return `حالة التفاعل عند تمرير مؤشر الفأرة فوق (${clean.replace(':hover', '') || 'العنصر'})`
  }
  if (clean.includes(':focus')) {
    return `حالة التركيز عند الضغط أو التنقل بلوحة المفاتيح داخل (${clean.replace(/:focus.*/, '') || 'الحقل'})`
  }
  if (clean.includes(':active')) {
    return `لحظة النقر الفعلي بالضغط على (${clean.replace(':active', '') || 'العنصر'})`
  }
  if (clean.startsWith('.')) return `كل عنصر يحمل الفئة (Class): ${clean}`
  if (clean.startsWith('#')) return `العنصر الفريد صاحب المعرّف (ID): ${clean}`
  return `العناصر المطابقة للمُحدِّد (${clean})`
}

function explainCssValueToken(val: string, tokens: CodeLineExplanation['tokens']) {
  const varMatches = [...val.matchAll(/var\((--[a-zA-Z0-9_-]+)/g)]
  for (const m of varMatches) {
    tokens.push({
      token: m[1],
      role: 'متغير CSS',
      meaning: `يقرأ القيمة المحفوظة داخل المتغير المخصص ${m[1]} لتوحيد الألوان والمقاسات`,
      termId: 'css-variables'
    })
  }
}

function explainCssLine(
  lineCode: string,
  lineNumber: number,
  cssStack: { selector: string; kind: 'rule' | 'media' | 'keyframes' | 'atrule'; startLine: number }[]
): CodeLineExplanation {
  const trimmed = lineCode.trim()
  const activeSelector =
    [...cssStack].reverse().find((item) => item.kind === 'rule')?.selector ||
    cssStack[cssStack.length - 1]?.selector ||
    ''

  // Closing brace
  if (trimmed === '}' || trimmed === '};') {
    const popped = cssStack.pop()
    const targetName = popped ? popped.selector : 'القاعدة السابقة'
    return {
      lineNumber,
      code: lineCode,
      title: `إغلاق كتلة تنسيق ${targetName}`,
      summary: popped
        ? `يُنهي هذا القوس نطاق تنسيقات "${popped.selector}" التي بدأت في السطر ${popped.startLine}.`
        : 'يُنهي كتلة قواعد التنسيق الحالية في CSS.',
      tokens: [{ token: '}', role: 'قوس إغلاق', meaning: `يغلق نطاق التنسيق الخاص بـ ${targetName}`, termId: 'css-selectors' }],
      whyNameOrPattern: 'الأقواس المعقوصة { } تحصر بدقة أي خصائص تخص المحدد المعني دون أن تتسرب لغيره.',
      runtimeEffect: 'يكمل محرك التنسيق قراءة القاعدة التالية بعد انتهاء هذه الكتلة.',
      whatIfChanged: 'نسيان قوس الإغلاق } يعطل جميع قواعد CSS التي تليه في الملف!',
      detectedLang: 'css',
      responsibilityBadge: 'نهاية كتلة CSS',
      scopeContext: popped?.selector,
      primaryTermId: 'css-selectors'
    }
  }

  // @media rule
  if (trimmed.startsWith('@media')) {
    const condMatch = trimmed.match(/@media\s*(.+?)\s*\{?$/)
    const condition = condMatch ? condMatch[1] : trimmed
    cssStack.push({ selector: `@media ${condition}`, kind: 'media', startLine: lineNumber })
    const maxW = condition.match(/max-width\s*:\s*(\d+px)/)
    const minW = condition.match(/min-width\s*:\s*(\d+px)/)
    const condMeaning = maxW
      ? `تُطبق التنسيقات بداخله فقط عندما يكون عرض الشاشة ${maxW[1]} فأقل (مثل الجوال والتابلت).`
      : minW
        ? `تُطبق التنسيقات بداخله عندما يكون عرض الشاشة ${minW[1]} فأكبر.`
        : `تُطبق التنسيقات بداخله عند تحقق شرط الاستعلام: ${condition}.`
    return {
      lineNumber,
      code: lineCode,
      title: `استعلام تجاوب الشاشات (@media)`,
      summary: `مسؤول عن جعل التصميم متجاوباً مع مقاسات الشاشات المختلفة: ${condMeaning}`,
      tokens: [
        { token: '@media', role: 'قاعدة استعلام الوسائط', meaning: 'تفعّل مجموعة تنسيقات مخصصة لحجم شاشة أو وضع معين', termId: 'css-media-query' },
        { token: condition, role: 'شرط التفعيل', meaning: condMeaning, termId: 'css-media-query' }
      ],
      whyNameOrPattern: 'بدون @media يظهر موقع الحاسوب ضيقاً أو متداخلاً على شاشات الجوال الصغيرة.',
      runtimeEffect: 'يفحص المتصفح عرض نافذة المستخدم ويُشغل أو يوقف هذا البلوك تلقائياً عند تغيير الحجم.',
      whatIfChanged: 'تغيير العرض الرقمي يغير نقطة التحول (Breakpoint) بين تصميم الحاسوب والجوال.',
      detectedLang: 'css',
      responsibilityBadge: 'تجاوب الشاشات (@media)',
      scopeContext: condition,
      primaryTermId: 'css-media-query'
    }
  }

  // @keyframes rule
  if (trimmed.startsWith('@keyframes')) {
    const nameMatch = trimmed.match(/@keyframes\s+([a-zA-Z0-9_-]+)/)
    const animName = nameMatch ? nameMatch[1] : 'animation'
    cssStack.push({ selector: `@keyframes ${animName}`, kind: 'keyframes', startLine: lineNumber })
    return {
      lineNumber,
      code: lineCode,
      title: `تعريف حركة متسلسلة (@keyframes ${animName})`,
      summary: `يُعرّف مراحل حركة مخصصة باسم "${animName}" لتشغيلها لاحقاً عبر خاصية animation.`,
      tokens: [
        { token: '@keyframes', role: 'تعريف إطارات الحركة', meaning: 'يحدد خط زمني لتغير الشكل أو الموقع من البداية للنهاية', termId: 'css-animation' },
        { token: animName, role: 'اسم الحركة', meaning: 'الاسم الذي يُستدعى داخل property: animation', termId: 'css-animation' }
      ],
      whyNameOrPattern: 'تسمية الحركة باسم وصفي يسهل إعادة استخدامها في عدة عناصر بالصفحة.',
      runtimeEffect: 'يحفظ المتصفح خطوات الحركة جاهزة ليطبقها على أي عنصر يطلبها.',
      whatIfChanged: 'تغيير الاسم يستدعي تحديثه أيضاً في خاصية animation للعناصر التي تستخدمه.',
      detectedLang: 'css',
      responsibilityBadge: 'حركة CSS (@keyframes)',
      scopeContext: animName,
      primaryTermId: 'css-animation'
    }
  }

  // Selector opening line ending with {
  if (trimmed.endsWith('{')) {
    const selector = trimmed.slice(0, -1).trim()
    const targetMeaning = describeCssSelector(selector)
    const pseudo = /:(hover|focus|active|nth-child|before|after|first-child|last-child)/.test(selector)
    const termId = pseudo ? 'css-pseudo-classes' : 'css-selectors'
    cssStack.push({ selector, kind: 'rule', startLine: lineNumber })
    return {
      lineNumber,
      code: lineCode,
      title: `استهداف وتنسيق (${selector})`,
      summary: `هذا السطر مسؤول عن اختيار ${targetMeaning} لفتح كتلة الخصائص الشكلية التي ستُطبق عليه.`,
      tokens: [
        { token: selector, role: 'مُحدِّد CSS (Selector)', meaning: targetMeaning, termId },
        { token: '{', role: 'بداية الكتلة', meaning: 'يفتح نطاق الخصائص التي ستطبق على هذا المحدد' }
      ],
      whyNameOrPattern: 'اختيار أسماء فئات (Classes) واضحة مثل .card أو .hero-btn يجعل التصميم سهلاً في القراءة والتعديل.',
      runtimeEffect: 'يبحث محرك المتصفح عن جميع عناصر HTML المطابقة لهذا المحدد لتطبيق الخصائص التالية عليها.',
      whatIfChanged: 'تغيير اسم الفئة في CSS دون تحديثه في وسم class داخل HTML يجعل كل التنسيقات بالداخل غير مطبقة!',
      detectedLang: 'css',
      responsibilityBadge: 'مُحدِّد عناصر CSS',
      scopeContext: selector,
      primaryTermId: termId
    }
  }

  // Single CSS property declaration: prop: value;
  const cleanDecl = trimmed.replace(/\/\*.*?\*\//g, '').trim()
  const colonIdx = cleanDecl.indexOf(':')
  if (colonIdx > 0) {
    const prop = cleanDecl.slice(0, colonIdx).trim().toLowerCase()
    const val = cleanDecl.slice(colonIdx + 1).replace(/;$/, '').trim()
    const scopeText = activeSelector ? ` داخل "${activeSelector}"` : ''

    // Custom CSS variable declaration (--my-color: ...)
    if (prop.startsWith('--')) {
      const tokens: CodeLineExplanation['tokens'] = [
        { token: prop, role: 'متغير CSS مخصص', meaning: `اسم المتغير الذي سيخزن القيمة ${val}`, termId: 'css-variables' },
        { token: val, role: 'القيمة المخزنة', meaning: 'القيمة المشتركة التي يمكن استدعاؤها بـ var(...)', termId: 'css-variables' }
      ]
      explainCssValueToken(val, tokens)
      return {
        lineNumber,
        code: lineCode,
        title: `تعريف متغير تصميم (${prop})`,
        summary: `مسؤول عن حفظ القيمة "${val}" في متغير التصميم "${prop}"${scopeText} لإعادة استخدامه عبر var(${prop}).`,
        tokens,
        whyNameOrPattern: 'متغيرات CSS تتيح تغيير لون أو مسافة واحدة في مكان واحد فتتحدث في كامل الموقع.',
        runtimeEffect: `يسجل المتصفح قيمة "${val}" للمتغير ${prop} ضمن هذا النطاق.`,
        whatIfChanged: 'تعديل هذه القيمة هنا يغيّر تلقائياً شكل كل عنصر يعتمد على var(' + prop + ').',
        detectedLang: 'css',
        responsibilityBadge: 'متغير تصميم CSS',
        scopeContext: activeSelector || undefined,
        primaryTermId: 'css-variables'
      }
    }

    const guide = CSS_PROPERTIES[prop]
    let detailedSummary: string
    const shorthandNote =
      prop.startsWith('padding') || prop.startsWith('margin') ? describePaddingMarginValues(prop, val) : null

    if (guide) {
      if (shorthandNote) {
        detailedSummary = `هذا السطر${scopeText ? ` (${scopeText.trim()})` : ''} مسؤول عن ضبط ${shorthandNote}.`
      } else if (prop === 'display') {
        const displayExplain =
          val.includes('flex')
            ? 'يفعّل نظام الصفوف/الأعمدة المرن Flexbox لترتيب العناصر الأبناء بمرونة ومحاذاة دقيقة'
            : val.includes('grid')
              ? 'يفعّل نظام الشبكة Grid لتقسيم الحاوية إلى أعمدة وصفوف متناسقة'
              : val === 'none'
                ? 'يُخفي العنصر تماماً من الصفحة دون حجز مكان له'
                : val === 'inline-block'
                  ? 'يجمع بين البقاء في نفس السطر وإمكانية أخذ عرض وارتفاع وحشوة'
                  : `يضبط طريقة العرض إلى ${val}`
        detailedSummary = `هذا السطر مسؤول عن ${displayExplain}${scopeText}.`
      } else {
        detailedSummary = `هذا السطر مسؤول عن ${guide.responsibility}${scopeText} بالقيمة "${val}".`
      }
    } else {
      detailedSummary = `تُطبّق هذه القاعدة خاصية التنسيق "${prop}" بالقيمة "${val}"${scopeText}.`
    }

    const resolvedTermId =
      prop === 'display' && val.includes('flex')
        ? 'css-flexbox'
        : prop === 'display' && val.includes('grid')
          ? 'css-grid'
          : guide?.termId || 'css-selectors'

    const tokens: CodeLineExplanation['tokens'] = [
      {
        token: prop,
        role: 'خاصية CSS',
        meaning: guide ? guide.responsibility : `تتحكم في سمة التصميم ${prop}`,
        termId: resolvedTermId
      },
      {
        token: val,
        role: 'القيمة المطبقة',
        meaning: shorthandNote || (guide ? guide.role : `تمنح الخاصية قيمتها الفعلية (${val})`),
        termId: val.includes('var(') ? 'css-variables' : resolvedTermId
      }
    ]
    explainCssValueToken(val, tokens)

    return {
      lineNumber,
      code: lineCode,
      title: guide ? `${guide.title}: ${val}` : `قاعدة CSS: ${prop}`,
      summary: detailedSummary,
      tokens,
      whyNameOrPattern: guide
        ? guide.why
        : 'فصل كل جانب شكلي في خاصية واضحة يسهل معاينتها وضبطها دون تعقيد.',
      runtimeEffect: `يُحدّث محرك التخطيط والرسم في المتصفح شكل ${activeSelector || 'العنصر'} وفق ${prop}: ${val}.`,
      whatIfChanged: guide
        ? `${guide.whatIf} ونسيان الفاصلة المنقوطة ; قد يكسر السطر التالي.`
        : `تغيير "${val}" يبدل النتيجة الشكلية مباشرة، ونسيان الفاصلة المنقوطة ; يعطل القاعدة التالية.`,
      detectedLang: 'css',
      responsibilityBadge: guide ? guide.title.split('(')[0].trim() : `CSS: ${prop}`,
      scopeContext: activeSelector || undefined,
      primaryTermId: resolvedTermId
    }
  }

  return {
    lineNumber,
    code: lineCode,
    title: `تعليمة CSS`,
    summary: `جزء من قواعد تنسيق CSS${activeSelector ? ` داخل "${activeSelector}"` : ''}.`,
    tokens: [{ token: trimmed, role: 'مقطع CSS', meaning: 'يساهم في صياغة المحدد أو القاعدة التنسيقية', termId: 'css-selectors' }],
    whyNameOrPattern: 'يمكن تقسيم المحددات أو القيم الطويلة عبر أكثر من سطر لسهولة القراءة.',
    runtimeEffect: 'يفسر محرك CSS هذا السطر ضمن نفس القاعدة النشطة.',
    whatIfChanged: 'أي خطأ إملائي في الأقواس أو الفواصل يمنع تطبيق القاعدة.',
    detectedLang: 'css',
    responsibilityBadge: 'تنسيق CSS',
    scopeContext: activeSelector || undefined,
    primaryTermId: 'css-selectors'
  }
}

function explainHtmlLine(
  lineCode: string,
  lineNumber: number,
  htmlStack: { tag: string; label?: string; startLine: number }[]
): CodeLineExplanation {
  const trimmed = lineCode.trim()

  if (/^<!DOCTYPE\s+html/i.test(trimmed)) {
    return {
      lineNumber,
      code: lineCode,
      title: 'إعلان نوع المستند (DOCTYPE HTML5)',
      summary: 'مسؤول عن إخبار المتصفح أن هذه الصفحة مكتوبة بمعيار HTML5 الحديث حتى يعرضها وتنسيقاتها بدقة.',
      tokens: [
        { token: '<!DOCTYPE html>', role: 'إعلان المعيار', meaning: 'يفعّل وضع العرض القياسي الحديث في كل المتصفحات', termId: 'html-doctype' }
      ],
      whyNameOrPattern: 'يجب أن يكون أول سطر في ملفات HTML الكاملة.',
      runtimeEffect: 'يضبط محرك المتصفح على معايير CSS و Layout الحديثة بدل وضع التوافق القديم (Quirks Mode).',
      whatIfChanged: 'حذفه قد يدفع المتصفح لتفسير الأبعاد والحواف بطريقة قديمة غير متناسقة.',
      detectedLang: 'html',
      responsibilityBadge: 'بداية صفحة HTML5',
      primaryTermId: 'html-doctype'
    }
  }

  // Closing tag: </tag>
  const closeMatch = trimmed.match(/^<\/([a-zA-Z0-9-]+)\s*>$/)
  if (closeMatch) {
    const closeTag = closeMatch[1].toLowerCase()
    let matchedStart: { tag: string; label?: string; startLine: number } | undefined
    for (let i = htmlStack.length - 1; i >= 0; i--) {
      if (htmlStack[i].tag === closeTag) {
        matchedStart = htmlStack.splice(i, 1)[0]
        break
      }
    }
    const guide = HTML_TAGS[closeTag]
    const primaryTermId = guide?.termId || 'html-elements'
    const labelHint = matchedStart?.label ? ` (${matchedStart.label})` : ''
    return {
      lineNumber,
      code: lineCode,
      title: `إغلاق وسم </${closeTag}>`,
      summary: matchedStart
        ? `مسؤول عن إنهاء عنصر <${closeTag}>${labelHint} الذي فُتح في السطر ${matchedStart.startLine}.`
        : `مسؤول عن إغلاق عنصر <${closeTag}> وإنهاء احتوائه لما قبله.`,
      tokens: [
        { token: `</${closeTag}>`, role: 'وسم إغلاق', meaning: `يُنهي نطاق العنصر <${closeTag}> في شجرة الصفحة`, termId: primaryTermId }
      ],
      whyNameOrPattern: 'كل عنصر حاوٍ يحتاج وسم إغلاق لتعرف الصفحة أين ينتهي الصندوق أو القسم.',
      runtimeEffect: 'يغلق عقدة DOM الحالية ويعود للإضافة في العنصر الأب الذي يسبقها.',
      whatIfChanged: 'نسيان وسم الإغلاق قد يجعل بقية الصفحة تُحشر داخل نفس البطاقة أو القسم بالخطأ!',
      detectedLang: 'html',
      responsibilityBadge: 'إغلاق عنصر HTML',
      scopeContext: matchedStart ? `فتح في سطر ${matchedStart.startLine}` : undefined,
      primaryTermId
    }
  }

  // Opening tag (possibly with inline content and closing tag on same line)
  const openMatch = trimmed.match(/^<([a-zA-Z0-9-]+)([^>]*)>/)
  if (openMatch) {
    const rawTag = openMatch[1]
    const tagLower = rawTag.toLowerCase()
    const attrPart = openMatch[2] || ''
    const isSelfClosing = attrPart.trim().endsWith('/') || VOID_HTML_TAGS.has(tagLower)
    const closesSameLine = new RegExp(`</${rawTag}\\s*>$`, 'i').test(trimmed)

    const classMatch = attrPart.match(/\bclass=["']([^"']+)["']/)
    const idMatch = attrPart.match(/\bid=["']([^"']+)["']/)
    const labelHint = classMatch
      ? `.${classMatch[1].split(/\s+/)[0]}`
      : idMatch
        ? `#${idMatch[1]}`
        : undefined

    if (!isSelfClosing && !closesSameLine) {
      htmlStack.push({ tag: tagLower, label: labelHint, startLine: lineNumber })
    }

    const guide = HTML_TAGS[tagLower]
    const primaryTermId = guide?.termId || 'html-elements'

    const tokens: CodeLineExplanation['tokens'] = [
      {
        token: `<${rawTag}>`,
        role: guide ? guide.title : `وسم <${rawTag}>`,
        meaning: guide ? guide.responsibility : `يبني عنصر واجهة من نوع ${rawTag}`,
        termId: primaryTermId
      }
    ]

    for (const dirKey of ['v-model', 'v-for', 'v-if', 'v-else', 'v-show', ':key', '@click', '@submit']) {
      if (trimmed.includes(dirKey) && KNOWN_TOKENS[dirKey]) {
        tokens.push({ token: dirKey, ...KNOWN_TOKENS[dirKey] })
      }
    }

    const attrDetails: string[] = []
    if (classMatch) {
      attrDetails.push(`يرتبط بفئة التنسيق "${classMatch[1]}" في CSS`)
      tokens.push({
        token: `class="${classMatch[1]}"`,
        role: 'سمة التنسيق (class)',
        meaning: `تمنح العنصر التنسيقات المعرّفة في CSS باسم (.${classMatch[1].split(/\s+/).join(', .')})`,
        termId: 'html-class-id'
      })
    }
    if (idMatch) {
      attrDetails.push(`يحمل المعرّف الفريد "${idMatch[1]}"`)
      tokens.push({
        token: `id="${idMatch[1]}"`,
        role: 'معرّف فريد (id)',
        meaning: `يميز هذا العنصر وحده لسهولة استهدافه من CSS (#${idMatch[1]}) أو JavaScript`,
        termId: 'html-class-id'
      })
    }
    for (const m of [...trimmed.matchAll(/\b(type|placeholder|href|src|alt|name|value|aria-label|rel|charset)=["']([^"']*)["']/g)]) {
      const attrName = m[1]
      const attrVal = m[2]
      const roleDesc =
        attrName === 'href'
          ? `عنوان الوجهة للرابط (${attrVal})`
          : attrName === 'src'
            ? `مصدر الصورة أو الملف (${attrVal})`
            : attrName === 'alt'
              ? `نص بديل يصف الصورة لقارئات الشاشة وعند تعذر التحميل`
              : attrName === 'type'
                ? `يحدد نوع الحقل أو الزر (${attrVal})`
                : attrName === 'placeholder'
                  ? `نص إرشادي يظهر داخل الحقل قبل الكتابة (${attrVal})`
                  : attrName === 'aria-label'
                    ? `وصف صوتي لقارئات الشاشة وإمكانية الوصول`
                    : `يضبط السمة ${attrName} على القيمة "${attrVal}"`
      tokens.push({
        token: `${attrName}="${attrVal}"`,
        role: `سمة (${attrName})`,
        meaning: roleDesc,
        termId: attrName === 'aria-label' ? 'html-aria' : 'html-attributes'
      })
      if (attrName === 'href' || attrName === 'type' || attrName === 'placeholder') {
        attrDetails.push(roleDesc)
      }
    }

    const mustacheMatch = trimmed.match(/\{\{\s*(.+?)\s*\}\}/)
    if (mustacheMatch) {
      tokens.push({
        token: `{{ ${mustacheMatch[1]} }}`,
        role: 'عرض بيانات ديناميكية (Vue)',
        meaning: `يعرض قيمة "${mustacheMatch[1]}" مباشرة في الصفحة ويحدثها تلقائياً عند تغيرها`,
        termId: 'vue-ref'
      })
    }

    const baseResp = guide ? guide.responsibility : `يُنشئ عنصر <${rawTag}> في هيكل الصفحة`
    const extraAttrSummary = attrDetails.length ? ` — ${attrDetails.join('، ')}` : ''

    return {
      lineNumber,
      code: lineCode,
      title: guide ? `${guide.title}` : `عنصر <${rawTag}>`,
      summary: `هذا السطر مسؤول عن: ${baseResp}${extraAttrSummary}.`,
      tokens,
      whyNameOrPattern: guide
        ? `استخدام وسم <${rawTag}> (${guide.role}) يوضح معنى المحتوى للمتصفح ومحركات البحث وأدوات الوصول.`
        : 'اختيار الوسم الصحيح يحسن الترتيب والوضوح ويسهّل ربط CSS.',
      runtimeEffect: `ينشئ المتصفح عقدة DOM لعنصر <${rawTag}> ويعرضها وفق قواعد CSS المطبقة على وسومه أو فئاته.`,
      whatIfChanged: `تغيير اسم الفئة class أو نوع الوسم أو حذف سمات مثل alt أو type قد يغير الشكل أو يعطل الوصول والربط البرمجي.`,
      detectedLang: 'html',
      responsibilityBadge: guide ? guide.title.split('(')[0].trim() : `عنصر <${rawTag}>`,
      scopeContext: labelHint,
      primaryTermId
    }
  }

  // Mustache / text line inside HTML or template
  const mustache = trimmed.match(/\{\{\s*(.+?)\s*\}\}/)
  if (mustache) {
    return {
      lineNumber,
      code: lineCode,
      title: `عرض قيمة متغير تفاعلي ({{ ${mustache[1]} }})`,
      summary: `مسؤول عن طباعة قيمة التعبير البرمجي "${mustache[1]}" كنص مرئي داخل الصفحة وتحديثه تلقائياً.`,
      tokens: [
        { token: `{{ ${mustache[1]} }}`, role: 'استيفاء نصي Vue', meaning: `يعرض قيمة ${mustache[1]} ويحدثها فور تغيرها`, termId: 'vue-ref' }
      ],
      whyNameOrPattern: 'الأقواس المزدوجة {{ }} تربط البيانات البرمجية بالمحتوى الظاهر دون كتابة DOM يدوي.',
      runtimeEffect: `تقوم Vue بتقييم ${mustache[1]} وتحويله لنص داخل الصفحة.`,
      whatIfChanged: 'كتابة الاسم بشكل خاطئ ستجعل القيمة تظهر فارغة أو تسبب تحذيراً في Console.',
      detectedLang: 'vue',
      responsibilityBadge: 'عرض نص تفاعلي',
      primaryTermId: 'vue-ref'
    }
  }

  return {
    lineNumber,
    code: lineCode,
    title: 'نص ظاهر داخل العنصر',
    summary: `هذا السطر هو المحتوى النصي الظاهر للمستخدم مباشرة ("${trimmed.slice(0, 60)}${trimmed.length > 60 ? '...' : ''}").`,
    tokens: [],
    whyNameOrPattern: 'النصوص الصافية توضع بين وسم البداية والنهاية لتُعرض داخل الصندوق المحيط بها.',
    runtimeEffect: 'يرسم المتصفح هذا النص داخل العنصر الأب بالخط واللون المحددين في CSS.',
    whatIfChanged: 'تعديل هذا النص يغير الكلام الظاهر على الشاشة مباشرة دون تأثير على التخطيط ما لم يزد الطول كثيراً.',
    detectedLang: 'html',
    responsibilityBadge: 'محتوى نصي ظاهر',
    scopeContext: htmlStack[htmlStack.length - 1] ? `داخل <${htmlStack[htmlStack.length - 1].tag}>` : undefined,
    primaryTermId: 'html-paragraph'
  }
}

function scanKnownJsTokens(trimmed: string): CodeLineExplanation['tokens'] {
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
  return extractedTokens
}

function explainJsLine(
  lineCode: string,
  lineNumber: number,
  language: CodeLanguage,
  jsStack: { label: string; startLine: number }[]
): CodeLineExplanation {
  const trimmed = lineCode.trim()
  const scopeLabel = jsStack[jsStack.length - 1]?.label

  // Closing block brace `}` or `});`
  if (/^\}+[);,]*$/.test(trimmed)) {
    const popped = jsStack.pop()
    return {
      lineNumber,
      code: lineCode,
      title: popped ? `نهاية كتلة ${popped.label}` : 'إغلاق كتلة برمجية (})',
      summary: popped
        ? `مسؤول عن إنهاء كتلة "${popped.label}" التي بدأت في السطر ${popped.startLine}.`
        : 'ينهي الدالة أو الشرط أو الكائن البرمجي الحالي.',
      tokens: [{ token: trimmed, role: 'إغلاق كتلة', meaning: popped ? `يغلق نطاق ${popped.label}` : 'يغلق الكتلة البرمجية الحالية', termId: 'js-scope' }],
      whyNameOrPattern: 'الأقواس المعقوصة تحدد نطاق المتغيرات (Scope) وأين تبدأ وتنتهي الدوال والشروط.',
      runtimeEffect: 'يعود مسار التنفيذ إلى ما بعد الكتلة أو ينتقل لتكرار الحلقة إذا كانت حلقة.',
      whatIfChanged: 'نسيان قوس الإغلاق يسبب خطأ صياغة (SyntaxError) ويوقف تشغيل السكربت بالكامل.',
      detectedLang: language === 'vue' ? 'vue' : 'javascript',
      responsibilityBadge: 'نهاية كتلة JS',
      scopeContext: popped?.label,
      primaryTermId: 'js-scope'
    }
  }

  // Special deep pattern preserved exactly for Vue ref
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
      whatIfChanged: `لو أزلنا ref() وكتبنا ${varName} = ${initialArg || '[]'} فقط، فستتغير البيانات في الذاكرة دون أن تتحدث واجهة المستخدم! ولو غيرنا القيمة الابتدائية لنوع مختلف (مثلاً رقم بدل مصفوفة) فستتعطل دوال مثل .push().`,
      detectedLang: 'vue',
      responsibilityBadge: 'حالة تفاعلية (ref)',
      primaryTermId: 'vue-ref'
    }
  }

  // Import statement
  if (trimmed.startsWith('import ')) {
    const fromMatch = trimmed.match(/from\s+['"]([^'"]+)['"]/)
    const pkg = fromMatch ? fromMatch[1] : 'وحدة خارجية'
    const hasVue = pkg === 'vue'
    return {
      lineNumber,
      code: lineCode,
      title: `استيراد أدوات من "${pkg}"`,
      summary: `مسؤول عن جلب دوال أو مكونات جاهزة من "${pkg}" لاستخدامها في هذا الملف.`,
      tokens: [
        { token: 'import', ...KNOWN_TOKENS.import },
        ...scanKnownJsTokens(trimmed).filter((t) => t.token !== 'import')
      ],
      whyNameOrPattern: 'تقسيم الكود إلى وحدات واستيراد ما تحتاجه فقط يقلل التكرار ويجعل المشروع منظماً.',
      runtimeEffect: `يُحمّل محرك الجافاسكربت/الحزم المصدّرات من ${pkg} قبل تشغيل بقية الملف.`,
      whatIfChanged: `حذف هذا السطر أو كتابة اسم غير موجود في ${pkg} يسبب خطأ ReferenceError أو فشل البناء.`,
      detectedLang: hasVue ? 'vue' : language,
      responsibilityBadge: 'استيراد وحدة (import)',
      primaryTermId: 'js-modules'
    }
  }

  // computed(() => ...)
  const computedMatch = trimmed.match(/^(const|let)\s+([a-zA-Z_$][\w$]*)\s*=\s*computed\(/)
  if (computedMatch) {
    if (trimmed.endsWith('{')) {
      jsStack.push({ label: `الحساب التفاعلي ${computedMatch[2]}`, startLine: lineNumber })
    }
    return {
      lineNumber,
      code: lineCode,
      title: `إنشاء قيمة محسوبة تلقائياً (${computedMatch[2]})`,
      summary: `مسؤول عن اشتقاق "${computedMatch[2]}" تلقائياً من بيانات تفاعلية، ويتحدث فور تغير البيانات المعتمدة عليها.`,
      tokens: [
        { token: computedMatch[1], ...KNOWN_TOKENS[computedMatch[1]] },
        { token: computedMatch[2], role: 'اسم القيمة المحسوبة', meaning: 'تُقرأ في القالب أو عبر .value في السكربت' },
        { token: 'computed', ...KNOWN_TOKENS.computed }
      ],
      whyNameOrPattern: 'البيانات المشتقة (مثل الإجمالي أو العناصر المفلترة) يفضل وضعها في computed بدل تخزين متغير مكرر.',
      runtimeEffect: `تحفظ Vue النتيجة في الذاكرة المؤقتة (Cache) ولا تعيد حسابها إلا عند تغير الاعتماديات.`,
      whatIfChanged: 'حذفها واستخدام دالة عادية يعيد الحساب عند كل تحديث دون كاش.',
      detectedLang: 'vue',
      responsibilityBadge: 'قيمة محسوبة (computed)',
      primaryTermId: 'vue-computed'
    }
  }

  // addEventListener pattern
  const eventMatch = trimmed.match(/([a-zA-Z_$][\w$.]*)\.addEventListener\(\s*['"]([^'"]+)['"]/)
  if (eventMatch) {
    const [, targetEl, eventType] = eventMatch
    if (trimmed.endsWith('{')) {
      jsStack.push({ label: `مستمع حدث '${eventType}' على ${targetEl}`, startLine: lineNumber })
    }
    const eventAr =
      eventType === 'click'
        ? 'النقر (click)'
        : eventType === 'input'
          ? 'الكتابة في الحقل (input)'
          : eventType === 'submit'
            ? 'إرسال النموذج (submit)'
            : eventType === 'change'
              ? 'تغيير الاختيار (change)'
              : eventType
    return {
      lineNumber,
      code: lineCode,
      title: `ربط مستمع حدث (${eventType}) على ${targetEl}`,
      summary: `مسؤول عن مراقبة تفاعل "${eventAr}" على "${targetEl}" وتشغيل الكود بداخله لحظة حدوثه.`,
      tokens: [
        { token: targetEl, role: 'العنصر المستهدف', meaning: 'عنصر DOM الذي ننتظر تفاعل المستخدم معه', termId: 'js-queryselector' },
        { token: 'addEventListener', ...KNOWN_TOKENS.addEventListener },
        { token: eventType, role: 'نوع الحدث', meaning: `يحدد أن الدالة تعمل فقط عند ${eventAr}`, termId: 'js-event-listener' }
      ],
      whyNameOrPattern: 'addEventListener يسمح بإضافة عدة استجابات لنفس العنصر دون أن يحذف بعضها بعضاً.',
      runtimeEffect: `يسجل المتصفح الدالة في الذاكرة وينتظر قيام المستخدم بـ ${eventAr}.`,
      whatIfChanged: `إذا كان ${targetEl} قيمته null (لأن العنصر غير موجود في HTML) فسيتوقف هذا السطر بخطأ TypeError.`,
      detectedLang: 'javascript',
      responsibilityBadge: `حدث تفاعلي (${eventType})`,
      scopeContext: scopeLabel,
      primaryTermId: 'js-event-listener'
    }
  }

  // document.querySelector / DOM selection
  const domMatch = trimmed.match(/^(const|let)\s+([a-zA-Z_$][\w$]*)\s*=\s*document\.querySelector(?:All)?\((.+)\)/)
  if (domMatch) {
    const [, decl, varName, selectorArg] = domMatch
    return {
      lineNumber,
      code: lineCode,
      title: `جلب عنصر من الصفحة وحفظه في (${varName})`,
      summary: `مسؤول عن البحث داخل صفحة HTML عن العنصر المطابق للمُحدِّد ${selectorArg} وحفظه في "${varName}" للتحكم به لاحقاً.`,
      tokens: [
        { token: decl, ...KNOWN_TOKENS[decl] },
        { token: varName, role: 'مرجع العنصر', meaning: `اسم المتغير الذي يحمل العنصر للتحكم بنصه أو فئاته` },
        { token: 'document.querySelector', ...KNOWN_TOKENS['document.querySelector'] }
      ],
      whyNameOrPattern: 'حفظ العنصر في متغير في البداية أسرع وأنظف من البحث عنه في DOM كل مرة.',
      runtimeEffect: `يبحث المتصفح في شجرة DOM عن أول تطابق مع ${selectorArg} ويرجعه (أو null إن لم يجده).`,
      whatIfChanged: 'كتابة مُحدِّد لا يطابق أي عنصر HTML يرجع null ويفشل عند محاولة تغييره لاحقاً.',
      detectedLang: 'javascript',
      responsibilityBadge: 'اختيار عنصر من الصفحة',
      scopeContext: scopeLabel,
      primaryTermId: 'js-queryselector'
    }
  }

  // Function / arrow function definition
  const fnMatch =
    trimmed.match(/^(?:export\s+)?(?:async\s+)?function\s+([a-zA-Z_$][\w$]*)\s*\(([^)]*)\)/) ||
    trimmed.match(/^(?:export\s+)?(const|let)\s+([a-zA-Z_$][\w$]*)\s*=\s*(?:async\s*)?\(([^)]*)\)\s*=>/)

  if (fnMatch) {
    const isDecl = trimmed.includes('function ')
    const fnName = isDecl ? fnMatch[1] : fnMatch[2]
    const params = (isDecl ? fnMatch[2] : fnMatch[3]).trim()
    const isAsync = /\basync\b/.test(trimmed)
    if (trimmed.endsWith('{')) {
      jsStack.push({ label: `دالة ${fnName}()`, startLine: lineNumber })
    }
    return {
      lineNumber,
      code: lineCode,
      title: `تعريف ${isAsync ? 'دالة غير متزامنة ' : 'الدالة '} "${fnName}(${params})"`,
      summary: `مسؤول عن تغليف مهمة قابلة لإعادة الاستدعاء باسم "${fnName}"${params ? ` وتستقبل المدخلات: (${params})` : ' بدون مدخلات'}.`,
      tokens: scanKnownJsTokens(trimmed),
      whyNameOrPattern: 'تسمية الدالة بفعل واضح (مثل toggleTheme أو calcTotal) يشرح دورها من أول نظرة.',
      runtimeEffect: 'يحجز المحرك الدالة في الذاكرة ولا ينفذ أوامرها الداخلية إلا عند استدعائها بـ ().',
      whatIfChanged: 'تغيير اسم الدالة هنا دون تحديث أماكن استدعائها يسبب ReferenceError.',
      detectedLang: language,
      responsibilityBadge: isAsync ? 'دالة Async' : 'تعريف دالة',
      scopeContext: scopeLabel,
      primaryTermId: isAsync ? 'js-async-await' : isDecl ? 'js-function' : 'js-arrow-function'
    }
  }

  // Conditionals & Loops
  const ifMatch = trimmed.match(/^(?:}\s*)?(else\s+if|if|else)\b/)
  if (ifMatch) {
    const kind = ifMatch[1]
    if (trimmed.endsWith('{')) {
      if (trimmed.startsWith('}')) jsStack.pop()
      jsStack.push({ label: `الشرط (${kind})`, startLine: lineNumber })
    }
    return {
      lineNumber,
      code: lineCode,
      title: kind === 'else' ? 'المسار البديل (else)' : `فحص شرطي (${kind})`,
      summary:
        kind === 'else'
          ? 'مسؤول عن تنفيذ هذه الكتلة فقط عندما لم تتحقق الشروط السابقة.'
          : 'مسؤول عن فحص الشرط داخل القوسين؛ فإذا كان صحيحاً (true) ينفذ الكود بداخله، وإلا يتجاوزه.',
      tokens: scanKnownJsTokens(trimmed),
      whyNameOrPattern: 'الشروط تسمح للبرنامج باتخاذ قرارات مختلفة حسب مدخلات المستخدم أو حالة البيانات.',
      runtimeEffect: 'يقيّم المحرك التعبير المنطقي لحظياً ويختار مسار التنفيذ المناسب.',
      whatIfChanged: 'عكس الشرط أو استخدام = بدل === قد يغير قرار البرنامج بالكامل!',
      detectedLang: language,
      responsibilityBadge: 'تفرع شرطي (if/else)',
      scopeContext: scopeLabel,
      primaryTermId: 'js-if-else'
    }
  }

  const loopMatch = trimmed.match(/^(for|while)\s*\((.*)\)/)
  if (loopMatch) {
    const [, loopKind, loopCond] = loopMatch
    if (trimmed.endsWith('{')) {
      jsStack.push({ label: `حلقة ${loopKind}`, startLine: lineNumber })
    }
    return {
      lineNumber,
      code: lineCode,
      title: `حلقة تكرار (${loopKind})`,
      summary: `مسؤول عن تكرار الأوامر بداخلها اعتماداً على الشرط أو النطاق: (${loopCond}).`,
      tokens: scanKnownJsTokens(trimmed),
      whyNameOrPattern: 'الحلقات تمنع تكرار كتابة نفس السطر عشرات المرات وتتعامل مع القوائم مهما كان طولها.',
      runtimeEffect: `يدخل المحرك في دورات تنفيذ متتالية طالما شرط الاستمرار محققاً.`,
      whatIfChanged: 'عدم تحديث شرط التوقف في حلقة while قد يسبب حلقة لا نهائية تجمد المتصفح!',
      detectedLang: language,
      responsibilityBadge: `حلقة (${loopKind})`,
      scopeContext: scopeLabel,
      primaryTermId: loopKind === 'for' ? 'js-for' : 'js-while'
    }
  }

  // DOM classList or inline style manipulation
  if (/\.classList\.(add|remove|toggle|contains)/.test(trimmed)) {
    const methodMatch = trimmed.match(/([a-zA-Z_$][\w$.]*)\.classList\.(add|remove|toggle|contains)\(([^)]+)\)/)
    const op = methodMatch?.[2] || 'toggle'
    const opAr =
      op === 'toggle'
        ? 'تبديل (تضيف الفئة إن كانت غائبة وتحذفها إن كانت موجودة)'
        : op === 'add'
          ? 'إضافة'
          : op === 'remove'
            ? 'إزالة'
            : 'فحص وجود'
    return {
      lineNumber,
      code: lineCode,
      title: `التحكم بفئة CSS عبر JavaScript (.classList.${op})`,
      summary: `مسؤول عن ${opAr} فئة التنسيق (${methodMatch?.[3] || '...'}) على العنصر ${methodMatch?.[1] || ''} لتغيير شكله تفاعلياً في CSS.`,
      tokens: [
        { token: 'classList.' + op, role: 'تبديل فئات CSS', meaning: 'يربط تفاعل JavaScript بتصميم CSS دون خلط الأنماط يدوياً', termId: 'html-class-id' }
      ],
      whyNameOrPattern: 'تبديل فئات class عبر classList أفضل بكثير من تعديل .style مباشرة لأنه يحفظ التصميم في ملف CSS.',
      runtimeEffect: 'تتغير فئات العنصر في DOM فوراً فيعيد المتصفح رسم الشكل الجديد تلقائياً مع أي transition.',
      whatIfChanged: 'اسم الفئة هنا يجب أن يطابق تماماً اسم الفئة المكتوبة في CSS.',
      detectedLang: 'javascript',
      responsibilityBadge: 'ربط JS مع CSS',
      scopeContext: scopeLabel,
      primaryTermId: 'html-class-id'
    }
  }

  // console.log
  if (/console\.log\s*\(/.test(trimmed)) {
    return {
      lineNumber,
      code: lineCode,
      title: 'طباعة قيمة في وحدة التحكم (console.log)',
      summary: 'مسؤول عن عرض القيمة داخل Console المطور حتى تتحقق مما يحدث داخل الكود خطوة بخطوة.',
      tokens: [{ token: 'console.log', ...KNOWN_TOKENS['console.log'] }, ...scanKnownJsTokens(trimmed).filter((t) => t.token !== 'console.log')],
      whyNameOrPattern: 'أداة التشخيص الأولى لاكتشاف قيمة المتغيرات والتأكد من وصول التنفيذ لهذا السطر.',
      runtimeEffect: 'يرسل النص أو القيمة لسجل أدوات المطور دون التأثير على شاشة المستخدم النهائي.',
      whatIfChanged: 'حذفها لا يغير وظيفة الصفحة ويفضل إزالتها أو تقليلها بعد الانتهاء من الاختبار.',
      detectedLang: language,
      responsibilityBadge: 'طباعة وفحص (Console)',
      scopeContext: scopeLabel,
      primaryTermId: 'js-console'
    }
  }

  // return statement
  if (/^return\b/.test(trimmed)) {
    return {
      lineNumber,
      code: lineCode,
      title: 'إرجاع نتيجة الدالة (return)',
      summary: 'مسؤول عن إنهاء تنفيذ الدالة الحالية وإعادة النتيجة المحسوبة للسطر الذي استدعاها.',
      tokens: [{ token: 'return', ...KNOWN_TOKENS.return }, ...scanKnownJsTokens(trimmed).filter((t) => t.token !== 'return')],
      whyNameOrPattern: 'الدوال التي تُرجع قيمة تصبح قابلة لإعادة الاستخدام في حسابات أو شروط أخرى.',
      runtimeEffect: 'يتوقف تنفيذ الدالة فور هذا السطر وتخرج القيمة للمستدعي.',
      whatIfChanged: 'أي أسطر تُكتب بعد return داخل نفس المسار لن تُنفذ أبداً (Unreachable Code)!',
      detectedLang: language,
      responsibilityBadge: 'إرجاع قيمة (return)',
      scopeContext: scopeLabel,
      primaryTermId: 'js-return'
    }
  }

  // Opening object/block via `= {`
  if (trimmed.endsWith('{')) {
    const assignObj = trimmed.match(/^(const|let|var)\s+([a-zA-Z_$][\w$]*)\s*=/)
    jsStack.push({ label: assignObj ? `كائن ${assignObj[2]}` : 'كتلة برمجية', startLine: lineNumber })
  }

  // General JS / Vue script token scanner
  const extractedTokens = scanKnownJsTokens(trimmed)
  const varDecl = trimmed.match(/^(const|let|var)\s+(\{[^}]+\}|[a-zA-Z_$][\w$]*)\s*=/)
  const isDestructure = Boolean(varDecl && varDecl[2].startsWith('{'))
  if (varDecl && !extractedTokens.some((t) => t.token === varDecl[2])) {
    extractedTokens.splice(Math.min(1, extractedTokens.length), 0, {
      token: varDecl[2],
      role: isDestructure ? 'تفكيك كائن (Destructuring)' : 'اسم المتغير',
      meaning: isDestructure
        ? 'يستخرج الخصائص المسماة مباشرة من الكائن إلى متغيرات مستقلة'
        : 'معرّف يخزن نتيجة التعبير الموجود على يمين علامة =',
      termId: isDestructure ? 'js-destructuring' : 'js-const'
    })
  }

  const primaryTermId =
    extractedTokens.find((t) => t.termId)?.termId ||
    (isDestructure ? 'js-destructuring' : varDecl ? 'js-const' : 'js-datatypes')

  return {
    lineNumber,
    code: lineCode,
    title: varDecl ? `تعريف وإسناد "${varDecl[2]}"` : 'تعليمة برمجية تنفيذية',
    summary: varDecl
      ? `مسؤول عن حفظ نتيجة الطرف الأيمن داخل المتغير "${varDecl[2]}" لاستخدامها لاحقاً.`
      : `ينفذ هذا السطر تعليمة في ${language === 'vue' ? 'Vue / JS' : 'JavaScript'}${scopeLabel ? ` ضمن "${scopeLabel}"` : ''}.`,
    tokens: extractedTokens.slice(0, 8),
    whyNameOrPattern: 'اختيار أسماء متغيرات واضحة ودوال مركّزة يجعل الكود سهل القراءة والصيانة.',
    runtimeEffect: 'يقوم المحرك بتقييم الطرف الأيمن أولاً ثم تطبيق العملية أو الإسناد وتحديث حالة الذاكرة.',
    whatIfChanged: 'أي تغيير في العوامل أو أسماء الدوال سيؤثر مباشرة على القيمة المخزنة أو سلوك السطر التالي.',
    detectedLang: language === 'vue' ? 'vue' : 'javascript',
    responsibilityBadge: varDecl ? 'تعريف متغير / بيانات' : 'تنفيذ منطق JS',
    scopeContext: scopeLabel,
    primaryTermId
  }
}

function checkJsSyntax(jsCode: string): string | null {
  if (!jsCode.trim()) return null
  try {
    acorn.parse(jsCode, { ecmaVersion: 'latest', sourceType: 'module' })
    return null
  } catch (err) {
    const msg = err instanceof Error ? err.message : ''
    if (msg.includes('Unexpected token')) {
      return `تنبيه صياغة JS (${msg.replace('Unexpected token', 'رمز غير متوقع')}): تحقق من الأقواس أو الفواصل، وما زلنا نشرح لك بقية الأسطر المتاحة.`
    }
    return `تنبيه صياغة JS (${msg}): تأكد من إغلاق الأقواس أو علامات التنصيص، وتم شرح الأسطر سطراً بسطر.`
  }
}

/**
 * Stateful, whole-document analyzer that tracks HTML/CSS/JS/Vue blocks, nested selectors,
 * opening/closing pairs, CSS shorthand values, and dictionary mappings.
 */
export function explainDocumentLines(
  sourceCode: string,
  languageMode: CodeLanguage | 'auto' = 'auto',
  preauthored?: CodeLineExplanation[]
): DocumentExplanationResult {
  const detectedLanguage: CodeLanguage =
    languageMode === 'auto' ? detectCodeLanguage(sourceCode) : languageMode

  const rawLines = sourceCode.split('\n')
  const lines: CodeLineExplanation[] = []

  let activeSection: CodeLanguage = detectedLanguage
  let blockCommentMode: 'css' | 'js' | 'html' | null = null
  const cssStack: { selector: string; kind: 'rule' | 'media' | 'keyframes' | 'atrule'; startLine: number }[] = []
  const htmlStack: { tag: string; label?: string; startLine: number }[] = []
  const jsStack: { label: string; startLine: number }[] = []
  const jsValidationLines: string[] = []

  let emptyOrCommentLines = 0
  let htmlLines = 0
  let cssLines = 0
  let jsLines = 0
  let vueLines = 0

  for (let idx = 0; idx < rawLines.length; idx++) {
    const lineNumber = idx + 1
    const lineCode = rawLines[idx]
    const trimmed = lineCode.trim()

    if (preauthored) {
      const exact = preauthored.find((item) => item.lineNumber === lineNumber)
      if (exact) {
        lines.push({ ...exact, detectedLang: exact.detectedLang || activeSection })
        continue
      }
    }

    // Handle multi-line block comments
    if (blockCommentMode) {
      emptyOrCommentLines++
      lines.push(makeCommentOrEmpty(lineCode, lineNumber, activeSection, true))
      if (
        (blockCommentMode === 'html' && trimmed.includes('-->')) ||
        ((blockCommentMode === 'css' || blockCommentMode === 'js') && trimmed.includes('*/'))
      ) {
        blockCommentMode = null
      }
      continue
    }

    if (!trimmed) {
      emptyOrCommentLines++
      lines.push(makeCommentOrEmpty(lineCode, lineNumber, activeSection, false))
      continue
    }

    if (trimmed.startsWith('<!--')) {
      emptyOrCommentLines++
      lines.push(makeCommentOrEmpty(lineCode, lineNumber, activeSection, true))
      if (!trimmed.includes('-->')) blockCommentMode = 'html'
      continue
    }

    if (trimmed.startsWith('/*')) {
      emptyOrCommentLines++
      lines.push(makeCommentOrEmpty(lineCode, lineNumber, activeSection, true))
      if (!trimmed.includes('*/')) blockCommentMode = activeSection === 'css' ? 'css' : 'js'
      continue
    }

    if (trimmed.startsWith('//') && (activeSection === 'javascript' || activeSection === 'vue')) {
      emptyOrCommentLines++
      lines.push(makeCommentOrEmpty(lineCode, lineNumber, activeSection, true))
      continue
    }

    // Section switches for embedded <style> / <script> / <template>
    if (/^<style\b[^>]*>/i.test(trimmed)) {
      const exp = explainHtmlLine(lineCode, lineNumber, htmlStack)
      lines.push(exp)
      htmlLines++
      if (!/<\/style>/i.test(trimmed)) {
        activeSection = 'css'
      }
      continue
    }
    if (/^<\/style\s*>/i.test(trimmed)) {
      activeSection = detectedLanguage === 'vue' ? 'vue' : 'html'
      const exp = explainHtmlLine(lineCode, lineNumber, htmlStack)
      lines.push(exp)
      htmlLines++
      continue
    }

    if (/^<script\b[^>]*>/i.test(trimmed)) {
      const exp = explainHtmlLine(lineCode, lineNumber, htmlStack)
      lines.push(exp)
      htmlLines++
      if (!/<\/script>/i.test(trimmed)) {
        activeSection = /setup/i.test(trimmed) || detectedLanguage === 'vue' ? 'vue' : 'javascript'
      }
      continue
    }
    if (/^<\/script\s*>/i.test(trimmed)) {
      activeSection = detectedLanguage === 'vue' ? 'vue' : 'html'
      const exp = explainHtmlLine(lineCode, lineNumber, htmlStack)
      lines.push(exp)
      htmlLines++
      continue
    }

    if (/^<\/?template\b/i.test(trimmed)) {
      activeSection = 'vue'
      const exp = explainHtmlLine(lineCode, lineNumber, htmlStack)
      exp.detectedLang = 'vue'
      lines.push(exp)
      vueLines++
      continue
    }

    // Route explanation by active language section
    let exp: CodeLineExplanation
    if (activeSection === 'css') {
      exp = explainCssLine(lineCode, lineNumber, cssStack)
      cssLines++
    } else if (activeSection === 'html' || (activeSection === 'vue' && (trimmed.startsWith('<') || trimmed.startsWith('{{') || !/[;={}]/.test(trimmed)))) {
      exp = explainHtmlLine(lineCode, lineNumber, htmlStack)
      if (activeSection === 'vue') {
        exp.detectedLang = 'vue'
        vueLines++
      } else {
        htmlLines++
      }
    } else {
      exp = explainJsLine(lineCode, lineNumber, activeSection, jsStack)
      jsValidationLines.push(lineCode)
      if (activeSection === 'vue') vueLines++
      else jsLines++
    }
    lines.push(exp)
  }

  const syntaxWarning =
    detectedLanguage === 'javascript' && jsValidationLines.length
      ? checkJsSyntax(jsValidationLines.join('\n'))
      : null

  return {
    detectedLanguage,
    lines,
    stats: {
      totalLines: rawLines.length,
      explainedLines: rawLines.length - emptyOrCommentLines,
      emptyOrCommentLines,
      htmlLines,
      cssLines,
      jsLines,
      vueLines
    },
    syntaxWarning
  }
}

/**
 * Generates an interactive, token-level line explanation for any single source line.
 * Preserved for single-line callers and unit test compatibility.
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
    return makeCommentOrEmpty(lineCode, lineNumber, language, Boolean(trimmed))
  }

  if (language === 'css' || (trimmed.includes(':') && trimmed.endsWith(';') && !trimmed.includes('=>') && !trimmed.startsWith('return'))) {
    return explainCssLine(lineCode, lineNumber, [])
  }

  if (language === 'html' || (language === 'vue' && trimmed.startsWith('<'))) {
    return explainHtmlLine(lineCode, lineNumber, [])
  }

  return explainJsLine(lineCode, lineNumber, language, [])
}

export function explainAllLines(
  sourceCode: string,
  language: CodeLanguage,
  preauthored?: CodeLineExplanation[]
): CodeLineExplanation[] {
  return explainDocumentLines(sourceCode, language, preauthored).lines
}

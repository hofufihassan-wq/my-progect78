/* ============================================================
   Madar Code — Error Message Translator (English -> Arabic + Tip)
   Keeps the original English error intact so learners recognize it.
   ============================================================ */

export interface TranslatedError {
  original: string
  arabicTitle: string
  arabicExplanation: string
  suggestedFix: string
}

const ERROR_PATTERNS: {
  pattern: RegExp
  title: string
  explain: (match: RegExpMatchArray) => string
  fix: string
}[] = [
  {
    pattern: /(\w+) is not defined/i,
    title: 'متغير أو دالة غير معرّفة (ReferenceError)',
    explain: (m) =>
      `حاول البرنامج استخدام الاسم "${m[1]}" لكنه غير مُعرّف في هذا النطاق. قد يكون هناك خطأ إملائي في الاسم أو نسيت تعريفه باستخدام const أو let.`,
    fix: 'تأكد من كتابة الاسم بالحروف الصحيحة (حساس لحالة الأحرف) أو عرّف المتغير قبل استخدامه.'
  },
  {
    pattern: /Assignment to constant variable/i,
    title: 'محاولة تغيير قيمة ثابت const (TypeError)',
    explain: () =>
      'قمت بتعريف متغير باستخدام const ثم حاولت إعادة إسناد قيمة جديدة له بعلامة =. المتغيرات المعرّفة بـ const لا تقبل إعادة الإسناد.',
    fix: 'إذا كنت تحتاج إلى تغيير قيمة المتغير لاحقاً (مثل عدّاد)، استبدل const بـ let.'
  },
  {
    pattern: /Cannot read propert(?:y|ies) of (undefined|null)/i,
    title: 'قراءة خاصية من قيمة فارغة (TypeError)',
    explain: (m) =>
      `القيمة التي تحاول قراءة خاصية منها تساوي ${m[1]} حالياً. يحدث هذا غالباً عند البحث عن عنصر غير موجود أو نسيان التحقق قبل القراءة.`,
    fix: 'تحقق من وجود الكائن أولاً عبر if (obj) أو استخدم الوصول الاختياري obj?.prop.'
  },
  {
    pattern: /(\w+) is not a function/i,
    title: 'استدعاء قيمة ليست دالة (TypeError)',
    explain: (m) =>
      `حاولت استدعاء "${m[1]}()" وكأنها دالة، لكنها في الواقع رقم أو نص أو مصفوفة أو undefined.`,
    fix: 'تأكد من نوع المتغير قبل وضع الأقواس ()، ولا تخلط بين خصائص المصفوفة والدوال.'
  },
  {
    pattern: /Unexpected token|Unexpected end of input|SyntaxError/i,
    title: 'خطأ في الصياغة النحوية للكود (SyntaxError)',
    explain: () =>
      'يوجد قوس غير مغلق () أو {} أو []، أو علامة تنصيص مفتوحة، أو كلمة محجوزة في غير موضعها.',
    fix: 'راجع الأقواس وعلامات التنصيص في السطر المشار إليه والسطر الذي يسبقه مباشرة.'
  },
  {
    pattern: /JSON\.parse|Unexpected.*JSON|is not valid JSON/i,
    title: 'نص JSON غير صالح للتحويل',
    explain: () =>
      'تم تمرير نص غير منسق بصيغة JSON صحيحة إلى JSON.parse() (مثلاً علامات تنصيص مفردة أو نص عادي).',
    fix: 'غلّف JSON.parse داخل كتلة try { ... } catch (err) { ... } وتأكد من استخدام علامات تنصيص مزدوجة.'
  },
  {
    pattern: /Maximum call stack|Too much recursion|مهلة التنفيذ/i,
    title: 'حلقة لا نهائية أو استدعاء متكرر بلا نهاية',
    explain: () =>
      'توقف التنفيذ لحماية المتصفح لأن الحلقة أو الدالة استمرت في التكرار دون الوصول إلى شرط التوقف.',
    fix: 'تحقق من شرط التوقف في حلقة while أو for وتأكد من تحديث العداد في كل دورة.'
  }
]

export function translateRuntimeError(rawMessage: string): TranslatedError {
  const cleaned = String(rawMessage || 'Unknown error').trim()
  for (const rule of ERROR_PATTERNS) {
    const match = cleaned.match(rule.pattern)
    if (match) {
      return {
        original: cleaned,
        arabicTitle: rule.title,
        arabicExplanation: rule.explain(match),
        suggestedFix: rule.fix
      }
    }
  }

  return {
    original: cleaned,
    arabicTitle: 'خطأ أثناء تنفيذ الكود',
    arabicExplanation: 'توقفت الشيفرة البرمجية بسبب مشكلة وقت التشغيل الموضحة في الرسالة الإنجليزية أعلاه.',
    suggestedFix: 'اقرأ السطر المشار إليه وتأكد من أنواع القيم وأسماء المتغيرات والأقواس.'
  }
}

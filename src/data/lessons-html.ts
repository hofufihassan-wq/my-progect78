import type { Lesson } from '@/types'

export const HTML_LESSONS: Lesson[] = [
  {
    id: 'html-1',
    track: 'html',
    order: 1,
    unitTitle: 'أساسيات الويب وبنية الصفحة',
    title: 'كيف تعمل مواقع الويب والهيكل الأساسي',
    subtitle: 'من طلب المتصفح إلى شجرة العناصر (DOCTYPE, html, head, body)',
    objective: 'فهم رحلة صفحة الويب من الخادم إلى المتصفح وبناء الهيكل القياسي الكامل لصفحة HTML5.',
    durationMinutes: 8,
    prerequisites: [],
    concepts: ['كيف تعمل مواقع الويب', '<!DOCTYPE html>', 'head و body', 'شجرة DOM'],
    relatedTerms: ['html-doctype', 'html-head-body', 'html-dom'],
    steps: [
      {
        id: 'h1-s1',
        title: 'كيف يعرض المتصفح أي موقع؟',
        explanation:
          'عندما تفتح رابط موقع، يطلب المتصفح ملف HTML أولاً. يقرأ المتصفح الملف من الأعلى إلى الأسفل ويحوّل الوسوم المكتوبة إلى شجرة عناصر حيّة تُسمى DOM، ثم يطبّق عليها CSS للشكل وJavaScript للتفاعل.',
        keyPoint: 'ملف HTML هو الهيكل العظمي للموقع؛ بدونه لا يوجد محتوى يُنسّق أو يتفاعل.',
        visualAnalogy: 'تخيل HTML كالمخطط الهندسي للمبنى: يحدد أين الغرف والأبواب قبل وضع الدهان (CSS) والكهرباء الذكية (JavaScript).'
      },
      {
        id: 'h1-s2',
        title: 'تشريح الهيكل القياسي لصفحة HTML5',
        explanation:
          'تبدأ كل صفحة حديثة بسطر <!DOCTYPE html> لتنبيه المتصفح لاستخدام معايير HTML5 الحديثة. ثم يغلف وسم <html> الصفحة كلها، وينقسم إلى <head> لمعلومات الصفحة غير المرئية (العنوان والترميز) و<body> لكل ما يراه المستخدم.',
        keyPoint: 'لا تضع العناوين والفقرات المرئية داخل <head>؛ مكانها دائماً داخل <body>.'
      }
    ],
    exampleCode: `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <title>أول صفحة لي في مَدار</title>
</head>
<body>
  <h1>مرحباً بعالم الويب</h1>
  <p>هذا النص يظهر للمستخدم داخل جسم الصفحة.</p>
</body>
</html>`,
    exampleLanguage: 'html',
    exampleLines: [
      {
        lineNumber: 1,
        code: '<!DOCTYPE html>',
        title: 'إعلان نوع المستند (DOCTYPE)',
        summary: 'يخبر المتصفح بأن هذا الملف مكتوب بمعيار HTML5 الحديث وليس وضع التوافق القديم.',
        tokens: [{ token: '<!DOCTYPE html>', role: 'تعليمة معيارية', meaning: 'تفعّل وضع المعايير القياسي في المتصفحات', termId: 'html-doctype' }],
        whyNameOrPattern: 'يكتب في السطر الأول دائماً قبل أي وسم آخر.',
        runtimeEffect: 'يضمن المتصفح حساب المقاسات والوسوم الحديثة بدقة.',
        whatIfChanged: 'حذفه قد يدخل المتصفح في Quirks Mode مما يسبب أخطاء في تنسيقات CSS.'
      },
      {
        lineNumber: 2,
        code: '<html lang="ar" dir="rtl">',
        title: 'الجذر وتحديد اللغة والاتجاه',
        summary: 'يحتضن كامل الصفحة، وتحدد السمة lang="ar" اللغة العربية، بينما تضبط dir="rtl" الاتجاه من اليمين لليسار.',
        tokens: [
          { token: '<html>', role: 'الوسم الجذر', meaning: 'أعلى عنصر في شجرة الصفحة', termId: 'html-head-body' },
          { token: 'lang="ar"', role: 'سمة اللغة', meaning: 'تساعد قارئات الشاشة ومحركات البحث', termId: 'html-attributes' },
          { token: 'dir="rtl"', role: 'سمة الاتجاه', meaning: 'تضبط تخطيط الصفحة لليمين إلى اليسار' }
        ],
        whyNameOrPattern: 'من الضروري ضبط dir="rtl" في المواقع العربية لتظهر القوائم والنصوص بشكل طبيعي.',
        runtimeEffect: 'يتجه النص ومحاذاة الصفحة نحو اليمين تلقائياً.',
        whatIfChanged: 'بدونهما ستظهر النصوص العربية بمحاذاة يسارية مزعجة عند وجود كلمات إنجليزية.'
      },
      {
        lineNumber: 8,
        code: '  <h1>مرحباً بعالم الويب</h1>',
        title: 'العنوان الرئيسي داخل body',
        summary: 'يمثل العنوان الأهم في الصفحة ويُعرض للمستخدم داخل منطقة body.',
        tokens: [{ token: '<h1>', role: 'وسم عنوان رئيسي', meaning: 'يحدد الموضوع الأساسي للصفحة', termId: 'html-headings' }],
        whyNameOrPattern: 'اختصار Heading 1 ويعبر عن أعلى مستوى هرمي للعناوين.',
        runtimeEffect: 'يرسم المتصفح النص بحجم بارز ويفهم أن هذا هو عنوان الصفحة الرئيسي.',
        whatIfChanged: 'نقله داخل <head> سيجعله لا يظهر بالطريقة الصحيحة ضمن محتوى المستند المنظم.'
      }
    ],
    supportsStepTrace: false,
    exercise: {
      title: 'ابنِ هيكل صفحتك الأولى',
      prompt: 'عدّل الكود لإنشاء صفحة تحتوي على عنوان رئيسي <h1> يضم اسمك أو كلمة "مَدار"، وفقرة <p> تشرح هدفك من تعلم البرمجة.',
      language: 'html',
      starterCode: `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <title>بطاقتي الأولى</title>
</head>
<body>
  <!-- أضف عنوان h1 وفقرة p هنا -->
</body>
</html>`,
      solutionCode: `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <title>بطاقتي الأولى</title>
</head>
<body>
  <h1>مرحباً، أنا مطوّر ويب في مَدار</h1>
  <p>هدفي بناء تطبيقات عربية تفاعلية باحترافية.</p>
</body>
</html>`,
      hints: [
        'استخدم وسم <h1> واكتب بداخله النص ثم أغلقه بـ </h1>.',
        'أضف بعده وسم <p> واكتب فيه جملة هدفك ثم أغلقه بـ </p>.'
      ],
      checks: [
        { id: 'c1', label: 'وجود عنوان رئيسي <h1> غير فارغ', kind: 'dom_exists', target: 'h1', hint: 'أضف وسم <h1> داخل <body>.' },
        { id: 'c2', label: 'وجود فقرة نصية <p>', kind: 'dom_exists', target: 'p', hint: 'أضف وسم <p> أسفل العنوان.' }
      ]
    },
    quiz: {
      id: 'q-html-1',
      type: 'best_choice',
      prompt: 'أين يجب وضع العناصر التي يراها المستخدم مثل العناوين والأزرار؟',
      options: ['داخل وسم <head>', 'داخل وسم <body>', 'قبل <!DOCTYPE html>', 'داخل وسم <title>'],
      correctAnswer: 'داخل وسم <body>',
      explanation: 'الوسم <body> يحتوي على كل المحتوى المرئي للمستخدم، بينما <head> مخصص للبيانات الوصفية والروابط والإعدادات.',
      wrongFeedback: {
        'داخل وسم <head>': 'وسم <head> يحتوي على إعدادات الصفحة وعنوان التبويب والخطوط، ولا يظهر كمحتوى رئيسي.',
        'قبل <!DOCTYPE html>': 'لا يجب وضع أي محتوى مرئي قبل إعلان نوع المستند <!DOCTYPE html>.',
        'داخل وسم <title>': 'الوسم <title> يحدد اسم التبويب في المتصفح فقط.'
      }
    }
  },
  {
    id: 'html-2',
    track: 'html',
    order: 2,
    unitTitle: 'أساسيات الويب وبنية الصفحة',
    title: 'العناصر والوسوم، العناوين والفقرات',
    subtitle: 'التدرج الهرمي (h1-h6) وتنسيق النص الدلالي (p, strong, em)',
    objective: 'فهم تشريح العنصر البرمجي (وسم البداية + المحتوى + وسم النهاية) وبناء تسلسل عناوين سليم.',
    durationMinutes: 8,
    prerequisites: ['html-1'],
    concepts: ['العناصر والوسوم', 'العناوين h1-h6', 'الفقرات p', 'strong و em'],
    relatedTerms: ['html-elements', 'html-headings', 'html-paragraph'],
    steps: [
      {
        id: 'h2-s1',
        title: 'مما يتكون العنصر في HTML؟',
        explanation: 'معظم العناصر تتكوّن من وسم فتح <tag> ومحتوى ووسم إغلاق </tag>، بينما توجد عناصر ذاتية الإغلاق لا تحتاج محتوى داخلي مثل <br /> و<img /> و<input />.',
        keyPoint: 'اختيار مستوى العنوان يعتمد على أهميته في البنية وليس على حجم الخط فقط.'
      },
      {
        id: 'h2-s2',
        title: 'لماذا نستخدم strong و em بدل التلوين اليدوي؟',
        explanation: 'الوسم <strong> يدل على أهمية عالية في المعنى، و<em> يدل على تأكيد نبرة الكلمة. قارئات الشاشة ومحركات البحث تفهم هذا المعنى بوضوح.',
        keyPoint: 'ابدأ الصفحة بعنوان <h1> واحد، ثم استخدم <h2> للأقسام و<h3> للأقسام الفرعية.'
      }
    ],
    exampleCode: `<article>
  <h1>دليل تعلم JavaScript</h1>
  <h2>لماذا نبدأ بالأساسيات؟</h2>
  <p>فهم <strong>المتغيرات</strong> هو حجر الأساس قبل الانتقال إلى <em>التفاعلية</em>.</p>
  <h3>الخطوة التالية</h3>
  <p>جرّب كتابة أمثلتك بيدك يومياً.</p>
</article>`,
    exampleLanguage: 'html',
    exampleLines: [
      {
        lineNumber: 2,
        code: '  <h1>دليل تعلم JavaScript</h1>',
        title: 'المستوى الأول للعناوين',
        summary: 'يمثل العنوان الأعلى للمقالة.',
        tokens: [{ token: '<h1>', role: 'عنوان رئيسي', meaning: 'أهم عنوان في الصفحة', termId: 'html-headings' }],
        whyNameOrPattern: 'تخصيص h1 واحد يوضّح التسلسل المنطقي للمحتوى.',
        runtimeEffect: 'يعرض النص بخط كبير وواضح ويُعلن لقارئات الشاشة كعنوان رئيسي.',
        whatIfChanged: 'استخدام h4 ثم h1 يربك التسلسل المنطقي للمستند.'
      }
    ],
    exercise: {
      title: 'رتّب هرمية مقال تقني',
      prompt: 'أنشئ مقالاً يبدأ بـ <h1> بعنوان "أساسيات الويب"، ثم عنوان فرعي <h2>، وفقرة <p> تحتوي على كلمة مهمة داخل <strong>.',
      language: 'html',
      starterCode: `<section>
  <!-- أضف h1 و h2 و p مع strong -->
</section>`,
      solutionCode: `<section>
  <h1>أساسيات الويب</h1>
  <h2>مقدمة في البنية</h2>
  <p>تبدأ كل صفحة ناجحة باستخدام <strong>الوسوم الدلالية</strong> بشكل صحيح.</p>
</section>`,
      hints: ['استخدم <h1> ثم <h2> ثم <p>.', 'ضع إحدى الكلمات المهمة داخل <strong>...</strong>.'],
      checks: [
        { id: 'c1', label: 'وجود عنوان <h1> يحتوي على أساسيات الويب', kind: 'dom_text', target: 'h1', expected: 'أساسيات الويب', hint: 'اكتب "أساسيات الويب" داخل <h1>.' },
        { id: 'c2', label: 'وجود عنوان فرعي <h2>', kind: 'dom_exists', target: 'h2', hint: 'أضف وسم <h2>.' },
        { id: 'c3', label: 'استخدام التأكيد الدلالي <strong>', kind: 'dom_exists', target: 'strong', hint: 'استخدم <strong> داخل الفقرة.' }
      ]
    },
    quiz: {
      id: 'q-html-2',
      type: 'best_choice',
      prompt: 'ما الخطأ في استخدام <h4> لعنوان فرعي مباشر تحت <h1> مع تخطي <h2> و<h3>؟',
      options: ['لن يعرضه المتصفح أبداً', 'يكسر التدرج الهرمي الواضح للمحتوى وإمكانية الوصول', 'يمنع تحميل CSS', 'يحذف الفقرات التالية'],
      correctAnswer: 'يكسر التدرج الهرمي الواضح للمحتوى وإمكانية الوصول',
      explanation: 'القفز بين مستويات العناوين يربك قارئات الشاشة التي تتنقل بين أقسام الصفحة عبر تسلسل h1 ثم h2 ثم h3.',
      wrongFeedback: {
        'لن يعرضه المتصفح أبداً': 'المتصفح سيعرضه بصرياً، لكن البنية الدلالية ستصبح مشوشة.',
        'يمنع تحميل CSS': 'ترتيب العناوين لا يمنع CSS لكنه يؤذي هيكلة المستند.',
        'يحذف الفقرات التالية': 'العناوين لا تحذف الفقرات التي تليها.'
      }
    }
  },
  {
    id: 'html-3',
    track: 'html',
    order: 3,
    unitTitle: 'الروابط والوسائط والسمات',
    title: 'الروابط والصور والسمات (Attributes)',
    subtitle: 'الانتقال الآمن عبر <a> وعرض الصور الدلالي مع alt',
    objective: 'إتقان كتابة السمات داخل الوسوم لبناء روابط آمنة وصور متاحة للجميع.',
    durationMinutes: 9,
    prerequisites: ['html-2'],
    concepts: ['السمات Attributes', 'الروابط a و href', 'الصور img و src و alt', 'الأمان rel="noopener"'],
    relatedTerms: ['html-attributes', 'html-link', 'html-img'],
    steps: [
      {
        id: 'h3-s1',
        title: 'ما هي السمات (Attributes)؟',
        explanation: 'السمة تُكتب داخل وسم الفتح بصيغة name="value" لتمنح العنصر بيانات إضافية مثل عنوان الرابط href أو مصدر الصورة src أو النص البديل alt.',
        keyPoint: 'لا تضع السمات في وسم الإغلاق أبداً؛ مكانها الحصري داخل وسم البداية.'
      },
      {
        id: 'h3-s2',
        title: 'أمان الروابط وإتاحة الصور',
        explanation: 'عند فتح رابط خارجي في تبويب جديد عبر target="_blank"، أضف rel="noopener noreferrer" لحماية الصفحة. وفي الصور، اجعل alt وصفاً مفيداً يظهر عند تعذر التحميل ويُقرأ للمكفوفين.',
        keyPoint: 'السمة alt في الصور ليست للزينة؛ إنها ركيزة أساسية في إمكانية الوصول.'
      }
    ],
    exampleCode: `<div class="card">
  <img
    src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='60'%3E%3Crect width='120' height='60' rx='10' fill='%23568BFF'/%3E%3Ctext x='60' y='35' fill='white' font-size='14' text-anchor='middle'%3EMadar%3C/text%3E%3C/svg%3E"
    alt="شعار منصة مَدار التعليمية"
  />
  <p>
    <a href="#lessons" target="_self" title="الانتقال إلى الدروس">استكشف المسار التعليمي</a>
  </p>
</div>`,
    exampleLanguage: 'html',
    exampleLines: [
      {
        lineNumber: 4,
        code: '    alt="شعار منصة مَدار التعليمية"',
        title: 'النص البديل للصورة',
        summary: 'يصف محتوى الصورة لقارئات الشاشة وعند تعذر تحميل الملف.',
        tokens: [{ token: 'alt', role: 'سمة بديلة إلزامية', meaning: 'توفر وصفاً نصياً لمعنى الصورة', termId: 'html-img' }],
        whyNameOrPattern: 'اختصار Alternative Text.',
        runtimeEffect: 'إذا فشل المسار src يظهر هذا النص بجانب أيقونة الصورة.',
        whatIfChanged: 'تركها مفقودة يجعل المستخدمين ذوي الإعاقة البصرية يسمعون اسم الملف فقط.'
      }
    ],
    exercise: {
      title: 'أضف رابطاً وصورة بوصف سليم',
      prompt: 'أنشئ صورة <img> لها سمة src وسمة alt غير فارغة، وأسفلها رابط <a> يحمل السمة href="#start" ونصاً واضحاً.',
      language: 'html',
      starterCode: `<div class="profile">
  <!-- أضف img مع src و alt ثم رابط a مع href -->
</div>`,
      solutionCode: `<div class="profile">
  <img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='80'%3E%3Ccircle cx='40' cy='40' r='36' fill='%2362D9E8'/%3E%3C/svg%3E" alt="أيقونة ملف المتعلم" />
  <a href="#start">ابدأ المشروع الآن</a>
</div>`,
      hints: ['استخدم <img src="..." alt="وصف واضح" />.', 'أضف <a href="#start">نص الرابط</a>.'],
      checks: [
        { id: 'c1', label: 'وجود وسم <img>', kind: 'dom_exists', target: 'img', hint: 'أضف عنصر <img>.' },
        { id: 'c2', label: 'تضمين سمة alt في الصورة', kind: 'regex_match', expected: '<img[^>]*alt=["\'][^"\']+["\']', hint: 'أضف alt="وصف الصورة" داخل <img>.' },
        { id: 'c3', label: 'وجود رابط <a> بسمة href', kind: 'dom_exists', target: 'a', hint: 'أضف وسم <a href="#start">.' }
      ]
    },
    quiz: {
      id: 'q-html-3',
      type: 'best_choice',
      prompt: 'ما الوظيفة الأساسية لسمة alt في عنصر <img>؟',
      options: ['تحديد عرض الصورة بالبكسل', 'توفير وصف نصي عند تعذر التحميل ولقارئات الشاشة', 'فتح الصورة في نافذة جديدة', 'تغيير لون خلفية الصورة'],
      correctAnswer: 'توفير وصف نصي عند تعذر التحميل ولقارئات الشاشة',
      explanation: 'توفر alt بديلاً نصياً يضمن وصول المعلومة البصرية في جميع الحالات.',
      wrongFeedback: {
        'تحديد عرض الصورة بالبكسل': 'تحديد العرض يتم عبر السمة width أو خصائص CSS.',
        'فتح الصورة في نافذة جديدة': 'الفتح في نافذة جديدة يتم عبر روابط <a> مع target="_blank".',
        'تغيير لون خلفية الصورة': 'الألوان تُضبط عبر CSS مثل background-color.'
      }
    }
  },
  {
    id: 'html-4',
    track: 'html',
    order: 4,
    unitTitle: 'تنظيم البيانات: القوائم والجداول',
    title: 'القوائم المرتبة وغير المرتبة والجداول',
    subtitle: 'تنظيم العناصر في ul / ol وبناء جداول واضحة عبر thead و tbody',
    objective: 'اختيار نوع القائمة المناسب وبناء جدول بيانات دلالي سليم.',
    durationMinutes: 9,
    prerequisites: ['html-3'],
    concepts: ['القوائم ul و ol و li', 'الجداول table', 'رأس الجدول thead و th', 'جسم الجدول tbody و td'],
    relatedTerms: ['html-lists', 'html-table'],
    steps: [
      {
        id: 'h4-s1',
        title: 'متى نستخدم ul ومتى ol؟',
        explanation: 'تُستخدم <ul> للعناصر التي لا يهم ترتيبها (مثل قائمة مهام أو مكونات)، بينما تُستخدم <ol> للخطوات المتسلسلة المرقّمة. وكل عنصر بداخلها يجب أن يكون <li>.',
        keyPoint: 'لا تضع نصاً أو <div> مباشرة داخل <ul> بدون تغليفه بـ <li>.'
      },
      {
        id: 'h4-s2',
        title: 'بناء الجداول للبيانات فقط',
        explanation: 'الجدول <table> مخصص لعرض بيانات جدولية ذات صفوف وأعمدة (وليس لتصميم تخطيط الصفحة!). قسّمه إلى <thead> للعناوين باستخدام <th> و<tbody> للبيانات باستخدام <td>.',
        keyPoint: 'الوسم <th> يميز خلايا العناوين دلالياً وبصرياً عن خلايا البيانات <td>.'
      }
    ],
    exampleCode: `<h3>خطوات تعلم البرمجة</h3>
<ol>
  <li>فهم الفكرة نظرياً</li>
  <li>تطبيق المثال بيدك</li>
  <li>بناء مشروع حقيقي</li>
</ol>

<table border="1" cellpadding="8" style="border-collapse:collapse;width:100%;margin-top:12px;">
  <thead>
    <tr>
      <th>التقنية</th>
      <th>الدور الأساسي</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>HTML</td>
      <td>بنية المحتوى</td>
    </tr>
    <tr>
      <td>CSS</td>
      <td>التصميم والتخطيط</td>
    </tr>
  </tbody>
</table>`,
    exampleLanguage: 'html',
    exampleLines: [
      {
        lineNumber: 9,
        code: '  <thead>',
        title: 'رأس الجدول',
        summary: 'يجمع صفوف عناوين الأعمدة في أعلى الجدول.',
        tokens: [{ token: '<thead>', role: 'حاوية ترويسة الجدول', meaning: 'يفصل رؤوس الأعمدة عن بيانات الجدول', termId: 'html-table' }],
        whyNameOrPattern: 'يساعد المتصفح عند الطباعة أو التمرير الطويل على تمييز العناوين.',
        runtimeEffect: 'يعامل الصفوف بداخله كعناوين منطقية للجدول.',
        whatIfChanged: 'دمج الرأس مع البيانات يضعف التنظيم الدلالي للجدول.'
      }
    ],
    exercise: {
      title: 'قائمة مهارات وجدول متابعة',
      prompt: 'أنشئ قائمة غير مرتبة <ul> تحوي على الأقل عنصرين <li>، وجدولاً <table> يحتوي على <thead> و<th> و<tbody> و<td>.',
      language: 'html',
      starterCode: `<div>
  <!-- أنشئ ul بها عنصرا li، وجدول table يحتوي thead و tbody -->
</div>`,
      solutionCode: `<div>
  <ul>
    <li>HTML5</li>
    <li>CSS3</li>
  </ul>
  <table>
    <thead>
      <tr><th>المرحلة</th><th>الحالة</th></tr>
    </thead>
    <tbody>
      <tr><td>الأساسيات</td><td>مكتمل</td></tr>
    </tbody>
  </table>
</div>`,
      hints: ['ابدأ بـ <ul> وداخله <li>...</li> مرتين.', 'أضف <table> وداخله <thead> ثم <tbody>.'],
      checks: [
        { id: 'c1', label: 'وجود قائمة غير مرتبة <ul>', kind: 'dom_exists', target: 'ul', hint: 'أضف وسم <ul>.' },
        { id: 'c2', label: 'وجود عناصر قائمة <li>', kind: 'dom_exists', target: 'li', hint: 'أضف عنصرين <li> داخل <ul>.' },
        { id: 'c3', label: 'وجود جدول <table> ورأس <th>', kind: 'dom_exists', target: 'th', hint: 'أضف <table> بداخله <th> للرؤوس.' }
      ]
    },
    quiz: {
      id: 'q-html-4',
      type: 'best_choice',
      prompt: 'ما الوسم الصحيح لخلية عنوان العمود داخل <thead>؟',
      options: ['<td>', '<th>', '<tr>', '<li>'],
      correctAnswer: '<th>',
      explanation: 'الوسم <th> (Table Header) مخصص لخلايا العناوين، بينما <td> للبيانات و<tr> للصف بأكمله.',
      wrongFeedback: {
        '<td>': '<td> يُستخدم لخلايا البيانات العادية داخل <tbody>.',
        '<tr>': '<tr> يُعرّف الصف كاملاً وليس الخلية الواحدة.',
        '<li>': '<li> خاص بالقوائم وليس الجداول.'
      }
    }
  },
  {
    id: 'html-5',
    track: 'html',
    order: 5,
    unitTitle: 'التفاعل مع المستخدم',
    title: 'الأزرار وحقول الإدخال والنماذج (Forms)',
    subtitle: 'بناء نماذج قابلة للوصول عبر form و label و input و button',
    objective: 'إنشاء نموذج متكامل يربط كل حقل بتسميته ويستخدم أنواع الإدخال والتحقق المدمج.',
    durationMinutes: 10,
    prerequisites: ['html-4'],
    concepts: ['الأزرار button', 'حقول الإدخال input', 'التسمية label', 'النماذج form والتحقق'],
    relatedTerms: ['html-form', 'html-input', 'html-button'],
    steps: [
      {
        id: 'h5-s1',
        title: 'ربط label مع input',
        explanation: 'أعطِ حقل الإدخال معرفاً id ثم اربطه عبر <label for="..."> ليتمكن المستخدم من النقر على التسمية للتركيز داخل الحقل، ولتتمكن قارئات الشاشة من نطقه.',
        keyPoint: 'لا تعتمد على placeholder بديلاً عن <label> لأن placeholder يختفي بمجرد بدء الكتابة.'
      },
      {
        id: 'h5-s2',
        title: 'أنواع الإدخال وأنواع الأزرار',
        explanation: 'استخدم type="email" وtype="number" وrequired لتفعيل فحص المتصفح التلقائي. داخل النموذج اجعل زر الإرسال type="submit" والأزرار العادية type="button" حتى لا ترسل النموذج بالخطأ.',
        keyPoint: 'معالجة الإرسال في الواجهة تمنع إعادة تحميل الصفحة عبر event.preventDefault().'
      }
    ],
    exampleCode: `<form id="signupForm">
  <label for="emailInput">البريد الإلكتروني:</label><br />
  <input id="emailInput" type="email" required placeholder="name@example.com" />
  <br /><br />
  <button type="submit">تسجيل الآن</button>
</form>
<p id="msg"></p>
<script>
  document.getElementById('signupForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('emailInput').value;
    document.getElementById('msg').textContent = 'تم التحقق محلياً للبريد: ' + email;
  });
</script>`,
    exampleLanguage: 'html',
    exampleLines: [
      {
        lineNumber: 2,
        code: '  <label for="emailInput">البريد الإلكتروني:</label><br />',
        title: 'ربط التسمية بالحقل',
        summary: 'يربط النص التوضيحي بالحقل ذي المعرف emailInput.',
        tokens: [{ token: 'for="emailInput"', role: 'رابط تسمية', meaning: 'يطابق سمة id في حقل input', termId: 'html-form' }],
        whyNameOrPattern: 'النقر على التسمية ينقل المؤشر مباشرة للحقل.',
        runtimeEffect: 'يحسّن تجربة الجوال وإمكانية الوصول بشكل كبير.',
        whatIfChanged: 'اختلاف قيمة for عن id يفقد الربط التلقائي بينهما.'
      }
    ],
    exercise: {
      title: 'صمّم نموذج إضافة مهمة',
      prompt: 'أنشئ نموذجاً <form> يحتوي على <label> مرتبط بـ <input> (مع سمة id و required) وزر <button type="submit">.',
      language: 'html',
      starterCode: `<form>
  <!-- أضف label و input مع id و required و button -->
</form>`,
      solutionCode: `<form>
  <label for="taskTitle">عنوان المهمة:</label>
  <input id="taskTitle" type="text" required placeholder="اكتب المهمة..." />
  <button type="submit">إضافة</button>
</form>`,
      hints: ['تأكد من تطابق for في label مع id في input.', 'أضف required إلى حقل الإدخال وزر <button type="submit">.'],
      checks: [
        { id: 'c1', label: 'وجود وسم <form>', kind: 'dom_exists', target: 'form', hint: 'غلّف الحقول داخل <form>.' },
        { id: 'c2', label: 'وجود <label> و <input>', kind: 'dom_exists', target: 'label', hint: 'أضف <label>.' },
        { id: 'c3', label: 'وجود زر <button>', kind: 'dom_exists', target: 'button', hint: 'أضف زر <button>.' },
        { id: 'c4', label: 'سمة required على الحقل', kind: 'regex_match', expected: '<input[^>]*required', hint: 'أضف كلمة required داخل <input>.' }
      ]
    },
    quiz: {
      id: 'q-html-5',
      type: 'best_choice',
      prompt: 'لماذا نحدد type="button" لزر عادي موجود داخل وسم <form>؟',
      options: [
        'لأن الافتراضي داخل <form> هو type="submit" وقد يُرسل النموذج دون قصد',
        'لجعل لون الزر أزرق',
        'لإخفاء الزر في الجوال',
        'لأن type="button" يمنع النقر بالماوس'
      ],
      correctAnswer: 'لأن الافتراضي داخل <form> هو type="submit" وقد يُرسل النموذج دون قصد',
      explanation: 'أي <button> داخل <form> يُعامل كزر إرسال افتراضياً ما لم نُصرح بـ type="button".',
      wrongFeedback: {
        'لجعل لون الزر أزرق': 'الألوان تُحدد عبر CSS.',
        'لإخفاء الزر في الجوال': 'الإخفاء يتم عبر CSS.',
        'لأن type="button" يمنع النقر بالماوس': 'على العكس، يظل قابلاً للنقر دون إرسال النموذج.'
      }
    }
  },
  {
    id: 'html-6',
    track: 'html',
    order: 6,
    unitTitle: 'الهندسة الدلالية والوصول',
    title: 'العناصر الدلالية (Semantic HTML)',
    subtitle: 'استبدال فوضى <div> بـ header و nav و main و article و footer',
    objective: 'بناء تخطيط صفحة مفهومة للآلة والإنسان باستخدام الوسوم الدلالية الحديثة.',
    durationMinutes: 8,
    prerequisites: ['html-5'],
    concepts: ['header', 'nav', 'main', 'section و article', 'footer'],
    relatedTerms: ['html-semantic'],
    steps: [
      {
        id: 'h6-s1',
        title: 'لماذا نترك <div> للضرورة فقط؟',
        explanation: 'الوسم <div> حاوية صماء لا تخبر المتصفح أو قارئ الشاشة عن دورها. أما <header> و<nav> و<main> و<footer> فتصف وظيفة كل منطقة بدقة.',
        keyPoint: 'اجعل لكل صفحة <main> رئيسياً واحداً يحتوي على جوهر الصفحة.'
      }
    ],
    exampleCode: `<header>
  <h1>مدونة المطور العربي</h1>
  <nav aria-label="التنقل الرئيسي">
    <a href="#home">الرئيسية</a> |
    <a href="#articles">المقالات</a>
  </nav>
</header>
<main>
  <article>
    <h2>أهمية HTML الدلالي</h2>
    <p>يساعد محركات البحث وقارئات الشاشة على فهم صفحة الويب.</p>
  </article>
</main>
<footer>
  <p>جميع الحقوق محفوظة © مَدار</p>
</footer>`,
    exampleLanguage: 'html',
    exampleLines: [
      {
        lineNumber: 8,
        code: '<main>',
        title: 'منطقة المحتوى الرئيسي',
        summary: 'تحيط بالمحتوى الفريد والرئيسي للصفحة دون الشريط العلوي أو التذييل.',
        tokens: [{ token: '<main>', role: 'معلم دلالي رئيسي', meaning: 'تسمح بتخطي القوائم مباشرة إلى المحتوى', termId: 'html-semantic' }],
        whyNameOrPattern: 'اختصار واضح للمحتوى الرئيسي للصفحة.',
        runtimeEffect: 'تقفز قارئات الشاشة إليه فوراً عند اختيار الانتقال للمحتوى.',
        whatIfChanged: 'استخدام <div> بدله يحرم المستخدمين من علامات التنقل الذكية.'
      }
    ],
    exercise: {
      title: 'حوّل الصفحة لبنية دلالية نظيفة',
      prompt: 'ابنِ صفحة تحوي العناصر الأربعة: <header> و<nav> و<main> و<footer>.',
      language: 'html',
      starterCode: `<!-- استبدل التفكير بـ div واستخدم الوسوم الدلالية -->
<div>رأس الصفحة</div>`,
      solutionCode: `<header>
  <h1>منصتي</h1>
  <nav><a href="#top">الرئيسية</a></nav>
</header>
<main>
  <section>
    <h2>مرحباً بكم</h2>
  </section>
</main>
<footer>
  <small>تذييل الصفحة</small>
</footer>`,
      hints: ['أضف <header> و <nav> في الأعلى.', 'أضف <main> للمحتوى و <footer> للأسفل.'],
      checks: [
        { id: 'c1', label: 'وجود <header>', kind: 'dom_exists', target: 'header', hint: 'أضف وسم <header>.' },
        { id: 'c2', label: 'وجود <nav>', kind: 'dom_exists', target: 'nav', hint: 'أضف وسم <nav>.' },
        { id: 'c3', label: 'وجود <main>', kind: 'dom_exists', target: 'main', hint: 'أضف وسم <main>.' },
        { id: 'c4', label: 'وجود <footer>', kind: 'dom_exists', target: 'footer', hint: 'أضف وسم <footer>.' }
      ]
    },
    quiz: {
      id: 'q-html-6',
      type: 'best_choice',
      prompt: 'أي وسم أنسب لمقال أو بطاقة منتج مستقلة يمكن إعادة استخدامها بمفردها؟',
      options: ['<article>', '<nav>', '<footer>', '<span>'],
      correctAnswer: '<article>',
      explanation: '<article> يمثل محتوى قائماً بذاته مثل منشور أو مقال أو بطاقة منتج.',
      wrongFeedback: {
        '<nav>': '<nav> مخصص لروابط التنقل فقط.',
        '<footer>': '<footer> للتذييل في نهاية الصفحة أو القسم.',
        '<span>': '<span> حاوية نصية سطرية بدون دلالة هيكلية.'
      }
    }
  },
  {
    id: 'html-7',
    track: 'html',
    order: 7,
    unitTitle: 'الهندسة الدلالية والوصول',
    title: 'Class و ID وإمكانية الوصول (Accessibility)',
    subtitle: 'الفرق الدقيق بين المعرف الفريد والفئات المشتركة وسمات ARIA',
    objective: 'تسمية العناصر بذكاء باستخدام id و class وتوفير تجربة شاملة عبر سمات الوصول.',
    durationMinutes: 8,
    prerequisites: ['html-6'],
    concepts: ['id الفريد', 'class المشترك', 'إمكانية الوصول a11y', 'aria-label'],
    relatedTerms: ['html-class-id', 'html-aria'],
    steps: [
      {
        id: 'h7-s1',
        title: 'الفرق الجوهري بين id و class',
        explanation: 'المعرف id يشبه رقم الهوية: يجب أن يكون فريداً لعنصر واحد فقط في الصفحة. أما class فيشبه الزي الموحد: يمكن تكراره على عشرات البطاقات أو الأزرار لتنسيقها معاً.',
        keyPoint: 'لا تكرر نفس قيمة id في عنصرين داخل الصفحة نفسها.'
      },
      {
        id: 'h7-s2',
        title: 'الوصولية عبر aria-label والعناصر الأصلية',
        explanation: 'استخدم <button> للأفعال وليس <div onclick="..."> لأن الزر الأصلي يدعم لوحة المفاتيح تلقائياً. وللأزرار التي تحتوي أيقونة فقط، أضف aria-label تصف عمل الزر.',
        keyPoint: 'أفضل ARIA هي استخدام وسم HTML الدلالي الصحيح أولاً!'
      }
    ],
    exampleCode: `<section id="alerts-area">
  <button class="pill-btn" aria-label="إغلاق التنبيه">✕</button>
  <button class="pill-btn">حفظ التعديلات</button>
</section>`,
    exampleLanguage: 'html',
    exampleLines: [
      {
        lineNumber: 2,
        code: '  <button class="pill-btn" aria-label="إغلاق التنبيه">✕</button>',
        title: 'فئة متكررة + وصف وصول للأيقونة',
        summary: 'يشترك الزر مع غيره في class="pill-btn"، ويعوّض الرمز ✕ بسمة aria-label واضحة.',
        tokens: [
          { token: 'class="pill-btn"', role: 'فئة تنسيق متكررة', meaning: 'تُطبق تنسيقاً موحداً على عدة أزرار', termId: 'html-class-id' },
          { token: 'aria-label', role: 'تسمية وصولية', meaning: 'توفر نصاً مقروءاً لقارئات الشاشة', termId: 'html-aria' }
        ],
        whyNameOrPattern: 'القارئ الآلي لا يفهم رمز ✕ وحده، فتأتي aria-label لشرح الوظيفة.',
        runtimeEffect: 'يعرض الشكل نفسه مع نطق واضح "إغلاق التنبيه".',
        whatIfChanged: 'استخدام id مكرر أو إزالة aria-label يربك JavaScript وقارئات الشاشة.'
      }
    ],
    exercise: {
      title: 'زر أيقونة قابل للوصول ومعرف فريد',
      prompt: 'أنشئ قسماً له id="toolbar"، وداخله زران يحملان نفس الفئة class="action-btn"، وأحدهما يحوي رمزاً مع aria-label.',
      language: 'html',
      starterCode: `<section>
  <!-- أضف id="toolbar" وزري button بنفس الـ class مع aria-label -->
</section>`,
      solutionCode: `<section id="toolbar">
  <button class="action-btn" aria-label="حذف العنصر">🗑</button>
  <button class="action-btn">تحديث</button>
</section>`,
      hints: ['أضف id="toolbar" على <section>.', 'استخدم class="action-btn" على الزرين و aria-label على زر الرمز.'],
      checks: [
        { id: 'c1', label: 'وجود عنصر بالمعرف #toolbar', kind: 'dom_exists', target: '#toolbar', hint: 'أضف id="toolbar".' },
        { id: 'c2', label: 'وجود الفئة .action-btn', kind: 'dom_exists', target: '.action-btn', hint: 'أضف class="action-btn" على الأزرار.' },
        { id: 'c3', label: 'وجود سمة aria-label واضحة', kind: 'regex_match', expected: 'aria-label=["\'][^"\']+["\']', hint: 'أضف aria-label="..." لأحد الأزرار.' }
      ]
    },
    quiz: {
      id: 'q-html-7',
      type: 'best_choice',
      prompt: 'متى نختار class بدلاً من id؟',
      options: [
        'عندما نريد تطبيق نفس التنسيق أو التمييز على عدة عناصر متشابهة',
        'عندما نريد إخفاء العنصر من DOM',
        'عندما نكتب تعليقات HTML',
        'عندما نربط <label> مع <input>'
      ],
      correctAnswer: 'عندما نريد تطبيق نفس التنسيق أو التمييز على عدة عناصر متشابهة',
      explanation: 'السمة class قابلة للتكرار على عدة عناصر، بينما id يجب أن يكون فريداً.',
      wrongFeedback: {
        'عندما نريد إخفاء العنصر من DOM': 'الإخفاء لا يعتمد على class أو id.',
        'عندما نكتب تعليقات HTML': 'التعليقات تكتب بـ <!-- -->.',
        'عندما نربط <label> مع <input>': 'السمة for في <label> ترتبط بالسمة id وليس class.'
      }
    }
  },
  {
    id: 'html-8',
    track: 'html',
    order: 8,
    unitTitle: 'تطبيق المرحلة الأولى',
    title: 'بناء صفحة متكاملة بـ HTML الدلالي',
    subtitle: 'دمج الهيكلة والقوائم والنماذج والوصول في صفحة شخصية متكاملة',
    objective: 'بناء صفحة ويب كاملة سليمة دلالياً قبل البدء بتجميلها عبر CSS.',
    durationMinutes: 12,
    prerequisites: ['html-7'],
    concepts: ['صفحة متكاملة', 'التكامل الدلالي', 'النموذج والقائمة والروابط'],
    relatedTerms: ['html-semantic', 'html-form', 'html-lists'],
    steps: [
      {
        id: 'h8-s1',
        title: 'جمع كل ما تعلمناه في هيكل مترابط',
        explanation: 'الصفحة الحقيقية تجمع <header> للتعريف و<main> الذي يضم نبذة <section> وقائمة مهارات <ul> ونموذج تواصل <form>، ثم <footer> في النهاية.',
        keyPoint: 'اختبر دائماً أن الصفحة مفهومة وتُقرأ بتسلسل منطقي حتى قبل كتابة سطر CSS واحد.'
      }
    ],
    exampleCode: `<header>
  <h1>أحمد — مطور واجهات أمامية</h1>
  <nav><a href="#skills">المهارات</a> · <a href="#contact">تواصل معي</a></nav>
</header>
<main>
  <section id="skills">
    <h2>مهاراتي الحالية</h2>
    <ul>
      <li>بناء صفحات HTML5 دلالية</li>
      <li>تطبيق معايير الوصول</li>
    </ul>
  </section>
  <section id="contact">
    <h2>أرسل رسالة</h2>
    <form>
      <label for="senderName">اسمك:</label>
      <input id="senderName" type="text" required />
      <button type="submit">إرسال</button>
    </form>
  </section>
</main>
<footer><p>بُنيت بأساس HTML متين</p></footer>`,
    exampleLanguage: 'html',
    exampleLines: [
      {
        lineNumber: 6,
        code: '  <section id="skills">',
        title: 'قسم مسمى وقابل للربط الداخلي',
        summary: 'استخدام id="skills" يسمح للرابط <a href="#skills"> بالقفز إليه مباشرة.',
        tokens: [{ token: 'id="skills"', role: 'مرساة ومعرف فريد', meaning: 'يربط قسم المهارات بقائمة التنقل', termId: 'html-class-id' }],
        whyNameOrPattern: 'الربط الداخلي عبر # يعتمد على تطابق href مع id.',
        runtimeEffect: 'النقر على رابط المهارات يمرر الصفحة إلى هذا القسم.',
        whatIfChanged: 'تغيير id دون تحديث href يعطل رابط القفز الداخلي.'
      }
    ],
    exercise: {
      title: 'تحدي ختام HTML: صفحتك الشخصية الكاملة',
      prompt: 'ابنِ صفحة متكاملة تحتوي على <header> بداخله <h1>، و<main> يحوي قائمة <ul> ونموذج <form> فيه زر إرسال، وأخيراً <footer>.',
      language: 'html',
      starterCode: `<!-- اجمع عناصر الصفحة الشخصية الدلالية كاملة هنا -->
<header>
  <h1>ملفي الشخصي</h1>
</header>`,
      solutionCode: `<header>
  <h1>ملفي الشخصي</h1>
  <nav><a href="#about">نبذة</a></nav>
</header>
<main>
  <section id="about">
    <h2>أهدافي</h2>
    <ul>
      <li>إتقان CSS وJavaScript</li>
      <li>بناء مشاريع Vue 3</li>
    </ul>
  </section>
  <form>
    <label for="msgBox">رسالتك:</label>
    <input id="msgBox" type="text" required />
    <button type="submit">إرسال</button>
  </form>
</main>
<footer><p>رحلة مَدار</p></footer>`,
      hints: ['تأكد من وجود <header> و <main> و <footer>.', 'ضع <ul> و <form> داخل <main>.'],
      checks: [
        { id: 'c1', label: 'وجود <header> و <h1>', kind: 'dom_exists', target: 'h1', hint: 'أضف <h1> داخل <header>.' },
        { id: 'c2', label: 'وجود <main> وقائمة <ul>', kind: 'dom_exists', target: 'ul', hint: 'أضف قائمة <ul> داخل <main>.' },
        { id: 'c3', label: 'وجود نموذج <form>', kind: 'dom_exists', target: 'form', hint: 'أضف <form> للتواصل.' },
        { id: 'c4', label: 'وجود <footer>', kind: 'dom_exists', target: 'footer', hint: 'أضف تذييل <footer>.' }
      ]
    },
    quiz: {
      id: 'q-html-8',
      type: 'predict_output',
      prompt: 'عند النقر على الرابط <a href="#contact">تواصل</a>، ما الذي تبحث عنه الصفحة لتمرير الشاشة إليه؟',
      options: ['عنصر يحمل id="contact"', 'عنصر يحمل class="contact"', 'أول وسم <form>', 'وسم <head>'],
      correctAnswer: 'عنصر يحمل id="contact"',
      explanation: 'الرمز # في روابط الصفحة يرتبط بالمعرف الفريد id للعنصر الهدف.',
      wrongFeedback: {
        'عنصر يحمل class="contact"': 'روابط المرساة # تستهدف id وليس class.',
        'أول وسم <form>': 'لا يقفز للنموذج إلا إذا كان يحمل id="contact".',
        'وسم <head>': '<head> غير مرئي في الصفحة.'
      }
    }
  }
]

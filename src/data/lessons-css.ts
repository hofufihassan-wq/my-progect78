import type { Lesson } from '@/types'

export const CSS_LESSONS: Lesson[] = [
  {
    id: 'css-1',
    track: 'css',
    order: 1,
    unitTitle: 'المحددات والألوان والخلفيات',
    title: 'المحددات (Selectors) والألوان والخلفيات',
    subtitle: 'استهداف العناصر بدقة والتحكم في color و background والتباين',
    objective: 'فهم كيف تربط CSS القواعد بعناصر HTML عبر المحددات، وضبط ألوان مريحة عالية التباين.',
    durationMinutes: 9,
    prerequisites: ['html-8'],
    concepts: ['Selectors', 'color', 'background', 'التباين البصري'],
    relatedTerms: ['css-selectors', 'css-color-bg'],
    steps: [
      {
        id: 'c1-s1',
        title: 'كيف تختار CSS العنصر الصحيح؟',
        explanation: 'تستطيع الاستهداف باسم الوسم مثل p، أو بالفئة .card (تبدأ بنقطة)، أو بالمعرف #hero (يبدأ بـ #). القاعدة الأكثر تحديداً (Specificity) تفوز عند التعارض.',
        keyPoint: 'اعتمد على الفئات .class في معظم تنسيقاتك لأنها قابلة لإعادة الاستخدام وسهلة التعديل.'
      },
      {
        id: 'c1-s2',
        title: 'الألوان والخلفيات المتدرجة',
        explanation: 'الخاصية color تلون النص، بينما background تضبط لون الخلفية أو تدرجاً لونياً مثل linear-gradient(). احرص دوماً على وضوح النص فوق الخلفية.',
        keyPoint: 'لا تجعل النص رمادياً باهتاً فوق خلفية داكنة؛ التباين الواضح يريح العين.'
      }
    ],
    exampleCode: `#lab-target {
  background: linear-gradient(135deg, #171c27, #1d263b);
  color: #f2f4f8;
  padding: 20px;
  border-radius: 14px;
}
.lab-item {
  background-color: rgba(86, 139, 255, 0.16);
  color: #62d9e8;
}`,
    exampleLanguage: 'css',
    exampleLines: [
      {
        lineNumber: 1,
        code: '#lab-target {',
        title: 'محدد المعرّف ID Selector',
        summary: 'يستهدف العنصر الذي يحمل السمة id="lab-target".',
        tokens: [{ token: '#lab-target', role: 'محدد معرف', meaning: 'الرمز # يبحث عن id مطابق في HTML', termId: 'css-selectors' }],
        whyNameOrPattern: 'علامة # تشير إلى عنصر فريد واحد.',
        runtimeEffect: 'يطبق جميع القواعد بين {} على الحاوية المستهدفة.',
        whatIfChanged: 'استبدال # بنقطة . يبحث عن class بدلاً من id.'
      },
      {
        lineNumber: 2,
        code: '  background: linear-gradient(135deg, #171c27, #1d263b);',
        title: 'تدرج لوني هادئ للخلفية',
        summary: 'ينشئ انتقالاً ناعماً بين درجتين داكنتين بزاوية 135 درجة.',
        tokens: [{ token: 'background', role: 'خاصية الخلفية', meaning: 'تضبط لوناً أو تدرجاً أو صورة خلفية', termId: 'css-color-bg' }],
        whyNameOrPattern: 'التدرجات القريبة تمنح عمقاً دون تشتيت القارئ.',
        runtimeEffect: 'يرسم خلفية متدرجة ناعمة خلف العناصر.',
        whatIfChanged: 'وضع ألوان متناقضة فاقعة سيؤذي قراءة النص.'
      }
    ],
    exercise: {
      title: 'لوّن بطاقة المختبر بتدرج واضح',
      prompt: 'عدّل تنسيق #lab-target لإضافة خلفية background ولون نص color واضحين.',
      language: 'css',
      starterCode: `#lab-target {
  /* أضف background و color هنا */
}`,
      solutionCode: `#lab-target {
  background: linear-gradient(135deg, #121722, #1b2538);
  color: #f2f4f8;
  padding: 18px;
}`,
      hints: ['استخدم background: #171c27; أو linear-gradient.', 'أضف color: #f2f4f8; لضمان التباين.'],
      checks: [
        { id: 'c1', label: 'تطبيق خاصية background', kind: 'css_applied', target: 'backgroundColor', expected: 'rgb', hint: 'أضف background أو background-color.' },
        { id: 'c2', label: 'ضبط لون النص color', kind: 'regex_match', expected: 'color\\s*:', hint: 'أضف خاصية color داخل القاعدة.' }
      ]
    },
    quiz: {
      id: 'q-css-1',
      type: 'best_choice',
      prompt: 'أي محدد يمتلك أولوية أعلى عند تطبيقه على نفس العنصر؟',
      options: ['p (وسم)', '.card (فئة)', '#hero (معرف)', '* (الشامل)'],
      correctAnswer: '#hero (معرف)',
      explanation: 'ترتيب التخصيص (Specificity) يعطي المعرف # أولوية أعلى من الفئة . وأعلى من اسم الوسم.',
      wrongFeedback: {
        'p (وسم)': 'محدد الوسم أضعف أولوية من الفئة والمعرف.',
        '.card (فئة)': 'الفئة أقوى من الوسم لكنها أضعف من المعرف #.',
        '* (الشامل)': 'المحدد الشامل * يملك أقل أولوية (0).'
      }
    }
  },
  {
    id: 'css-2',
    track: 'css',
    order: 2,
    unitTitle: 'المحددات والألوان والخلفيات',
    title: 'النصوص والخطوط والقياس (Typography)',
    subtitle: 'ضبط font-size و font-weight و line-height لقراءة مريحة',
    objective: 'التحكم الاحترافي بتفاصيل النص العربي في الويب من حيث الحجم والسماكة وتباعد الأسطر.',
    durationMinutes: 8,
    prerequisites: ['css-1'],
    concepts: ['Typography', 'font-size', 'font-weight', 'line-height'],
    relatedTerms: ['css-typography'],
    steps: [
      {
        id: 'c2-s1',
        title: 'أسرار راحة القراءة في الواجهات',
        explanation: 'النص العربي يحتاج إلى line-height بين 1.6 و 1.8 كي لا تتلاصق الحروف والتشكيل. واستخدم font-size بوحدة rem أو px بوضوح مع font-weight للتمييز بين العناوين والفقرات.',
        keyPoint: 'لا تضع line-height أقل من 1.4 للنصوص الطويلة أبداً.'
      }
    ],
    exampleCode: `#lab-target {
  font-size: 16px;
  line-height: 1.75;
}
.lab-item {
  font-size: 1.05rem;
  font-weight: 700;
  letter-spacing: 0;
}`,
    exampleLanguage: 'css',
    exampleLines: [
      {
        lineNumber: 3,
        code: '  line-height: 1.75;',
        title: 'ارتفاع السطر وتنفس النص',
        summary: 'يحدد المسافة العمودية بين سطور الفقرة بنسبة 1.75 من حجم الخط.',
        tokens: [{ token: 'line-height', role: 'خاصية خطية', meaning: 'تباعد الأسطر عمودياً', termId: 'css-typography' }],
        whyNameOrPattern: 'القيمة بدون وحدة (1.75) تتكيف تلقائياً إذا تغير font-size.',
        runtimeEffect: 'تتسع الفراغات بين الأسطر فتصبح القراءة مريحة.',
        whatIfChanged: 'القيمة 1.0 تجعل السطور متزاحمة وصعبة القراءة.'
      }
    ],
    exercise: {
      title: 'حسّن وضوح خط البطاقات',
      prompt: 'اضبط font-size لـ .lab-item على 18px واضبط line-height على 1.7 داخل #lab-target.',
      language: 'css',
      starterCode: `#lab-target {
  /* اضبط line-height */
}
.lab-item {
  /* اضبط font-size و font-weight */
}`,
      solutionCode: `#lab-target {
  line-height: 1.7;
}
.lab-item {
  font-size: 18px;
  font-weight: 700;
}`,
      hints: ['اكتب line-height: 1.7; داخل #lab-target.', 'اكتب font-size: 18px; داخل .lab-item.'],
      checks: [
        { id: 'c1', label: 'تطبيق font-size', kind: 'regex_match', expected: 'font-size\\s*:\\s*18px', hint: 'اضبط font-size: 18px;.' },
        { id: 'c2', label: 'تطبيق line-height', kind: 'regex_match', expected: 'line-height\\s*:', hint: 'أضف line-height.' }
      ]
    },
    quiz: {
      id: 'q-css-2',
      type: 'best_choice',
      prompt: 'لماذا يُفضل كتابة line-height: 1.7 بدون وحدة بدلاً من 24px ثابتة؟',
      options: ['لأنها تتناسب تلقائياً مع تغير font-size للعنصر', 'لأن المتصفحات لا تدعم px', 'لتكبير عرض الشاشة', 'لإخفاء التمرير'],
      correctAnswer: 'لأنها تتناسب تلقائياً مع تغير font-size للعنصر',
      explanation: 'القيمة النسبية الخالية من الوحدة تحافظ على تناسق ارتفاع السطر حتى في العناوين الكبيرة.',
      wrongFeedback: {
        'لأن المتصفحات لا تدعم px': 'تدعم px لكنها ثابتة ولا تتغير مع حجم الخط.',
        'لتكبير عرض الشاشة': 'line-height يؤثر في السطور العمودية فقط.',
        'لإخفاء التمرير': 'لا علاقة لها بالتمرير.'
      }
    }
  },
  {
    id: 'css-3',
    track: 'css',
    order: 3,
    unitTitle: 'نموذج الصندوق والأبعاد',
    title: 'نموذج الصندوق: Width, Height, Margin, Padding, Border',
    subtitle: 'فهم Box Model والفرق الحاسم بين الحشو الداخلي والهامش الخارجي',
    objective: 'التحكم الدقيق في أبعاد العناصر وفراغاتها دون مفاجآت في القياس باستخدام border-box.',
    durationMinutes: 10,
    prerequisites: ['css-2'],
    concepts: ['Box Model', 'width و height', 'margin و padding', 'border', 'box-sizing: border-box'],
    relatedTerms: ['css-box-model', 'css-margin-padding'],
    steps: [
      {
        id: 'c3-s1',
        title: 'الطبقات الأربع لكل عنصر',
        explanation: 'كل عنصر هو صندوق يتكون من: المحتوى (width/height)، يحيط به الحشو الداخلي (padding)، ثم الإطار (border)، ثم الهامش الخارجي (margin) الذي يبعده عن جيرانه.',
        keyPoint: 'padding يوسّع المساحة داخل الإطار، بينما margin يوسّع المسافة خارج الإطار.'
      },
      {
        id: 'c3-s2',
        title: 'قاعدة box-sizing: border-box المنقذة',
        explanation: 'افتراضياً يضيف المتصفح padding و border فوق width! تفعيل box-sizing: border-box يدمجهما داخل العرض المحدد فلا يتجاوز الصندوق مساحته.',
        keyPoint: 'استخدم دائماً box-sizing: border-box لتبقى الأبعاد متوقعة ومضبوطة.'
      }
    ],
    exampleCode: `#lab-target {
  box-sizing: border-box;
  width: 100%;
  padding: 20px;
  margin: 12px auto;
  border: 2px solid #568bff;
}`,
    exampleLanguage: 'css',
    exampleLines: [
      {
        lineNumber: 2,
        code: '  box-sizing: border-box;',
        title: 'حساب العرض شاملاً الإطار والحشو',
        summary: 'يمنع الحشو padding والحدود border من زيادة العرض الكلي للصندوق.',
        tokens: [{ token: 'box-sizing: border-box', role: 'قاعدة قياس', meaning: 'تحتسب padding و border ضمن width', termId: 'css-box-model' }],
        whyNameOrPattern: 'بدونها قد يسبب width: 100% مع padding تمريرًا أفقياً غير مرغوب.',
        runtimeEffect: 'يبقى العرض الفعلي مطابقاً تماماً لـ width المحدد.',
        whatIfChanged: 'إرجاعها إلى content-box سيزيد العرض الكلي بمقدار 44px إضافية.'
      }
    ],
    exercise: {
      title: 'اضبط أبعاد وفراغات البطاقة',
      prompt: 'أعطِ #lab-target قيمة padding تساوي 24px وحدود border واضحة، مع box-sizing: border-box.',
      language: 'css',
      starterCode: `#lab-target {
  /* أضف box-sizing و padding و border */
}`,
      solutionCode: `#lab-target {
  box-sizing: border-box;
  padding: 24px;
  margin: 10px;
  border: 1px solid #62d9e8;
}`,
      hints: ['استخدم padding: 24px;', 'أضف border: 1px solid #62d9e8; و box-sizing: border-box;'],
      checks: [
        { id: 'c1', label: 'تطبيق padding: 24px', kind: 'css_applied', target: 'padding', expected: '24px', hint: 'اضبط padding: 24px;.' },
        { id: 'c2', label: 'تضمين box-sizing: border-box', kind: 'regex_match', expected: 'box-sizing\\s*:\\s*border-box', hint: 'أضف box-sizing: border-box;.' },
        { id: 'c3', label: 'إضافة إطار border', kind: 'regex_match', expected: 'border\\s*:', hint: 'أضف border: 1px solid ...' }
      ]
    },
    quiz: {
      id: 'q-css-3',
      type: 'predict_output',
      prompt: 'إذا كان لدينا عنصر عرضه width: 200px و padding: 20px من كل جانب و border: 5px مع box-sizing: border-box، فما عرضه الإجمالي على الشاشة؟',
      options: ['200px', '240px', '250px', '225px'],
      correctAnswer: '200px',
      explanation: 'مع border-box يدخل الحشو والإطار ضمن الـ 200px ولا يضافان عليها.',
      wrongFeedback: {
        '240px': 'هذا يتجاهل border-box أو يجمع padding فقط.',
        '250px': 'هذا هو الناتج في الوضع الافتراضي content-box (200 + 40 + 10).',
        '225px': 'الحساب يطبق على الجانبين معاً وليس جانباً واحداً.'
      }
    }
  },
  {
    id: 'css-4',
    track: 'css',
    order: 4,
    unitTitle: 'نموذج الصندوق والأبعاد',
    title: 'الحواف الدائرية والظلال والحالات التفاعلية (Pseudo Classes)',
    subtitle: 'استخدام border-radius و box-shadow و :hover و :focus',
    objective: 'إضفاء مظهر عصري ناعم وتفاعل بصري فوري عند مرور المؤشر أو التركيز بلوحة المفاتيح.',
    durationMinutes: 8,
    prerequisites: ['css-3'],
    concepts: ['border-radius', 'box-shadow', 'Pseudo Classes :hover :focus'],
    relatedTerms: ['css-border-radius', 'css-pseudo-classes'],
    steps: [
      {
        id: 'c4-s1',
        title: 'فخامة الزوايا والحدود الخفيفة',
        explanation: 'الحواف الدائرية border-radius: 16px تنعّم البطاقات، بينما box-shadow يخلق عمقاً هادئاً. والحالات الزائفة مثل :hover و:focus تستجيب لتفاعل المستخدم دون كتابة JavaScript!',
        keyPoint: 'لا تهمل :focus-visible أبداً؛ فهي التي تدل مستخدمي لوحة المفاتيح على مكانهم الحالي.'
      }
    ],
    exampleCode: `#lab-target {
  border-radius: 18px;
  padding: 20px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  box-shadow: 0 14px 34px rgba(0, 0, 0, 0.4);
}
.lab-item:hover {
  border-color: #62d9e8;
  background-color: rgba(98, 217, 232, 0.24);
}`,
    exampleLanguage: 'css',
    exampleLines: [
      {
        lineNumber: 7,
        code: '.lab-item:hover {',
        title: 'حالة التحويم التفاعلية :hover',
        summary: 'تُطبق التنسيقات بداخله فقط أثناء وقوف مؤشر الفأرة فوق العنصر.',
        tokens: [{ token: ':hover', role: 'فئة زائفة', meaning: 'تستجيب لحالة تفاعل مؤقتة للعنصر', termId: 'css-pseudo-classes' }],
        whyNameOrPattern: 'النقطتان : تميز الحالات الزائفة عن الفئات العادية.',
        runtimeEffect: 'يتغير لون الحدود والخلفية فور لمس المؤشر للبطاقة.',
        whatIfChanged: 'لا تظهر على الجوال باللمس بنفس الطريقة، لذا اجعل الوظائف متاحة بالنقر أيضاً.'
      }
    ],
    exercise: {
      title: 'حواف مستديرة وحالة تحويم',
      prompt: 'اجعل border-radius للحاوية #lab-target يساوي 20px، وأضف قاعدة .lab-item:hover تغيّر لون خلفيتها أو حدودها.',
      language: 'css',
      starterCode: `#lab-target {
  /* أضف border-radius: 20px */
}
/* أضف قاعدة :hover لـ .lab-item */`,
      solutionCode: `#lab-target {
  border-radius: 20px;
  padding: 18px;
  border: 1px solid rgba(255,255,255,0.1);
}
.lab-item:hover {
  border-color: #eac45c;
  background-color: rgba(234, 196, 92, 0.2);
}`,
      hints: ['أضف border-radius: 20px; داخل #lab-target.', 'أضف .lab-item:hover { ... }.'],
      checks: [
        { id: 'c1', label: 'تطبيق border-radius: 20px', kind: 'css_applied', target: 'borderRadius', expected: '20px', hint: 'اضبط border-radius: 20px;.' },
        { id: 'c2', label: 'وجود قاعدة :hover', kind: 'regex_match', expected: ':hover', hint: 'أضف قاعدة تحتوي :hover.' }
      ]
    },
    quiz: {
      id: 'q-css-4',
      type: 'best_choice',
      prompt: 'أي قيمة لـ border-radius تجعل المربع دائرة كاملة؟',
      options: ['50%', '10px', '0', '100px فقط'],
      correctAnswer: '50%',
      explanation: 'النسبة 50% تحني كل ضلع من المنتصف فتنتج دائرة مثالية لأي مربع بأي حجم.',
      wrongFeedback: {
        '10px': '10px تنعم الزوايا فقط دون تكوين دائرة.',
        '0': '0 تجعل الزوايا حادة.',
        '100px فقط': '100px تصنع كبسولة وقد لا تضمن دائرة إذا تغيرت الأبعاد.'
      }
    }
  },
  {
    id: 'css-5',
    track: 'css',
    order: 5,
    unitTitle: 'أنظمة العرض والتموضع',
    title: 'Display و Position في بناء الواجهات',
    subtitle: 'الفرق بين block و inline و inline-block والتموضع relative/absolute/sticky',
    objective: 'فهم تدفق الصفحة الطبيعي وكيفية تثبيت القوائم أو وضع شارات فوق البطاقات بدقة.',
    durationMinutes: 10,
    prerequisites: ['css-4'],
    concepts: ['Display block/inline/inline-block/none', 'Position relative/absolute/fixed/sticky'],
    relatedTerms: ['css-display', 'css-position'],
    steps: [
      {
        id: 'c5-s1',
        title: 'طبيعة Display للعناصر',
        explanation: 'عناصر block (مثل div و p) تأخذ عرض السطر كاملاً، وعناصر inline (مثل span و a) تجلس بجانب بعضها ولا تقبل width/height، أما inline-block فتجمع بين التجاور وقبول الأبعاد.',
        keyPoint: 'استخدم display: none لإخفاء عنصر وإزالة مساحته تماماً.'
      },
      {
        id: 'c5-s2',
        title: 'القاعدة الذهبية لـ Position',
        explanation: 'عند استخدام position: absolute لوضع شارة في زاوية بطاقة، يجب أن يحمل الأب position: relative حتى يتموضع الابن بالنسبة للبطاقة وليس بالنسبة لكامل الصفحة!',
        keyPoint: 'position: sticky رائع للأشرطة العلوية التي تلتصق بأعلى الشاشة أثناء التمرير.'
      }
    ],
    exampleCode: `#lab-target {
  position: relative;
  padding: 28px 18px 18px;
  border: 1px solid rgba(255,255,255,0.14);
  border-radius: 14px;
}
.lab-item {
  display: inline-block;
  margin: 4px;
}`,
    exampleLanguage: 'css',
    exampleLines: [
      {
        lineNumber: 2,
        code: '  position: relative;',
        title: 'تحديد نقطة المرجع للتموضع',
        summary: 'يجعل #lab-target إطاراً مرجعياً لأي عنصر داخلي يأخذ position: absolute.',
        tokens: [{ token: 'position: relative', role: 'مرجع تموضع', meaning: 'يسمح بإزاحة العنصر أو احتواء أبناء absolute', termId: 'css-position' }],
        whyNameOrPattern: 'أشهر نمط في تصميم البطاقات التي تحتوي على شارات زاوية.',
        runtimeEffect: 'يحافظ العنصر على مكانه في التدفق مع تفعيل طبقة مرجعية.',
        whatIfChanged: 'بدونه سيقفز الابن ذو absolute إلى زاوية النافذة كلها.'
      }
    ],
    exercise: {
      title: 'تفعيل Display و Position',
      prompt: 'اجعل #lab-target يحمل position: relative، واجعل عناصر .lab-item تظهر بجانب بعضها عبر display: inline-block.',
      language: 'css',
      starterCode: `#lab-target {
  /* أضف position */
}
.lab-item {
  /* أضف display */
}`,
      solutionCode: `#lab-target {
  position: relative;
  padding: 16px;
}
.lab-item {
  display: inline-block;
  margin-inline-end: 8px;
}`,
      hints: ['اكتب position: relative; داخل #lab-target.', 'اكتب display: inline-block; داخل .lab-item.'],
      checks: [
        { id: 'c1', label: 'تطبيق position: relative', kind: 'regex_match', expected: 'position\\s*:\\s*relative', hint: 'أضف position: relative;.' },
        { id: 'c2', label: 'تطبيق display: inline-block', kind: 'regex_match', expected: 'display\\s*:\\s*inline-block', hint: 'أضف display: inline-block;.' }
      ]
    },
    quiz: {
      id: 'q-css-5',
      type: 'best_choice',
      prompt: 'ماذا يحدث إذا أعطيت شارة <span> الخاصية position: absolute داخل بطاقة بدون position: relative على البطاقة؟',
      options: ['تتموضع بالنسبة لأقرب أب له تموضع أو لجسم الصفحة كله', 'تختفي من الشاشة', 'تتحول إلى Flexbox', 'تأخذ عرض 100%'],
      correctAnswer: 'تتموضع بالنسبة لأقرب أب له تموضع أو لجسم الصفحة كله',
      explanation: 'العنصر ذو absolute يبحث صعوداً في الشجرة عن أول أب له position غير static.',
      wrongFeedback: {
        'تختفي من الشاشة': 'لا تختفي بل قد تذهب لزاوية الصفحة البعيدة.',
        'تتحول إلى Flexbox': 'position لا يغير display إلى flex.',
        'تأخذ عرض 100%': 'بل ينكمش عرضها لمحتواها افتراضياً.'
      }
    }
  },
  {
    id: 'css-6',
    track: 'css',
    order: 6,
    unitTitle: 'أنظمة التخطيط الحديثة',
    title: 'التخطيط المرن Flexbox',
    subtitle: 'ترتيب ومحاذة العناصر في محور واحد عبر justify-content و align-items و gap',
    objective: 'إتقان توزيع القوائم والبطاقات وتوسيط العناصر عمودياً وأفقياً بكل سلاسة.',
    durationMinutes: 11,
    prerequisites: ['css-5'],
    concepts: ['display: flex', 'flex-direction', 'justify-content', 'align-items', 'gap', 'flex-wrap'],
    relatedTerms: ['css-flexbox'],
    steps: [
      {
        id: 'c6-s1',
        title: 'المحور الرئيسي والمحور العرضي',
        explanation: 'بمجرد كتابة display: flex على الأب، تترتب الأبناء في صف (row) ويمكن قلبها لعمود (column). الخاصية justify-content توزع العناصر على المحور الرئيسي، بينما align-items تحاذيها على المحور العرضي.',
        keyPoint: 'استخدم gap: 12px لوضع فراغات نظيفة بين العناصر دون الحاجة لهامش متكرر.'
      }
    ],
    exampleCode: `#lab-target {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  padding: 16px;
}`,
    exampleLanguage: 'css',
    exampleLines: [
      {
        lineNumber: 4,
        code: '  justify-content: space-between;',
        title: 'التوزيع على المحور الرئيسي',
        summary: 'يدفع أول عنصر للبداية وآخر عنصر للنهاية ويوزع الفراغ بين الباقين بالتساوي.',
        tokens: [{ token: 'justify-content', role: 'خاصية محاذاة Flexbox', meaning: 'تتحكم في توزيع العناصر على محور الاتجاه', termId: 'css-flexbox' }],
        whyNameOrPattern: 'ممتازة للأشرطة العلوية التي تضع الشعار في جهة والأزرار في الجهة الأخرى.',
        runtimeEffect: 'تتباعد البطاقات بالتساوي لملء عرض الحاوية.',
        whatIfChanged: 'تغييرها إلى center يجمع كل العناصر في المنتصف.'
      }
    ],
    exercise: {
      title: 'صف متوازن بـ Flexbox',
      prompt: 'اجعل #lab-target حاوية مرنة display: flex تتوزع عناصرها في المنتصف أفقياً (justify-content: center) وعمودياً (align-items: center) مع فراغ gap: 16px.',
      language: 'css',
      starterCode: `#lab-target {
  min-height: 180px;
  /* حوّله إلى Flexbox متمركز */
}`,
      solutionCode: `#lab-target {
  min-height: 180px;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
}`,
      hints: ['أضف display: flex;', 'أضف justify-content: center; و align-items: center; و gap: 16px;'],
      checks: [
        { id: 'c1', label: 'تفعيل display: flex', kind: 'css_applied', target: 'display', expected: 'flex', hint: 'اكتب display: flex;.' },
        { id: 'c2', label: 'التوسيط عبر justify-content: center', kind: 'css_applied', target: 'justifyContent', expected: 'center', hint: 'اكتب justify-content: center;.' },
        { id: 'c3', label: 'المحاذاة العمودية align-items: center', kind: 'css_applied', target: 'alignItems', expected: 'center', hint: 'اكتب align-items: center;.' }
      ]
    },
    quiz: {
      id: 'q-css-6',
      type: 'best_choice',
      prompt: 'أي خاصية تسمح لعناصر Flexbox بالنزول إلى سطر جديد عند ضيق الشاشة بدل الانضغاط؟',
      options: ['flex-wrap: wrap', 'justify-content: wrap', 'align-items: break', 'display: wrap'],
      correctAnswer: 'flex-wrap: wrap',
      explanation: 'القيمة الافتراضية هي nowrap (سطر واحد)، وتغييرها إلى wrap يمنع تكدس العناصر أفقياً.',
      wrongFeedback: {
        'justify-content: wrap': 'justify-content للمحاذاة ولا تقبل القيمة wrap.',
        'align-items: break': 'لا توجد قيمة باسم break في align-items.',
        'display: wrap': 'wrap ليست قيمة لـ display.'
      }
    }
  },
  {
    id: 'css-7',
    track: 'css',
    order: 7,
    unitTitle: 'أنظمة التخطيط الحديثة',
    title: 'التخطيط الشبكي ثنائي الأبعاد CSS Grid',
    subtitle: 'تصميم شبكات بطاقات متساوية باستخدام grid-template-columns و fr و repeat',
    objective: 'بناء شبكات احترافية تتحكم في الصفوف والأعمدة معاً في سطور قليلة.',
    durationMinutes: 10,
    prerequisites: ['css-6'],
    concepts: ['display: grid', 'grid-template-columns', 'وحدة fr', 'repeat()', 'gap'],
    relatedTerms: ['css-grid'],
    steps: [
      {
        id: 'c7-s1',
        title: 'متى نختار Grid بدل Flexbox؟',
        explanation: 'Flexbox ممتاز لصف واحد أو عمود واحد، بينما CSS Grid متفوق عندما تريد شبكة حقيقية من صفوف وأعمدة تتساوى فيها عرض البطاقات بدقة عبر repeat(3, 1fr).',
        keyPoint: 'الوحدة 1fr تعني حصة مرنة من المساحة المتاحة داخل الشبكة.'
      }
    ],
    exampleCode: `#lab-target {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 14px;
  padding: 12px;
}`,
    exampleLanguage: 'css',
    exampleLines: [
      {
        lineNumber: 3,
        code: '  grid-template-columns: repeat(3, 1fr);',
        title: 'تعريف 3 أعمدة متساوية مرنة',
        summary: 'تُنشئ 3 أعمدة يتقاسم كل منها ثلث العرض المتبقي بعد خصم gap.',
        tokens: [{ token: 'grid-template-columns', role: 'تخطيط الأعمدة', meaning: 'يحدد عدد وعرض أعمدة الشبكة', termId: 'css-grid' }],
        whyNameOrPattern: 'الاختصار repeat(3, 1fr) أنظف من كتابة 1fr 1fr 1fr.',
        runtimeEffect: 'تصطف البطاقات الثلاث في شبكة متوازنة الأعمدة.',
        whatIfChanged: 'استخدام repeat(auto-fit, minmax(160px, 1fr)) يجعل الشبكة تتجاوب تلقائياً بدون Media Query!'
      }
    ],
    exercise: {
      title: 'أنشئ شبكة من 3 أعمدة مرنة',
      prompt: 'حوّل #lab-target إلى شبكة CSS Grid تضم 3 أعمدة متساوية (1fr) مع مسافة gap: 12px.',
      language: 'css',
      starterCode: `#lab-target {
  /* أضف display: grid و grid-template-columns و gap */
}`,
      solutionCode: `#lab-target {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}`,
      hints: ['أضف display: grid;', 'استخدم grid-template-columns: repeat(3, 1fr); و gap: 12px;'],
      checks: [
        { id: 'c1', label: 'تفعيل display: grid', kind: 'css_applied', target: 'display', expected: 'grid', hint: 'اضبط display: grid;.' },
        { id: 'c2', label: 'تحديد الأعمدة بـ grid-template-columns', kind: 'regex_match', expected: 'grid-template-columns\\s*:', hint: 'أضف grid-template-columns.' }
      ]
    },
    quiz: {
      id: 'q-css-7',
      type: 'best_choice',
      prompt: 'ماذا تعني الوحدة 1fr في CSS Grid؟',
      options: ['جزء مرن (Fraction) من المساحة المتاحة في الشبكة', '1 إطار في الثانية', '100 بكسل ثابتة', 'عرض الشاشة الكامل دائماً'],
      correctAnswer: 'جزء مرن (Fraction) من المساحة المتاحة في الشبكة',
      explanation: 'تقسم fr المساحة المتبقية بعد المسافات الثابتة وgap إلى حصص نسبية.',
      wrongFeedback: {
        '1 إطار في الثانية': 'fr اختصار Fraction وليس Frame Rate.',
        '100 بكسل ثابتة': 'إنها وحدة مرنة وليست بالبكسل الثابت.',
        'عرض الشاشة الكامل دائماً': '1fr تأخذ العرض المتاح كله فقط إذا كان هناك عمود واحد.'
      }
    }
  },
  {
    id: 'css-8',
    track: 'css',
    order: 8,
    unitTitle: 'المتغيرات والتجاوب والتنظيم',
    title: 'المتغيرات (CSS Variables) والتصميم المتجاوب و Media Queries',
    subtitle: 'توحيد الألوان عبر :root و --var والتكيف مع شاشات الجوال',
    objective: 'بناء ملفات CSS منظمة قابلة للصيانة تتجاوب بسلاسة من 360px إلى الشاشات الكبيرة.',
    durationMinutes: 10,
    prerequisites: ['css-7'],
    concepts: ['CSS Variables --var', 'Responsive Design', 'Media Queries @media', 'تنظيم ملفات التنسيق'],
    relatedTerms: ['css-variables', 'css-media-query'],
    steps: [
      {
        id: 'c8-s1',
        title: 'لماذا نستخدم متغيرات CSS؟',
        explanation: 'بدل تكرار #568BFF في عشرين مكاناً، نعرفه مرة واحدة داخل :root { --brand: #568bff; } ثم نستخدمه عبر var(--brand). وتغيير اللون من سطر واحد يحدّث الموقع كله!',
        keyPoint: 'قسّم CSS إلى ملف للمتغيرات (tokens) وملف للقواعد الأساسية وملف للمكونات.'
      },
      {
        id: 'c8-s2',
        title: 'استعلامات الوسائط @media',
        explanation: 'باستخدام @media (max-width: 640px) نُكيّف الشبكة على الجوال لتصبح عموداً واحداً، بينما تبقى 3 أعمدة على سطح المكتب.',
        keyPoint: 'صمّم بمرونة من البداية (النسب و minmax و wrap) قبل إضافة Media Queries.'
      }
    ],
    exampleCode: `:root {
  --card-accent: #568bff;
  --card-radius: 14px;
}
#lab-target {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}
.lab-item {
  border-color: var(--card-accent);
  border-radius: var(--card-radius);
}
@media (max-width: 520px) {
  #lab-target {
    grid-template-columns: 1fr;
  }
}`,
    exampleLanguage: 'css',
    exampleLines: [
      {
        lineNumber: 2,
        code: '  --card-accent: #568bff;',
        title: 'تعريف متغير CSS مخصّص',
        summary: 'يخزن اللون في الجذر :root ليصبح متاحاً في كل مكان عبر var(--card-accent).',
        tokens: [{ token: '--card-accent', role: 'متغير CSS', meaning: 'يبدأ دائماً بشرطتين --', termId: 'css-variables' }],
        whyNameOrPattern: 'يسهل بناء الثيم الداكن والفاتح بتبديل قيم المتغيرات فقط.',
        runtimeEffect: 'يرث كل عنصر قيمة المتغير ديناميكياً.',
        whatIfChanged: 'حذف الشرطتين -- سيجعل المتصفح يتجاهله كخاصية غير صالحة.'
      }
    ],
    exercise: {
      title: 'استخدم متغيراً واستعلام @media',
      prompt: 'عرّف متغير --accent داخل :root واستخدمه عبر var(--accent) في .lab-item، وأضف @media (max-width: 600px).',
      language: 'css',
      starterCode: `:root {
  /* عرّف --accent */
}
.lab-item {
  /* استخدم var(--accent) */
}
/* أضف @media لشاشات الجوال */`,
      solutionCode: `:root {
  --accent: #62d9e8;
}
#lab-target {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
}
.lab-item {
  border: 1px solid var(--accent);
}
@media (max-width: 600px) {
  #lab-target {
    grid-template-columns: 1fr;
  }
}`,
      hints: ['اكتب --accent: #62d9e8; داخل :root.', 'استخدم var(--accent) ثم أضف @media (max-width: 600px) { ... }.'],
      checks: [
        { id: 'c1', label: 'تعريف واستخدام متغير CSS', kind: 'regex_match', expected: 'var\\(--', hint: 'استخدم var(--...) لتطبيق المتغير.' },
        { id: 'c2', label: 'إضافة استعلام شاشة @media', kind: 'regex_match', expected: '@media', hint: 'أضف قاعدة @media.' }
      ]
    },
    quiz: {
      id: 'q-css-8',
      type: 'best_choice',
      prompt: 'ما الصيغة الصحيحة لاستدعاء متغير CSS اسمه --primary؟',
      options: ['var(--primary)', '$primary', '--primary()', 'get(--primary)'],
      correctAnswer: 'var(--primary)',
      explanation: 'تستدعى متغيرات CSS دائماً عبر الدالة القياسية var(--name).',
      wrongFeedback: {
        '$primary': 'علامة $ تُستخدم في SCSS وليس CSS القياسية.',
        '--primary()': 'لا تُستدعى المتغيرات كدوال مباشرة.',
        'get(--primary)': 'لا توجد دالة باسم get() في CSS.'
      }
    }
  },
  {
    id: 'css-9',
    track: 'css',
    order: 9,
    unitTitle: 'الحركة والتفاعل المتقدم',
    title: 'Transform و Transitions و Animations',
    subtitle: 'صناعة حركات ناعمة وسريعة باستخدام GPU (transform و opacity)',
    objective: 'إنشاء انتقالات استجابة مصغرة وحركات @keyframes عالية الأداء مع احترام تقليل الحركة.',
    durationMinutes: 10,
    prerequisites: ['css-8'],
    concepts: ['transform', 'transition', '@keyframes animations', 'أداء الحركات'],
    relatedTerms: ['css-transform', 'css-transition', 'css-animation'],
    steps: [
      {
        id: 'c9-s1',
        title: 'الفرق بين Transition و Animation',
        explanation: 'الخاصية transition تنعم الانتقال بين حالتين عند حدوث تغيير مثل :hover. أما animation فتسمح بحركات مستمرة أو متعددة المراحل عبر @keyframes دون تدخل المستخدم.',
        keyPoint: 'استخدم transform و opacity في الحركات لأن المتصفح ينفذها على بطاقة الرسوميات بسلاسة 60fps.'
      }
    ],
    exampleCode: `.lab-item {
  transition: transform 220ms cubic-bezier(0.22, 1, 0.36, 1), border-color 220ms ease;
}
.lab-item:hover {
  transform: translateY(-4px) scale(1.02);
  border-color: #62d9e8;
}
@keyframes gentleGlow {
  0%, 100% { box-shadow: 0 0 0 rgba(86, 139, 255, 0); }
  50% { box-shadow: 0 0 22px rgba(86, 139, 255, 0.35); }
}
#lab-target {
  animation: gentleGlow 3s ease-in-out infinite;
}`,
    exampleLanguage: 'css',
    exampleLines: [
      {
        lineNumber: 2,
        code: '  transition: transform 220ms cubic-bezier(0.22, 1, 0.36, 1), border-color 220ms ease;',
        title: 'انتقال ناعم سريع',
        summary: 'يجعل ارتفاع البطاقة وتغير لون الإطار يتم بسلاسة خلال 220ms.',
        tokens: [{ token: 'transition', role: 'خاصية انتقال', meaning: 'تنعم التغيير الزمني لخصائص محددة', termId: 'css-transition' }],
        whyNameOrPattern: 'توقيت 180-250ms يشعر المستخدم بالاستجابة الفورية دون إبطاء.',
        runtimeEffect: 'عند التحويم ترتفع البطاقة بنعومة وتعود بسلاسة.',
        whatIfChanged: 'جعل المدة 2000ms سيجعل الواجهة تبدو ثقيلة وبطيئة.'
      }
    ],
    exercise: {
      title: 'حركة تحويم احترافية',
      prompt: 'أضف transition على .lab-item وحركة transform: translateY(-4px) عند :hover.',
      language: 'css',
      starterCode: `.lab-item {
  /* أضف transition */
}
.lab-item:hover {
  /* أضف transform */
}`,
      solutionCode: `.lab-item {
  transition: transform 200ms ease, border-color 200ms ease;
}
.lab-item:hover {
  transform: translateY(-4px);
  border-color: #62d9e8;
}`,
      hints: ['اكتب transition: transform 200ms ease; داخل .lab-item.', 'أضف transform: translateY(-4px); داخل .lab-item:hover.'],
      checks: [
        { id: 'c1', label: 'تضمين خاصية transition', kind: 'regex_match', expected: 'transition\\s*:', hint: 'أضف transition داخل .lab-item.' },
        { id: 'c2', label: 'تضمين transform مع translateY', kind: 'regex_match', expected: 'transform\\s*:', hint: 'أضف transform داخل :hover.' }
      ]
    },
    quiz: {
      id: 'q-css-9',
      type: 'best_choice',
      prompt: 'أي خاصيتين تُعدّان الأفضل أداءً في الحركات لتجنب إعادة حساب تخطيط الصفحة؟',
      options: ['transform و opacity', 'width و margin-left', 'top و height', 'padding و font-size'],
      correctAnswer: 'transform و opacity',
      explanation: 'يعالج المتصفح transform و opacity في طبقة التركيب مباشرة دون إجبار إعادة حساب Layout.',
      wrongFeedback: {
        'width و margin-left': 'تحريكها يسبب إعادة حساب التخطيط (Reflow) في كل إطار.',
        'top و height': 'تؤدي إلى إعادة توزيع العناصر المجاورة باستمرار.',
        'padding و font-size': 'تغيّر أبعاد النصوص والصناديق فتستهلك معالجة عالية أثناء الحركة.'
      }
    }
  }
]

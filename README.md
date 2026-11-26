# مَدار كود (Madar Code) — منصة عربية تفاعلية لتعليم البرمجة

**مَدار كود** منصة تعليمية عربية متكاملة لتعليم **HTML5 و CSS3 و JavaScript و Vue 3** من الصفر حتى بناء مشاريع حقيقية، مبنية بمعمارية حديثة قائمة على **Vue 3 + TypeScript + Vite + Pinia + Vue Router + CodeMirror 6 + Acorn AST + `@vue/compiler-sfc`**.

---

## أبرز المميزات الفعلية المنفذة

- **تجربة ترحيب وتقييم مستوى (Onboarding)**: شاشة دخول أنيقة بخلفية محيطية متحركة وصوت ترحيبي خفيف (Web Audio API)، مع 4 أسئلة اختيارية تقترح نقطة البداية المناسبة وتتيح التخطي المباشر.
- **لوحة تحكم بإحصاءات حقيقية**: تعرض الدرس الحالي، نسبة الإتقان المحسوبة من القراءة والتجربة والتمارين والاختبارات، مرحلة مشروع إدارة المهام، المصطلحات المستحقة للمراجعة المتباعدة، وإنجازات المهارات الواقعية.
- **خريطة تعلم تفاعلية (`Roadmap`)**: مسار بصري يربط المراحل الخمس (`HTML → CSS → JavaScript → Vue 3 → Final Project`) مع تمييز 5 حالات تعلم حقيقية دون قفل تعسفي للدروس.
- **43 درساً تفاعلياً عملياً**:
  - 8 دروس HTML5 (الهيكل، العناوين، الروابط والصور، القوائم والجداول، النماذج، الوسوم الدلالية، الوصولية، وبناء صفحة متكاملة).
  - 9 دروس CSS3 (المحددات، الألوان، الخطوط، Box Model، الحواف والظلال و`:hover`، `display/position`، Flexbox، Grid، التجاوب والمتغيرات، `transform/transition/animation`).
  - 15 درساً في JavaScript (من المتغيرات و`===` والحلقات والمصفوفات `push/pop/shift/unshift/filter/map/find/forEach/reduce` والكائنات والتفكيك و`...` والدوال والنطاق وDOM والأحداث وJSON وlocalStorage والوحدات وPromises و`async/await` و`fetch` ومعالجة الأخطاء).
  - 11 درساً في Vue 3 Composition API و`<script setup>` (`SFC`, `ref`, `reactive`, `.value`, `v-model`, `v-bind`, `v-if/v-show`, `v-for/:key`, `computed`, `watch`, `Events`, `defineProps`, `defineEmits`, `Slots`, `onMounted`, `Composables`, `Vue Router`, `Pinia`, وربط API).
- **شرح الأكواد سطراً بسطر (`LineExplainerPanel`)**: الضغط على أي سطر يفكك رموزه (مثل `const`, `tasks`, `=`, `ref`, `()`, `[]`) ويشرح سبب التسمية والأثر التنفيذي وماذا يحدث عند التعديل مع ربط مباشر بالقاموس.
- **المحاكي البرمجي المتقدم**:
  - محرر **CodeMirror 6** بأرقام الأسطر، التلوين، الإكمال التلقائي، البحث `Ctrl+F`، التراجع/الإعادة، الحفظ التلقائي، واختصار التشغيل `Ctrl+Enter`.
  - **تنفيذ حقيقي خطوة بخطوة** مدعوم بمحلل AST (`acorn`) لتتبع الحلقات والشروط ومكدس الدوال وتغير المتغيرات (`القيمة السابقة → الجديدة`)، و**تصور حركة البيانات** لدوال المصفوفات (`push/pop/filter/map/find/reduce/return`).
  - تنفيذ معزول عبر `<iframe sandbox="allow-scripts">` (دون `allow-same-origin`) و**Web Worker** مع مهلة أمان وزر إيقاف فوري لحماية المتصفح من الحلقات اللانهائية.
- **4 مختبرات تفاعلية**: مختبر HTML مع شجرة DOM وتحذيرات الوصول، مختبر CSS البصري المتحرك المتزامن ثنائياً مع الكود، مختبر JS، ومختبر Vue 3 SFC الحقيقي.
- **القاموس البرمجي الذكي (89 مصطلحاً قابلاً للتشغيل)**: بحث عربي مطبّع، وإنجليزي، وبالرموز (`===`, `=>`, `v-model`, `:key`)، وتسامح مع الأخطاء الإملائية البسيطة، مع أمثلة تشغيل حية داخل القاموس وخريطة ارتباط المفاهيم ونطق صوتي وتحدٍ سريع.
- **التفكير البرمجي (`من الفكرة إلى الكود`) ووضع الأخطاء (`Debug Mode`)**: 4 تحديات لتقسيم المشكلة وترتيب الخوارزمية بمخطط بصري، و12 تحدي إصلاح أخطاء مع ترجمة رسائل الخطأ الإنجليزية للعربية + تحدي قراءة الكود.
- **نظام المشاريع العملية**: يتصدره مشروع **إدارة المهام المتكامل (18 محطة)** من HTML حتى Vue 3 والمكونات والـ Props/Emits، إضافةً لصفحة شخصية ومتجر منتجات ولوحة Kanban، مع وضع `Build From Scratch`.
- **البحث الشامل (`Ctrl+K`) والمساعد التعليمي السياقي المحلي**: بدون ادعاء ذكاء اصطناعي خارجي وبلا أي خدمات مدفوعة.
- **التخصيص والأمان والحفظ المستقل**: مساحة التخزين `madar_code_platform_v1` مستقلة تماماً عن المشروع السابق، مع تصدير واستيراد JSON مفحوص ضد Prototype Pollution والأحجام الكبيرة (>2MB).

---

## التشغيل المحلي والتطوير

```bash
# 1. تثبيت الاعتماديات
npm install

# 2. تشغيل خادم التطوير المحلي
npm run dev

# 3. فحص الأنواع TypeScript
npm run typecheck

# 4. تشغيل اختبارات الوحدة والتكامل (Vitest)
npm test

# 5. بناء النسخة الإنتاجية
npm run build

# 6. تشغيل اختبارات المتصفح الحقيقي (Playwright) بعد البناء
npm run test:e2e
```

---

## البنية البرمجية

```text
src/
├── components/
│   ├── brand/          # الشعار المداري SVG
│   ├── common/         # CommandPalette, QuickDictionaryModal, LearningAssistantDrawer, ToastContainer
│   ├── editor/         # CodeMirror 6 wrapper مع دعم LTR وخط التنفيذ النشط
│   ├── layout/         # AppShell و AmbientBackdrop المتحرك
│   ├── lessons/        # LineExplainerPanel للشرح سطراً بسطر
│   ├── onboarding/     # تجربة الترحيب وتحديد المستوى
│   └── simulator/      # CodeSimulator و DataFlowVisualizer
├── data/               # 43 درساً + 89 مصطلحاً + 18 محطة للمهام + Debug + Thinking
├── engine/             # stepInterpreter (AST), sandboxRunner, evaluator, codeExplainer, errorTranslator
├── router/             # Vue Router مع Lazy Loading للصفحات
├── services/           # storageService (madar_code_platform_v1) + audioEngine (Web Audio)
├── stores/             # Pinia stores (platformStore, assistantStore, toastStore)
├── styles/             # tokens.css, motion.css, base.css (Dark/Light + Accents + Reduced Motion)
├── utils/              # dictionarySearch (عربي/إنجليزي/رموز/تصحيح إملائي)
└── views/              # 10 صفحات متكاملة (Dashboard, Roadmap, Lesson, Simulator, Labs, Dictionary, Projects, Thinking, Debug, Settings)
```

---

## النشر على GitHub Pages (مستودع جديد مستقل)

المشروع مهيأ بمسار نسبي (`base: './'`) وملف GitHub Actions جاهز في [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml):

1. أنشئ مستودعاً جديداً مستقلاً على GitHub (مثلاً `madar-code`) — **تأكد من عدم استخدام مستودع `my-project` القديم**.
2. اربط المجلد الحالي بالمستودع الجديد وادفع الكود:
   ```bash
   git remote add origin https://github.com/YOUR_USERNAME/madar-code.git
   git branch -M main
   git push -u origin main
   ```
3. من إعدادات المستودع على GitHub انتقل إلى **Settings → Pages** واختر **Source: GitHub Actions** ليُنشر الموقع تلقائياً.

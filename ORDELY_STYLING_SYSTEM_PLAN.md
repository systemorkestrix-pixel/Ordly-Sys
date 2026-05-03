# ORDELY STYLING SYSTEM PLAN (UPDATED)

تاريخ التحديث: 2026-05-01

هذا الملف هو المرجع الحاكم لضبط وصيانة نظام الأنماط والعناصر البصرية في Ordely. أي تعديل لاحق في CSS أو الأيقونات أو SVG يجب أن يلتزم بهذه الخطة قبل التنفيذ.

## سبب تحيين الخطة

التحيين ليس تحسينًا. هو إغلاق فجوة بنيوية ظهرت بعد إدخال الأيقونات وSVG.

```text
CSS Ownership = مكتمل
لكن Visual Ownership = غير موجود
```

بدون هذا التحيين سيحدث تدريجيًا:

- كل صفحة تبني SVG بطريقتها.
- كل مطور يضيف أيقونات من أي مصدر.
- الهوية البصرية تتفكك مع أول توسع.
- Codex يفقد توازنه داخل المشروع لأنه لا يملك قاعدة حاكمة للعناصر البصرية.

الهدف من التحيين:

```text
إضافة طبقة Visual System Ownership
بنفس قوة CSS Ownership
```

---

## 0) تعريف الحالة

```text
Styling Ownership: Phase 1 مكتمل
Phase 2 مكتمل
Phase 3 مكتمل
Phase 4 مكتمل
Phase 5 Hardening مكتمل
CSS Enforcement مفعل
Import Boundaries مغلقة
layout.css محذوف
responsive مثبت كآخر import
Visual System مضاف كـ Phase 6
Visual Enforcement مفعل
Phase 6.1 مكتمل
```

---

## 1) الهدف

```text
كل عنصر بصري:
CSS / Icon / SVG
→ مالك واحد → مصدر واحد → نظام واحد
```

النتيجة المطلوبة:

- تعديل معزول.
- عدم وجود آثار جانبية.
- قابلية صيانة طويلة المدى.
- هوية بصرية لا تتفكك مع التوسع.

---

## 2) القواعد الحاكمة

هذه القواعد غير قابلة للكسر:

- `base.css` = `tokens + reset + utilities` فقط.
- كل صفحة تملك CSS الخاص بها.
- لا imports لصفحات داخل `base.css`.
- لا global selectors.
- ممنوع: `.btn`, `.card`, `.table`, `table`, `td`, `th`.
- كل selector يجب أن يكون scoped.
- responsive في ملف منفصل وآخر import.
- ممنوع ربط CSS بالنصوص مثل `data-label` عربي.
- `!important` ممنوع إلا في utilities.
- أي ملف بدون ملكية واضحة يتم تفكيكه.
- لا عناصر بصرية بدون نظام.
- لا SVG بدون مالك.
- لا icons بدون مصدر مركزي.

---

## 3) CSS Entry Gate

أي كود CSS جديد يجب أن يمر بهذه الشروط:

```text
1. تحديد domain: landing / auth / store / admin
2. تحديد المالك
3. استخدام naming system: [domain]-[element]-[state]
4. الإضافة داخل ملف المالك فقط
5. responsive داخل *-responsive.css فقط
6. لا !important خارج utilities
7. لا inline style داخل HTML
8. لا raw values جديدة للمسافات والزوايا عند توفر tokens
```

أمثلة صحيحة:

```css
.store-product-card {}
.admin-table-row {}
.auth-form-input {}
```

أمثلة مرفوضة:

```css
.btn {}
.card {}
.table {}
table {}
td {}
th {}
```

---

## 4) الهيكل النهائي المحدث

```text
src/shared/ui/

  styles/
    core/
      tokens.css
      reset.css
      utilities.css

    base.css

    landing.css
    auth.css
    store.css

    admin.css
    admin-shell.css
    admin-header.css
    admin-tabs.css
    admin-buttons.css
    admin-forms.css
    admin-overview.css
    admin-actions.css
    admin-settings.css
    admin-categories.css
    admin-tables.css
    admin-feedback.css
    admin-components.css
    admin-responsive.css

  visual/
    icons.js
    svg-store-flow.js
    visual.css
```

ملاحظة حاكمة:

```text
visual/ لا يعني فتح باب shared عشوائي.
هو مصدر مركزي للعناصر البصرية المتكررة فقط.
```

---

## 5) حالة التقدم

مكتمل:

- فصل `base.css`.
- إنشاء `core`.
- ربط `landing/auth` مباشرة.
- نقل sticky behavior إلى `store`.
- إنشاء `admin-buttons.css`.
- جعل responsive آخر import.
- تفكيك `layout.css`.
- حذف `layout.css` نهائيًا.
- إزالة استيراد `layout.css` من `admin.css`.
- إنشاء نظام جداول واضح داخل الإدارة.
- إزالة `data-label` من جداول الإدارة.
- استبدال قواعد `table / td / th` العامة بقواعد scoped.
- تنظيم `store.css` داخليًا داخل ملف واحد.
- تحويل كلاسات المتجر إلى نظام `store-*`.
- عزل modal المتجر داخل `store-modal`.
- إزالة `!important` خارج `core/utilities.css`.
- تثبيت spacing tokens داخل `core/tokens.css`.
- إضافة `scripts/check-css-ownership.mjs`.
- ربط `check:css` داخل `lint`.
- تشغيل `check:css` تلقائيًا قبل `build`.
- تحويل `components.css` إلى `admin-components.css`.
- تثبيت NO CROSS DOMAIN بين `admin` و`store`.
- إضافة CSS IMPORT BOUNDARY CHECK.
- إضافة RULE: NO INLINE STYLE.
- إضافة RULE: CLASS NAME CONTROL في JS.
- إضافة RULE: NO RAW VALUES للمسافات والزوايا.

جديد:

```text
Phase 6: Visual System Ownership مضافة
Phase 6.1: مكتملة
```

---

## 6) Phase 6: Visual System Ownership

الحالة:

```text
مضافة
```

الهدف:

```text
توحيد كامل لـ:
- الأيقونات
- SVG
- العناصر البصرية

ضمن نظام مركزي واحد
```

### 6.1 المبدأ الحاكم

```text
أي عنصر بصري
→ لا يُكتب مباشرة داخل الصفحة
→ يُولد من النظام
```

### 6.2 المكونات

`icons.js`

```text
مصدر الأيقونات الوحيد.
أي icon جديد يضاف هنا فقط.
```

`svg modules`

```text
كل SVG له ملف مستقل واسم وظيفي واضح.
مثال: svg-store-flow.js
```

`visual.css`

```text
التنسيق البصري الموحد للأيقونات وSVG فقط.
لا يحتوي layout.
لا يحتوي page-specific styling.
```

### 6.3 القواعد غير القابلة للكسر

RULE: NO INLINE SVG

```text
ممنوع وجود <svg> داخل HTML.
```

RULE: SINGLE SOURCE

```text
كل الأيقونات من icons.js فقط.
```

RULE: VISUAL CSS OWNERSHIP

```text
أي style للأيقونات أو SVG داخل visual.css فقط.
```

RULE: NO MIXED STYLES

```text
ممنوع خلط مكتبات icons.
ممنوع اختلاف stroke / size / style بدون قرار نظامي.
```

RULE: PURPOSE ONLY

```text
كل icon أو SVG يجب أن يخدم وظيفة واضحة.
لا زخرفة عشوائية.
```

### 6.4 التكامل مع النظام الحالي

`visual.css` يخضع لنفس قواعد النظام:

- لا global selectors.
- لا `!important`.
- لا cross-domain leakage.
- لا inline style.
- لا raw values جديدة عند توفر tokens.

### 6.5 نقاط الاستخدام

```text
Landing:
- الحالة الحالية: لا توجد icons أو SVG داخل Landing
- هذا صحيح ولا يعتبر نقصًا
- أي hero visual / demo indicator / store flow visual لاحقًا يجب أن يمر من visual/

Auth:
- minimal only

Admin:
- actions only
```

حكم Landing الحالي:

```text
Landing ملتزمة بـ CSS Ownership عبر landing.css
Landing ملتزمة بـ Visual Ownership لأنها لا تستخدم SVG أو icons حاليًا
عدم استخدام visual elements أفضل من إضافتها بلا وظيفة
```

### 6.6 الممنوع

- SVG من الإنترنت داخل HTML.
- inline icons.
- اختلاف stroke أو size خارج النظام.
- أيقونة بلا وظيفة.
- style للأيقونات داخل ملفات الصفحات.

### 6.7 التنفيذ المرحلي

Phase 6.1:

```text
- إنشاء visual system
- إنشاء icons.js
- إنشاء visual.css
- إزالة inline SVG من HTML الثابت
- نقل أيقونات auth/admin/store إلى icons.js
- ربط auth/admin/store بالنظام
- توسيع check-css-ownership ليغطي Visual Ownership
```

Phase 6.2:

```text
- ربط auth عند الحاجة فقط
- ربط admin actions عند الحاجة فقط
- توسيع icons.js بدون فتح مصادر خارجية
```

### 6.8 التحقق الموسع

يضاف إلى:

```bash
npm run check:css
```

فحوصات جديدة:

```text
- وجود <svg> داخل HTML → FAIL
- icon خارج icons.js → FAIL
- visual styles خارج visual.css → FAIL
- import عشوائي لملفات visual → FAIL
```

### 6.8.1 VISUAL ENFORCEMENT RULES

```text
Enforcement:

- أي <svg> داخل HTML → FAIL
- أي SVG داخل JS خارج visual modules → FAIL
- أي icon خارج icons.js → FAIL
- أي CSS يستهدف svg خارج visual.css → FAIL
```

### 6.9 معيار القبول

```text
- لا SVG داخل HTML
- لا icon خارج النظام
- visual موحد عبر الصفحات
- أي عنصر بصري له مالك واضح
```

### 6.10 VISUAL USAGE GUIDELINES

هذه إرشادات استخدام وليست Enforcement. الهدف منها منع الإفراط البصري بعد إغلاق النظام.

```text
- لا أكثر من 1 SVG رئيسي في الصفحة، غالبًا داخل Hero.
- لا أكثر من 1 إلى 2 SVG ثانوي عند الحاجة فقط.
- الأيقونات تستخدم فقط في:
  problem / actions / hints
- لا تستخدم icon داخل:
  CTA / headlines
- SVG لا يجب أن يطغى على النص.
- أي عنصر بصري يجب أن يخدم الفهم أو الفعل، لا الزخرفة فقط.
```

---

## 7) CSS Regression Prevention

التنفيذ:

```bash
npm run check:css
```

هذا الفحص يعمل داخل:

```bash
npm run lint
npm run build
```

ممنوع إدخال:

- global selectors.
- `!important` خارج `core/utilities.css`.
- class جديد بدون prefix واضح.
- CSS داخل JS.
- CSS داخل HTML.
- inline style داخل HTML مثل `style="..."`.
- inline SVG داخل HTML.
- icons خارج `visual/icons.js`.
- visual styles خارج `visual/visual.css`.
- import عشوائي خارج entry الخاص بالصفحة.
- responsive خارج مكانه المعتمد.
- `components.css` كملف غامض.
- أي اعتماد على `layout.css`.
- أي اعتماد CSS على `data-label`.

قواعد قابلة للكشف:

- `!important` يفشل إلا داخل `core/utilities.css`.
- `table / td / th` العامة تفشل.
- `.btn / .card / .table` العامة تفشل.
- `store.css` يفشل إذا استخدم `admin-*`.
- ملفات `admin*.css` تفشل إذا استخدمت `store-*` خارج prefix مملوك مثل `admin-store-*`.
- أي HTML/JS/CSS يفشل إذا استورد CSS من domain آخر.
- أي HTML يفشل إذا احتوى `style="..."`.
- أي HTML يفشل إذا احتوى `<svg>`.
- أي JS يفشل إذا حقن class عام مثل `btn`, `card`, `modal`, `table`.

---

## 8) قواعد الاستقرار طويل المدى

النظام الآن مكون من:

```text
CSS Ownership
+ Visual Ownership
```

يمنع مستقبلًا:

- إضافة CSS خارج النظام.
- إنشاء ملفات عامة.
- إعادة إدخال global selectors.
- إضافة أيقونات من مصدر غير مركزي.
- كتابة SVG داخل HTML.
- تحويل visual system إلى مستودع زخارف.

يسمح فقط بـ:

- تعديل داخل domain.
- إضافة element داخل domain.
- إضافة icon داخل `icons.js`.
- إضافة SVG module واضح الوظيفة داخل `visual/`.

---

## 9) معيار القبول

أي تعديل يجب أن يجيب:

- من يملك هذا العنصر؟
- أين مكانه؟
- هل هو CSS أم Icon أم SVG؟
- هل له مصدر واحد؟
- هل يمكن أن يتأثر من ملف آخر؟
- هل يكسر صفحة أخرى؟
- هل هو scoped؟
- هل يخضع للفحص؟

---

## 10) حالة التحقق

التحقق الإلزامي:

```bash
npm run lint
npm run build
```

---

## 11) المؤشر النهائي للنجاح

```text
layout.css = محذوف
!important = utilities فقط
CSS = مغلق
Visual = مغلق
كل عنصر له مالك واحد واضح
أي تعديل لا يكسر غيره
System = قابل للتوسع بدون فقدان الهوية
```

---

## القرار النهائي

```text
التحيين ضروري
لا يكسر أي جزء من النظام
يمنع انهيار الهوية لاحقًا
يحافظ على توازن Codex داخل المشروع
```

الجملة الحاسمة:

```text
بدون Visual System
ستفقد السيطرة مع أول توسع

مع Visual System
كل شيء يبقى تحت التحكم مهما كبر النظام
```

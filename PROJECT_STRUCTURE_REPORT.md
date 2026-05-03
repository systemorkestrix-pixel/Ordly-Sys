# تقرير هيكل مشروع Ordely

تاريخ التحديث: 2026-04-30

هذا التقرير يعكس الهيكل الحالي بعد إغلاق الهوية، تقسيم CSS، وتفكيك مدخل الإدارة.

## الهيكل الحالي

```text
src/
  apps/
    admin/
      admin.js
      admin.dependencies.js
      admin.routes.js
      admin.runtime.js
    auth/
      auth.js
    landing/
      landing.js
    onboarding/
      onboarding.js
    demo/
      demo-store.js
    store/
      store.js
  core/
    api.js
    channel-engine.js
    guards.js
    site-settings.js
    tenant-context.js
  features/
    categories/category.service.js
    orders/order.service.js
    products/product.service.js
    products/product.ui.js
    settings/settings.service.js
  shared/
    brand/
    constants/routes.js
    ui/styles/
```

## نقاط الدخول

| الملف | الحجم | الأسطر | الدور |
|---|---:|---:|---|
| `index.html` | 10112 bytes | 240 | صفحة الهبوط الثابتة، تعتمد على `base.css` فقط |
| `auth/index.html` | 5611 bytes | 132 | صفحة تسجيل الدخول وإنشاء الحساب |
| `admin/index.html` | 38651 bytes | 706 | لوحة التحكم |
| `store/index.html` | 3501 bytes | 81 | واجهة المتجر العامة |

## تطبيقات src/apps

| الملف | الحجم | الأسطر | الدور |
|---|---:|---:|---|
| `src/apps/admin/admin.js` | 249 bytes | 7 | مدخل الإدارة والمنسق فقط |
| `src/apps/admin/admin.dependencies.js` | 1356 bytes | 55 | تجميع اعتمادات الإدارة |
| `src/apps/admin/admin.routes.js` | 348 bytes | 11 | تحويل `/admin?auth=...` إلى صفحة Auth |
| `src/apps/admin/admin.runtime.js` | 68499 bytes | 113 | الجسم التشغيلي الحالي للوحة بعد عزله عن المدخل |
| `src/apps/auth/auth.js` | 12984 bytes | 395 | منطق الدخول وإنشاء الحساب والتحويل حسب حالة المستأجر |
| `src/apps/landing/landing.js` | - | - | تفعيل نسخة الصفحة الرئيسية وربط العناصر المرئية |
| `src/apps/onboarding/onboarding.js` | - | - | إعداد أولي للمستأجر قبل فتح الإدارة |
| `src/apps/demo/demo-store.js` | 2059 bytes | 64 | بيانات العرض التجريبي الثابت لمسار `/s/demo` |
| `src/apps/store/store.js` | 21219 bytes | 616 | عرض المتجر، المنتجات، الطلب، الرسالة، وقنوات التواصل |

## طبقة core

| الملف | الحجم | الأسطر | الدور |
|---|---:|---:|---|
| `src/core/api.js` | 6796 bytes | 301 | نقطة الاتصال الوحيدة مع Supabase |
| `src/core/tenant-context.js` | 6468 bytes | 263 | تحميل سياق المستأجر والمتجر الحقيقي |
| `src/core/channel-engine.js` | 1722 bytes | 63 | بناء روابط التواصل ورسائل الطلب |
| `src/core/site-settings.js` | 5164 bytes | 207 | تطبيع إعدادات المتجر |
| `src/core/guards.js` | 378 bytes | 15 | حراس تشغيل بسيطة |

## الأنماط

| الملف | الدور |
|---|---|
| `src/shared/ui/styles/base.css` | المتغيرات والأساس والأزرار العامة |
| `src/shared/ui/styles/landing.css` | صفحة الهبوط |
| `src/shared/ui/styles/auth.css` | صفحة الدخول والتسجيل |
| `src/shared/ui/styles/store.css` | واجهة المتجر |
| `src/shared/ui/styles/admin.css` | ملف تجميع أنماط الإدارة |
| `src/shared/ui/styles/admin-responsive.css` | تجاوب لوحة التحكم |
| `src/shared/ui/styles/admin-settings.css` | إعدادات المتجر |
| `src/shared/ui/styles/admin-categories.css` | بطاقات التصنيفات |
| `src/shared/ui/styles/admin-system.css` | النظام البصري العام للإدارة |
| `src/shared/ui/styles/admin-forms.css` | النماذج والأزرار |
| `src/shared/ui/styles/admin-tables.css` | الجداول وأزرار الإجراءات |

## قرارات الإزالة

تم حذف ملفات utilities القديمة غير المستخدمة، مع الإبقاء على `src/apps/landing/landing.js` لأنه جزء فعلي من تشغيل الصفحة الرئيسية.

## قواعد الإغلاق الحالية

- `core` لا يحتوي بيانات demo.
- صفحة الهبوط ثابتة ولا تحمل JavaScript بلا وظيفة.
- أي helper غير مستخدم في مكانين أو أكثر يُحذف.
- `dist` مخرجات بناء فقط وليس مصدر حقيقة.
- مصدر الحقيقة هو `src`.


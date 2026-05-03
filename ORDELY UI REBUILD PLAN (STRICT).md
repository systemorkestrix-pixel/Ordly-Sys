الخطة التالية ليست تحسينات.
هي **إعادة ضبط كاملة لمسار الفهم والتحويل** مع الحفاظ على النظام الحالي.

---

# ORDELY UI REBUILD PLAN (STRICT)

```text id="phase-root"
Scope:
Landing + Auth فقط
Admin لاحقًا
Store مؤجل

هدف المرحلة:
تحويل الواجهات من "عرض" → "تحويل"
```

---

# PHASE 0 — FREEZE

```text id="phase-0"
✔ إيقاف أي تعديل بصري خارج الخطة
✔ عدم إضافة Features
✔ العمل فقط على الهيكل
```

---

# PHASE 1 — LANDING RESTRUCTURE

---

## الهدف

```text id="phase-1-goal"
فرض مسار تحويل واضح خلال أول 5 ثواني
```

---

## الهيكل الإجباري الجديد

```text id="phase-1-structure"
1. HERO (Problem + Outcome + CTA)
2. DEMO (Proof مباشر)
3. PROBLEM (تعميق الألم)
4. SOLUTION (تبسيط الحل)
5. HOW (3 خطوات فقط)
6. CTA (تصعيد نهائي)
```

---

## التنفيذ

---

### STEP 1.1 — HERO RESET

```text id="phase-1-1"
✔ حذف أي نص عام
✔ فرض:

- مشكلة واضحة
- نتيجة مباشرة
- CTA واحد رئيسي
```

---

### STEP 1.2 — MOVE DEMO UP

```text id="phase-1-2"
✔ نقل demo section مباشرة بعد hero
✔ جعله clickable + واضح
```

---

### STEP 1.3 — REMOVE NOISE

```text id="phase-1-3"
✖ حذف:
- trust grid (إن لم يكن حقيقي)
- preview المضلل
```

---

### STEP 1.4 — PROBLEM TIGHTEN

```text id="phase-1-4"
✔ 3 مشاكل فقط
✔ كل واحدة = واضحة + واقعية
```

---

### STEP 1.5 — SOLUTION SIMPLIFY

```text id="phase-1-5"
✔ إزالة أي وصف عام
✔ تحويله إلى:

Input → Result
```

---

### STEP 1.6 — CTA FINAL

```text id="phase-1-6"
✔ CTA واحد واضح
✔ بدون تكرار مشتت
```

---

## إغلاق المرحلة

```text id="phase-1-done"
✔ المستخدم يفهم المنتج خلال 3 ثواني
✔ يوجد مسار واضح: Hero → Demo → Signup
```

## إغلاق النظام داخل Landing

```text id="phase-1-system-done"
✔ Landing تستخدم landing.css فقط
✔ لا توجد inline SVG داخل Landing
✔ لا توجد icons داخل Landing حاليًا
✔ عدم وجود visual elements هنا قرار صحيح وليس نقصًا
✔ أي icon أو SVG لاحقًا يجب أن يمر عبر src/shared/ui/visual
```

---

# PHASE 2 — AUTH FLOW REBUILD

---

## الهدف

```text id="phase-2-goal"
تحويل auth من "واجهة" إلى "مسار"
```

---

## الهيكل الجديد (إجباري)

```text id="phase-2-structure"
Step 1: Account
Step 2: Confirm
Step 3: Store Setup
```

---

## التنفيذ

---

### STEP 2.1 — REMOVE TABS

```text id="phase-2-1"
✖ حذف login/signup tabs
✔ استبدالها بـ flow logic
```

---

### STEP 2.2 — STEP SYSTEM

```text id="phase-2-2"
✔ إدخال state واضح:

currentStep = 1 | 2 | 3
```

---

### STEP 2.3 — STEP 1 (ACCOUNT)

```text id="phase-2-3"
✔ email
✔ password
✔ CTA تكيفي حسب الحالة
```

---

### STEP 2.4 — STEP 2 (CONFIRM)

```text id="phase-2-4"
✔ تأكيد الحساب
✔ feedback واضح
```

---

### STEP 2.5 — STEP 3 (STORE SETUP)

```text id="phase-2-5"
✔ slug
✔ phone / whatsapp
✔ minimal fields فقط
```

---

### STEP 2.6 — REMOVE SIDE NOISE

```text id="phase-2-6"
✖ تقليل auth-side بنسبة 70%
✔ إبقاء رسالة واحدة فقط
```

---

## إغلاق المرحلة

```text id="phase-2-done"
✔ المستخدم لا يرى أكثر من خطوة واحدة
✔ لا يوجد تشتت بصري
✔ كل خطوة لها هدف واحد
```

## حالة التنفيذ

```text id="phase-2-status"
✔ مكتملة
✔ تم حذف tabs منطقيًا
✔ تم اعتماد currentStep = 1 | 2 | 3
✔ تم اعتماد User State Machine
✔ Step 1 = Account
✔ Step 2 = Account Verification فقط
✔ Step 3 = Store Setup فقط عند عدم وجود tenant
✔ لا توجد ملفات جديدة
✔ لا تعديل على routing
✔ النظام البصري وCSS Ownership لم يتغيرا
```

## State Machine المعتمد

```text id="phase-2-state-machine"
exists = false:
Step 1 → signup → Step 2 → Step 3 → Admin

exists = true / verified = false:
Step 1 → login → Step 2 → Step 3 → Admin

exists = true / verified = true / hasTenant = false:
Step 1 → login → Step 3 مباشرة

exists = true / verified = true / hasTenant = true:
Step 1 → login → Admin مباشرة
```

## قاعدة الإدراك

```text id="phase-2-perception-rule"
المستخدم لا يجب أن يرى النظام يفكر
يجب أن يرى فقط النتيجة
```

## Refresh Rule

```text id="phase-2-refresh-rule"
عند refresh داخل auth:
لا يتم عرض Step 1 افتراضيًا
يتم تقييم User State أولًا
ثم تعرض الحالة الصحيحة فقط:
- Step 2 لغير المؤكد
- Step 3 للمؤكد بدون tenant
- Admin للمؤكد مع tenant
```

---

# PHASE 3 — VISUAL HIERARCHY ALIGNMENT

---

## الهدف

```text id="phase-3-goal"
جعل كل واجهة “تُقرأ” بصريًا بدون تفكير
```

---

## التنفيذ

---

### STEP 3.1 — BUTTON SYSTEM

```text id="phase-3-1"
✔ زر رئيسي واحد فقط في كل شاشة
✔ باقي الأزرار ثانوية
```

---

### STEP 3.2 — DEPTH REDUCTION

```text id="phase-3-2"
✔ تقليل shadow
✔ إزالة inset الزائد
```

---

### STEP 3.3 — TEXT WEIGHT

```text id="phase-3-3"
✔ عنوان → قوي
✔ وصف → خفيف
✔ لا مساواة بينهم
```

---

### STEP 3.4 — SPACING CONSISTENCY

```text id="phase-3-4"
✔ فقط tokens
✔ لا قيم عشوائية
```

---

## إغلاق المرحلة

```text id="phase-3-done"
✔ كل شاشة واضحة خلال 2–3 ثواني
✔ لا يوجد ازدحام
```

---

# PHASE 4 — FINAL FLOW VALIDATION

---

## الاختبار الإجباري

---

### TEST 1

```text id="phase-4-1"
مستخدم جديد:
هل يفهم المنتج خلال 5 ثواني؟
```

---

### TEST 2

```text id="phase-4-2"
هل يصل إلى signup بدون تفكير؟
```

---

### TEST 3

```text id="phase-4-3"
هل يكمل onboarding بدون توقف؟
```

---

## إغلاق المرحلة

```text id="phase-4-done"
✔ Conversion path واضح
✔ لا يوجد drop بسبب UI
```

---

# نظام التتبع (إجباري)

---

## ملف: UI_REBUILD_PROGRESS.md

---

### النموذج

```md id="tracking-template"
## Phase 1 — Landing
- [ ] Hero
- [ ] Demo
- [ ] Problem
- [ ] Solution
- [ ] CTA

## Phase 2 — Auth
- [ ] Remove Tabs
- [ ] Step System
- [ ] Account Step
- [ ] Confirm Step
- [ ] Setup Step

## Phase 3 — Visual
- [ ] Buttons
- [ ] Depth
- [ ] Typography
- [ ] Spacing

## Phase 4 — Validation
- [ ] Test 1
- [ ] Test 2
- [ ] Test 3
```

---

# القواعد الصارمة

---

```text id="rules"
✖ لا إضافة Features
✖ لا إعادة كتابة CSS بالكامل
✖ لا تحسينات عشوائية

✔ فقط تنفيذ الخطة
✔ كل خطوة تغلق قبل الانتقال
```

---

# الترتيب الصحيح للتنفيذ

```text id="order"
1. Landing
2. Auth
3. Visual alignment
4. Validation
5. ثم Admin
```

---

# الجملة الحاسمة

> أنت لا تحسن الواجهة
> أنت تبني مسارًا يجبر المستخدم على الفهم ثم الفعل

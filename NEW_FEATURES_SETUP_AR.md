# إعداد الميزات الجديدة - AnonSnap

## الميزات المضافة

### 1. حماية من السبام ✅
- صورة واحدة فقط في اليوم لكل مستخدم (لكل IP)
- تتبع المحاولات في قاعدة البيانات
- رسالة واضحة عند الوصول للحد الأقصى

### 2. تغيير اليوزر نيم ✅
- صفحة إعدادات جديدة في `/dashboard/settings`
- إمكانية تغيير اليوزر نيم مرة كل 30 يوم
- التحقق من توفر الاسم

### 3. تسجيل الدخول بـ Google فقط ✅
- تم إزالة تسجيل الدخول بالإيميل
- زر "Sign in with Google" فقط
- تم حذف صفحة التسجيل

---

## خطوات الإعداد المطلوبة

### 1. تشغيل Database Migrations

يجب تشغيل ملفات SQL الجديدة في Supabase:

#### أ. Spam Protection Migration
```sql
-- افتح Supabase → SQL Editor → New Query
-- انسخ محتوى الملف: supabase/migrations/002_spam_protection.sql
-- اضغط RUN
```

#### ب. Username Change Migration
```sql
-- افتح Supabase → SQL Editor → New Query
-- انسخ محتوى الملف: supabase/migrations/003_username_change.sql
-- اضغط RUN
```

### 2. إعداد Google OAuth

#### الخطوة 1: إنشاء Google Cloud Project
1. اذهب إلى [Google Cloud Console](https://console.cloud.google.com/)
2. أنشئ مشروع جديد أو اختر مشروع موجود
3. فعّل Google+ API

#### الخطوة 2: إنشاء OAuth Credentials
1. اذهب إلى **APIs & Services** → **Credentials**
2. اضغط **Create Credentials** → **OAuth client ID**
3. اختر **Web application**
4. أضف Authorized redirect URIs:
   ```
   https://[YOUR-PROJECT-REF].supabase.co/auth/v1/callback
   ```
5. احفظ **Client ID** و **Client Secret**

#### الخطوة 3: تفعيل Google في Supabase
1. اذهب إلى Supabase Dashboard
2. **Authentication** → **Providers**
3. ابحث عن **Google**
4. فعّله وأدخل:
   - Client ID (من Google)
   - Client Secret (من Google)
5. احفظ التغييرات

### 3. تعطيل Email Authentication (اختياري)
1. في Supabase Dashboard
2. **Authentication** → **Providers**
3. ابحث عن **Email**
4. عطّله إذا أردت Google فقط

---

## الملفات الجديدة المضافة

### Database Migrations
- `supabase/migrations/002_spam_protection.sql` - حماية من السبام
- `supabase/migrations/003_username_change.sql` - تغيير اليوزر نيم

### API Routes
- `app/api/check-rate-limit/route.ts` - فحص الحد الأقصى للرفع
- `app/api/record-upload/route.ts` - تسجيل محاولة الرفع
- `app/api/update-username/route.ts` - تحديث اليوزر نيم

### Pages
- `app/dashboard/settings/page.tsx` - صفحة الإعدادات
- `app/auth/login/page.tsx` - تم تحديثها (Google فقط)
- ~~`app/auth/signup/page.tsx`~~ - تم حذفها

### Components
- `components/GoogleSignInButton.tsx` - زر تسجيل الدخول بـ Google
- `components/UsernameForm.tsx` - نموذج تغيير اليوزر نيم
- `components/ImageUpload.tsx` - تم تحديثه (إضافة فحص السبام)

---

## كيفية الاستخدام

### حماية السبام
- المستخدم يمكنه إرسال صورة واحدة فقط في اليوم لكل شخص
- إذا حاول الإرسال مرة أخرى، سيظهر له رسالة:
  ```
  You have already sent an image to this user today. Try again tomorrow!
  ```

### تغيير اليوزر نيم
1. اذهب إلى Dashboard
2. اضغط على زر **Settings**
3. أدخل اليوزر نيم الجديد
4. اضغط **Update Username**
5. لا يمكن التغيير مرة أخرى إلا بعد 30 يوم

### تسجيل الدخول
1. اذهب إلى `/auth/login`
2. اضغط **Sign in with Google**
3. اختر حساب Google
4. سيتم توجيهك للداشبورد

---

## ملاحظات مهمة

⚠️ **المستخدمون الحاليون**: المستخدمون الذين سجلوا بالإيميل (مثل @test) لن يتمكنوا من تسجيل الدخول بعد الآن. يجب عليهم التسجيل من جديد بـ Google.

✅ **الأمان**: جميع الميزات الجديدة تستخدم Row Level Security في Supabase.

🔄 **التحديثات**: بعد تشغيل الـ migrations، أعد تشغيل السيرفر:
```bash
npm run dev
```

---

## الاختبار

### اختبار حماية السبام
1. افتح صفحة بروفايل عام (مثل `/test`)
2. ارفع صورة
3. حاول رفع صورة أخرى
4. يجب أن تظهر رسالة خطأ

### اختبار تغيير اليوزر نيم
1. اذهب إلى `/dashboard/settings`
2. غيّر اليوزر نيم
3. تحقق من تحديث الرابط في الداشبورد
4. حاول التغيير مرة أخرى (يجب أن يظهر cooldown)

### اختبار Google OAuth
1. اذهب إلى `/auth/login`
2. اضغط **Sign in with Google**
3. سجّل دخول بحساب Google
4. تحقق من إنشاء البروفايل تلقائياً
5. سجّل خروج وادخل مرة أخرى

---

**تم بنجاح! 🎉**

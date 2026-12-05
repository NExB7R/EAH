# EAH — سياسة دعم فلسطين والمقاطعة والتوريد المسؤول

**آخر مراجعة:** 2026-12-05  
**الحالة العامة:** التزام المالك مسجل كسياسة حاكمة؛ الامتثال الكامل غير متحقق بعد.  
**قاعدة العمل:** لا نضيف مزودًا ولا نجدد عقدًا قبل مراجعة مصدره القانوني، ومالكيه، ومعالجي البيانات، وأحدث توجيهات BDS، والبدائل العملية.

> EAH تعلن تضامنها مع الشعب الفلسطيني وحقوقه الإنسانية، وتلتزم بالمقاطعة المدنية المسؤولة المبنية على أدلة. تستهدف السياسة الشركات والعقود والتقنيات، ولا تستهدف أشخاصًا بسبب الدين أو الأصل أو الجنسية، ولا تدعو إلى الكراهية أو العنف أو استهداف المدنيين.

## 1. طريقة التصنيف

لا نخلط بين الأنواع التالية:

- **هدف مقاطعة استهلاكية ذو أولوية أو هدف عضوي:** لا ننشئ إنفاقًا جديدًا عليه.
- **هدف ضغط لدى BDS:** نراجع بدائل عملية ونفضّل الانتقال متى أمكن؛ لا نصفه تلقائيًا بأنه من أهداف المقاطعة الاستهلاكية ذات الأولوية.
- **شركة أو خدمة مسجلة في إسرائيل:** تخضع لقاعدة EAH الخاصة بعدم بدء علاقة مدفوعة جديدة، مع مراجعة الكيان القانوني والفاتورة الفعلية.
- **مراجعة غير مكتملة:** لا توجد أدلة كافية للحكم؛ لا تعني اعتمادًا أو تبرئة.
- **لا يوجد تكامل مباشر في الكود:** لا يعني انعدام أي اتصال غير مباشر عبر المتصفح أو مزود آخر.

نعتمد على صفحات BDS الرسمية والسجلات القانونية ووثائق المزودين. غياب الشركة عن صفحة BDS لا يثبت خلوها من الارتباطات. نعيد الفحص كل ستة أشهر وقبل أي تجديد أو إنفاق جديد.

## 2. سجل الموردين والقرارات

| المزود | سبب وجوده في EAH | التصنيف والأدلة | الوضع المؤقت | وجهة الانتقال / الإجراء |
|---|---|---|---|---|
| **Cloudinary** | رفع صور الأنشطة والحسابات والتعليقات ومرفقات الطلبات والصوت؛ التحويلات والحذف وعناوين الصور القديمة | سجل LEI يعرّف Cloudinary Ltd ككيان قانوني مسجل في إسرائيل. هذا هو سبب الاستبدال وفق سياسة EAH؛ لا نزعم هنا إثبات عقد عسكري محدد. | **استبدال مطلوب — P0.** يستمر مؤقتًا لمنع كسر الرفع والروابط المنشورة. الجرد البرمجي 2026-12-05 حدد مسارات الصورة الشخصية والتعليقات ورفع صور الأدمن والبايع ومرفقات الطلبات في `web/app/api/**`، ومساعد الرفع/الحذف في `web/lib/cloudinary.ts`. | الهدف تخزين S3-compatible ذاتي الاستضافة ومعالجة صور مستقلة. **Garage** مرشح أخف للصغير/المتوسط (AGPLv3)، و**SeaweedFS** بديل Apache-2.0 مع واجهة S3 أوسع؛ كلاهما مرشح بحث فقط وليس اختيارًا معتمدًا. لا نعتمد أي مضيف أو مركز بيانات قبل تدقيق الملكية والموقع والأمن والنسخ الاحتياطي. |
| **GitHub / Microsoft** | المستودع الحالي، سجل Git، Issues، GitHub Actions، وفحوص الجودة | Microsoft أكملت الاستحواذ على GitHub. صفحة BDS الرسمية تصنف Microsoft ضمن أهداف الضغط وتدعو إلى التخارج منها ومن شركاتها التابعة؛ GitHub تابع لها، لكن لا نصف GitHub بأنه هدف مستقل في قائمة BDS ما لم يوجد نص صريح بذلك. وبيانات GitHub API تُظهر أن المستودع عام لكن license=null ولا يوجد LICENSE معروف؛ لا نملك حاليًا إذنًا محددًا لإعادة استخدام الكود. | **استخدام انتقالي — P1.** نحتاج المستودع وCI لتطوير EAH بأمان الآن؛ لا نضيف اشتراكًا أو شراءً جديدًا أثناء الانتقال. | Codeberg ليس وجهة جاهزة الآن: يتوقع للمشروعات العامة رخصة حرة مناسبة، ولا توجد رخصة معلنة في EAH. كما أن Woodpecker CI يحتاج طلب تفعيل يدويًا وموارده محدودة، وليس بديلًا مطابقًا تلقائيًا لـGitHub Actions/CodeQL. لا نضيف LICENSE دون قرارك بشأن حقوق الاستخدام. بعد تحديد رخصة مناسبة وتجربة CI كاملة يمكن تقييم Codeberg؛ وإلا فـForgejo مستضاف ذاتيًا على خادم مستقل مدقق مع Runner وخطة نسخ احتياطي ونقل Issues/Tags/Secrets والصلاحيات. |
| **Vercel** | إعدادات استضافة Next.js والتحليلات والبناء | لم يظهر في المصادر الرسمية التي راجعناها تصنيف Vercel كهدف BDS رسمي أو دليل موثوق كافٍ على عقد عسكري مباشر. توجد حملة مدنية من Tech for Palestine تدعو إلى الانتقال؛ لا نخلطها مع تصنيف BDS الرسمي. | **مراجعة وقرار انتقال — P1.** لا ننشئ إنفاقًا جديدًا ولا نعدّ عدم ظهور اسمها في قائمة دليلًا على اعتمادها. حالة الحساب/النشر تحتاج تحققًا مستقلًا قبل أي Deploy. | تشغيل Next.js في حاوية Node على استضافة مستقلة يتم تدقيقها، مع CI ونسخ احتياطي وLogs وRollback وCDN مناسب. اسم المورد النهائي غير معتمد بعد. |
| **Google / Alphabet** | كان هناك مسار Gemini مباشر، ونموذج Gemini افتراضي داخل OpenRouter، وحقل رابط خرائط Google يدخله الأدمن؛ اسم Google Authenticator كان مجرد إرشاد لتطبيق TOTP | في بيانها الرسمي المنشور في 2 مارس 2026، تضع BDS Google صراحةً ضمن **Pressure Target / Divestment** في سياق Project Nimbus، وتدعو إلى De-Google حيثما أمكن. هذا تصنيف هدف ضغط/تخارج، وليس تصنيف أهداف المقاطعة الاستهلاكية ذات الأولوية. | **إزالة من الكود بدأت في 2026-12-04:** حُذف Gemini وOpenRouter من موجه الذكاء الاصطناعي، وأزيل حقل Google Maps، واستُبدل إرشاد Authenticator بوصف عام لتطبيقات TOTP. لا نحتاج Google API لتلك الميزات. | الكود يسمح فقط بـGroq وCerebras باتصال مباشر، لكن جرد متغيرات المشروع (project-level) في Vercel بتاريخ 2026-12-05 لم يجد مفتاحًا لأي منهما؛ لم نتمكن من حصر متغيرات الفريق المشتركة أو ملفات المالك المحلية، ولذلك لا نثبت تهيئة المساعد حتى مراجعتها. الخرائط عبر OpenStreetMap من الإحداثيات؛ لا نخطط لـGoogle Business Profile أو Search Console. Schema.org وSitemap معايير ويب عامة وليست ربطًا تعاقديًا مع Google. |
| **OpenStreetMap / OSMF** | معاينة موقع النشاط داخل نموذج الأدمن وروابط فتح الخريطة من الإحداثيات | OpenStreetMap Foundation مؤسسة غير ربحية مسجلة في إنجلترا وويلز. بيانات الخرائط مفتوحة، لكن خوادم الخرائط ممولة بالتبرعات، بلا SLA، ولها سياسة استخدام وتخزين مؤقت؛ توجد رعاية CDN من Fastly وفق توثيق خوادم OSM. لم يُحسم بعد تدقيق الاستضافة وCDN والمعالجين. | **بديل انتقالي — مراجعة مفتوحة.** نستخدم معاينة محدودة ورابطًا عامًا فقط؛ لا bulk downloads أو offline prefetch، مع نسبة المصدر والالتزام بالـcache policy. | مزود OSM-derived tiles يتم تدقيق كيانه وملكيته واستضافته وCDN، أو استضافة طبقات ذاتيًا بعد حساب متطلبات الموارد والتكلفة. لا تعتبر بيانات OSM المفتوحة اعتمادًا تلقائيًا لمزودي الاستضافة. |
| **Google Web Push / FCM على Chrome** | قد يستلم Chrome إشعارات Web Push التي يرسلها خادم EAH عبر web-push وVAPID | توثيق Chrome الرسمي يذكر أن FCM هي خدمة Push المستخدمة في Chrome، حتى عند استخدام Web Push العادي دون Firebase SDK داخل التطبيق. | **محظور داخل EAH — 2026-12-05.** يمنع الخادم إرسال أي payload إلى عناوين `fcm.googleapis.com`، وترفض API تسجيل الاشتراكات الجديدة بهذا المضيف. الاشتراكات القديمة تُتجاهل عند الإرسال ولا نحذف سجلاتها من قاعدة البيانات تلقائيًا. | تظل إشعارات الحساب داخل EAH هي المسار البديل لمستخدمي Chrome. لا يُسمح بـWeb Push إلا مع عنوان مزود غير تابع لـGoogle؛ لا يمكن لتطبيق EAH تغيير خدمة Push المدمجة في Chrome. |
| **Supabase** | قاعدة البيانات الأساسية، Auth، Realtime وبعض عمليات Storage | مراجعة الكيان المتعاقد والعقد والمنطقة والمعالجين الفرعيين والفوترة لم تكتمل. | **اعتماد تشغيلي أساسي — مراجعة P0/P1.** لا ننفذ نقل قاعدة البيانات أو Storage على الإنتاج أثناء هذه المراجعة. | تقييم PostgreSQL مُدار أو ذاتي الاستضافة مع بديل Auth/Realtime وخطة ترحيل واختبار Restore وRLS. لا يوجد مزود بديل معتمد بعد. |
| **Cloudflare Turnstile** | مكافحة الروبوتات والتحقق في التسجيل | المراجعة القانونية والتعاقدية والمعالجون الفرعيون لم تكتمل؛ لا نصنفها هدفًا رسميًا دون دليل. | **مراجعة مفتوحة.** | دراسة بديل مفتوح أو تحقق ذاتي محدود مع قياس أثره على إساءة الاستخدام وإمكانية الوصول. |
| **Upstash** | Redis وتحديد معدل الطلبات | مراجعة الطرف المتعاقد والمنطقة والفوترة والمعالجين الفرعيين لم تكتمل. | **مراجعة مفتوحة.** | Redis ذاتي الاستضافة على بنية تحتية يتم تدقيقها، أو مورد مستقل بعد مراجعة موثقة. |
| **Groq وCerebras** | المسموح بهما تقنيًا في قائمة الكود لتشغيل المساعد مباشرة دون وسيط | لم يظهر الاسمان كهدفين مستقلين بالاسم في مصادر BDS الرسمية التي راجعناها، لكن عدم ظهورهما لا يثبت غياب أي علاقة أو عقد مع إسرائيل. سياسة Groq المنشورة تذكر استخدام Google Analytics على مواقعها وخدماتها على الويب؛ لا يثبت ذلك أن طلبات الاستدلال من API تمر عبر Google Analytics. Cerebras أعلنت في 10 سبتمبر 2025 شراكتها مع Carahsoft والانضمام إلى Tradewinds التابعة لوزارة الدفاع الأمريكية لإتاحة البنية للجهات الحكومية والدفاعية؛ هذا يثبت قناة دفاعية أمريكية، ولا يثبت بمفرده عقدًا إسرائيليًا. لم نراجع العقود الكاملة أو كل العملاء والمعالجين الفرعيين. | **مراجعة المورد مفتوحة — لا اعتماد نهائي.** جرد Vercel project-level بتاريخ 2026-12-05 لم يجد `GROQ_API_KEY` أو `CEREBRAS_API_KEY` في Production/Preview/Development؛ لم تُحصر مفاتيح الفريق المشتركة أو الملفات المحلية. قائمة الكود سماح تقني فقط، وليست مصادقة على موقف المورد أو سلسلة توريده. | لا نفعّل المساعد ببيانات مستخدمين حتى تتوفر مراجعة مكتوبة للكيان المتعاقد والملكية والعقود والجهات الحكومية/الدفاعية والمعالجين الفرعيين ومكان المعالجة والاحتفاظ واستخدام المدخلات في التدريب. بعدها نختار مزودًا واحدًا فقط؛ وإلا يبقى المساعد متوقفًا أو نختبر نموذجًا مفتوحًا مستضافًا ذاتيًا على بنية مدققة. |
| **Open-Meteo** | جلب حالة الطقس عند طلب الميزة | مراجعة شروط الخدمة والاحتفاظ/المعالجة لم تكتمل. | **مراجعة مفتوحة.** | تخزين بيانات الطقس المطلوبة مؤقتًا أو مورد مستقل بعد تدقيقه؛ لا نضيف مزودًا جديدًا قبل المراجعة. |

## 3. ما تم تغييره في الكود — 2026-12-04

سلسلة التنفيذ على main: `dbcd041` أزال مزودي Gemini/OpenRouter وحقل الخرائط، و`57e0071` أصلح fixtures الاختبارات، و`3dede77` حدّث صفحة الموردين بمصادر وFCM، و`801b7ac` أزال openrouter.ai من CSP ونظف خطط Google القديمة. أضيفت لاحقًا حواجز إحداثيات OpenStreetMap ونسبة المصدر وشرح إشعارات Chrome في الخصوصية. لا تعلن إتاحة AI على Vercel قبل توفير مفتاح مباشر من Groq أو Cerebras؛ جرد المشروع لم يجد أيًا منهما.

1. إزالة تكامل Gemini المباشر ومتغير GEMINI_API_KEY من موجه المزودين.
2. إزالة OpenRouter بالكامل من موجه المزودين، لأن النموذج الافتراضي السابق كان Gemini ولأن اختيار المزود النهائي قد يتم عبر وسيط خارجي.
3. حصر الموجه في Groq وCerebras مباشرة، وإضافة اختبارات تمنع عودة هذه المسارات.
4. إزالة حقل Google Maps URL من نموذج الأدمن ومسارات الحفظ والقراءة الفعلية؛ روابط الصفحات العامة تُبنى من إحداثيات النشاط عبر OpenStreetMap.
5. إزالة أسماء التطبيقات التجارية من إرشادات 2FA؛ معيار TOTP يعمل مع أي تطبيق مصادقة متوافق.
6. تحديث سياسة الخصوصية لتسمية مزودي الذكاء الاصطناعي الحاليين فقط.
7. إزالة openrouter.ai من `connect-src` في CSP.
8. إزالة Google Business Profile وSearch Console وGoogle Vision من خطط الإطلاق النشطة؛ SEO أصبح قائمًا على Schema.org وSitemap وRobots.
9. حظر Google FCM في تسجيل وإرسال Web Push؛ تظل الإشعارات داخل المنصة فعالة، ولا تُحذف الاشتراكات القديمة تلقائيًا من قاعدة البيانات.

**التغيير لا يمس قاعدة Supabase أو بيانات الأنشطة أو الصور أو إعدادات Vercel أو أي أسرار.** لم نحذف عمود map_url من قاعدة البيانات؛ تُرك موجودًا للتوافق الخلفي، لكن الكود النشط لا يستخدمه كوجهة خرائط. الروابط القديمة المخزنة فيه لا يتم إرسال الزائر إليها.

### التحقق البرمجي — `cb126f3dc74538baad6cd767e3fbab3e156f6a92`

- Quality Gate [47370609271](https://github.com/NExB7R/EAH/actions/runs/47370609271) وCodeQL [47370609254](https://github.com/NExB7R/EAH/actions/runs/47370609254) وInvariants [47370609243](https://github.com/NExB7R/EAH/actions/runs/47370609243) وContext Map [47370609300](https://github.com/NExB7R/EAH/actions/runs/47370609300) كلها نجحت.
- Quality Gate شملت 49 ملف اختبار / 313 اختبارًا و0 vulnerabilities في npm audit للإنتاج. Prettier للملفات المتغيرة ناجح؛ full baseline ما زال به 213 ملفًا قديمًا.
- RLS/pgTAP لم تُشغّل لغياب QA DB مستقلة؛ لا يثبت هذا الاختبار امتثال قاعدة البيانات.
- تقرير full npm audit شمل 11 تبعية انتقالية: cross-spawn (critical)، ws (high)، و@typescript-eslint/* وfast-uri وminimatch وvite (moderate). ظهرت قابلية إصلاح، ولم يتم تحديث lockfile حتى مراجعة الآباء واختبار التغييرات.

## 4. حالة مفاتيح الذكاء الاصطناعي على Vercel — 2026-12-05

فحص أسماء متغيرات المشروع فقط مع `decrypt=false`، دون فك تشفير أي قيمة أو طباعتها:

- `OPENROUTER_API_KEY`: موجود في Production وPreview وDevelopment. الكود لا يقرأه بعد الآن؛ يجب حذفه من البيئات الثلاث وإلغاء المفتاح لدى OpenRouter.
- `GEMINI_API_KEY`: غير موجود في جرد متغيرات المشروع.
- `GROQ_API_KEY` و`CEREBRAS_API_KEY`: لم يظهرا في متغيرات المشروع ضمن Production وPreview وDevelopment. لم تُحصر متغيرات الفريق المشتركة أو ملفات `.env.local` وGitHub Actions secrets؛ لذلك حالة تشغيل AI تحتاج تأكيدًا من المالك.
- `OPENROUTER_MODEL`: غير موجود. لم تُفحص أو تُفك أي قيم سرية.
- لا تتوفر في جلسة الأدوات عملية حذف مباشرة لمتغير Vercel؛ يتعين على المالك حذف المفتاح من لوحة المشروع ثم إلغاؤه لدى المزود.

هذا الجرد يخص متغيرات المشروع في Vercel فقط، ولا يثبت ما قد يكون موجودًا في ملفات محلية أو GitHub Actions secrets أو متغيرات مشتركة للفريق. راجع أسماء المتغيرات في تلك الأماكن دون مشاركة قيمها. إذا لم يوجد مفتاح مباشر بعد هذا الفحص، أضف مفتاح Groq أو Cerebras بعد اعتماد المورد؛ لا تعِد إنشاء Gemini أو OpenRouter.

## 5. بوابة قبول مورد جديد أو تجديد

قبل إضافة أي SDK أو API أو حساب أو عقد، سجّل:

1. الكيان القانوني الذي يتلقى المال، بلد تسجيله، الشركة الأم والملكية التابعة.
2. تصنيفه الحالي لدى BDS ونوع التصنيف وتاريخ المصدر.
3. أدلة موثوقة عن العقود الحكومية/العسكرية ذات الصلة، دون استنتاج التواطؤ من مجرد لقاء أو جنسية.
4. مكان معالجة البيانات، المعالجين الفرعيين، مدة الاحتفاظ والحذف والتدريب.
5. البدائل، تكلفة الانتقال، الاعتمادية، ومخاطر نقل البيانات.
6. القرار: **مرفوض / مؤقت بسبب ضرورة تشغيلية / مقبول بشروط / مراجعة معلّقة**؛ مع اسم صاحب القرار وتاريخ المراجعة التالية.

لا يُسمح لوكيل أو مطور بإزالة مورد أساسي من الإنتاج دون خطة نقل واختبارات ونسخ احتياطي، ولا بإضافة بديل غير مدقق لمجرد أنه ليس اسمًا معروفًا في قوائم المقاطعة.

## 6. خطة الانتقال

- **P0 — Cloudinary:** جرد كل الصور والروابط القديمة، إنشاء تخزين جديد، نسخ الصور والتحقق من checksums والأنواع والأحجام، تحويل الروابط تدريجيًا، ثم اختبار الرفع والعرض والحذف والخصوصية والنسخ الاحتياطي قبل إيقاف Cloudinary.
- **P0 — مفاتيح AI القديمة والتشغيل:** إزالة `OPENROUTER_API_KEY` من بيئات Vercel الثلاث وإلغاء المفتاح لدى المزود. إذا تقرر تشغيل المساعد، فاعتماد مزود مباشر واحد وإضافة مفتاحه إلى البيئات المطلوبة بعد المراجعة؛ لا تعِد Gemini أو OpenRouter.
- **P1 — GitHub:** تحديد رخصة المشروع أولًا؛ تجربة نقل على مستودع تجريبي، التحقق من CI وCodeQL والأسرار والـbranch protection والنسخ الاحتياطي وIssues/Tags ثم نقل الإنتاج.
- **P1 — Vercel:** تجهيز صورة/حاوية Next.js قابلة للتشغيل خارج Vercel، واختبار ISR وServer Actions والجدولة والـlogs والـuploads والـrollback قبل أي تحويل.
- **P1 — Web Push:** تحديد قرار Chrome/FCM؛ لا نزعم إزالة Google من إشعارات Chrome قبل تغيير المنتج فعليًا.
- **P2 — بقية الموردين:** تدقيق Supabase وCloudflare وUpstash وGroq وCerebras وOpen-Meteo ومزودي المتصفحات قبل الإطلاق.

## 7. مصادر مرجعية

- [دليل BDS لأهداف المقاطعة والضغط — 30 نوفمبر 2024](https://bdsmovement.net/sites/default/files/2024-12/Guide%20to%20BDS%20Boycott%20%26%20Pressure%20Corporate%20Priority%20Targeting-30%20Nov%202024-Submitted%20by%20BDS%20movement.pdf)
- [صفحة BDS الرسمية عن Google وMicrosoft وأهداف الضغط التقنية](https://bdsmovement.net/news/palestinians-call-increased-pressure-tech-companies-powering-israel%E2%80%99s-occupation-and-gaza)
- [صفحة BDS الرسمية عن Microsoft والشركات التابعة](https://www.bdsmovement.net/microsoft)
- [إعلان Microsoft إكمال الاستحواذ على GitHub — 26 أكتوبر 2018](https://blogs.microsoft.com/blog/2018/10/26/microsoft-completes-github-acquisition/)
- [سجل Cloudinary Ltd. — LEI / Bloomberg](https://lei.bloomberg.com/leis/view/254900QBWWT6EU7FCN71)
- [Codeberg FAQ — شروط الاستخدام والرخصة](https://docs.codeberg.org/getting-started/faq/)
- [Codeberg licensing — اختيار رخصة مناسبة](https://docs.codeberg.org/getting-started/licensing/)
- [Codeberg CI — طلب تفعيل Woodpecker وقيوده](https://docs.codeberg.org/ci/)
- [Codeberg CI — Woodpecker وForgejo Actions وحدودهما](https://docs.codeberg.org/ci/)
- [Codeberg migration — نقل GitHub والبيانات الوصفية](https://docs.codeberg.org/advanced/migrating-repos/)
- [OpenStreetMap Foundation — FAQ والكيان غير الربحي](https://osmfoundation.org/wiki/FAQ)
- [OpenStreetMap — سياسة استخدام خوادم الخرائط والـcache وقيود offline/bulk](https://operations.osmfoundation.org/policies/tiles/)
- [OpenStreetMap — تشغيل الخوادم ورعاية CDN](https://wiki.openstreetmap.org/wiki/Servers/Tile_Rendering)
- [Chrome for Developers — Web Push وFCM](https://developer.chrome.com/docs/extensions/how-to/integrate/web-push)
- [Supabase Storage — تحويل الصور ومتطلبات الخطط](https://supabase.com/docs/guides/storage/serving/image-transformations)
- [حملة Tech for Palestine بشأن Vercel — حملة مدنية وليست تصنيف BDS رسميًا](https://techforpalestine.org/vercel)

**تنبيه:** هذا سجل قرار بتاريخ 2026-12-04، وليس شهادة دائمة بخلو أي مزود من الارتباطات. يجب تحديثه عند تغير الأدلة أو العقود أو الكيانات المتعاقدة.


### Cloudinary exit — engineering inventory (2026-12-05)

- Active upload callers found in the repository: `/api/upload/avatar`, `/api/upload/comment-image`, `/api/admin/upload-business-image`, `/api/merchant/upload-business-image`, and `/api/orders/upload` (order images and voice files). `web/lib/cloudinary.ts` owns signed image upload, remote image import with public-DNS validation/pinning, and signed asset deletion.
- Read/render/cache dependencies also require a compatibility window: `web/lib/avatar-url.ts` builds Cloudinary transformation URLs; `web/components/wm-image.tsx` treats `res.cloudinary.com` as trusted; `web/next.config.ts` allows the image host; `web/proxy.ts` includes Cloudinary in CSP; and `web/lib/offline/service-worker-policy.ts` permits public Cloudinary image caching. Keep old URLs readable until every stored reference is migrated and verified.
- No active Supabase Storage upload path was found in the current upload callers. The existing error register still records the `order-images` bucket as missing (DB-12); verify current project state before treating that historical note as current. Supabase itself remains under supplier review, so it is not automatically an approved destination.
- Candidate software only: Garage is a self-hosted S3-compatible store aimed at small/medium deployments (AGPLv3); SeaweedFS exposes an S3 API under Apache-2.0. MinIO Community is excluded for a new production deployment: its repository was archived on 2026-04-25 and the vendor says the old OSS codebase no longer receives bug or security fixes; its active AIStor line is commercially licensed. Sources: https://github.com/deuxfleurs-org/garage, https://github.com/seaweedfs/seaweedfs, https://github.com/minio/minio, https://www.min.io/pricing.
- No migration, asset copy, new storage bucket, database mutation, new package, secret change or deploy was performed. Before implementation: select an audited host; prove S3-compatible PUT/GET/HEAD/DELETE, presigned uploads, lifecycle/retention, CORS, public/private access, backup/restore, image resizing/format conversion, and compatibility reads for old Cloudinary URLs. Migrate in batches with checksums and rollback; only then disable Cloudinary.

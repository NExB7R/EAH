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
| **Netlify** | استضافة Next.js مؤقتة لفرع QA/pre-launch؛ لا قاعدة بيانات أو Storage جديدة | اتفاقية Self-Serve المنشورة بتاريخ 4 نوفمبر 2026 تعرّف الطرف القانوني بأنه Netlify, Inc.، شركة مسجلة في Delaware. الاتفاقية تُحيل إلى DPA وقائمة subprocessors. لم يكتمل تدقيق مواقع المعالجة والمعالجين الفرعيين والملكية والتصنيف لدى BDS؛ لا يعني غياب دليل مكتمل اعتمادًا. | **استثناء تشغيلي مؤقت بموافقة المالك — Free/private branch deploy فقط.** لا Production، ولا مستخدمون/عملاء حقيقيون، ولا خطة مدفوعة أو شراء credits. اتفاقية Free Usage Tier تسمح لـNetlify بإيقاف الخدمة عند تجاوز السعة أو لأسباب تشغيلية/أمنية، ولا تقدم SLA. | استخدام محدود لمعاينة ما قبل الإطلاق، مع إبقاء الموقع Private وتقليل البيانات والمتغيرات إلى الضروري. قبل أي بيانات شخصية أو تشغيل عام: استكمال مراجعة DPA وsubprocessors ومناطق البيانات والأمن والاحتفاظ وBDS، ثم قرار مالك مستقل. المراجع: [Self-Serve Agreement](https://www.netlify.com/pdf/self-serve-subscription-agreement.pdf)، [DPA](https://www.netlify.com/pdf/netlify-dpa.pdf)، [Subprocessors](https://www.netlify.com/legal/subprocessors/). |
| **Google / Alphabet** | Gemini مباشر كخيار AI، وGoogle Gemini هو النموذج الافتراضي داخل OpenRouter ما لم يحدد `OPENROUTER_MODEL` غيره، ورابط Google Maps اختياري يضيفه الأدمن للنشاط، واسم Google Authenticator كمثال لتطبيق TOTP | في بيانها الرسمي المنشور في 2 مارس 2026، تضع BDS Google ضمن **Pressure Target / Divestment** في سياق Project Nimbus؛ وهذا هدف ضغط/تخارج وليس تصنيف أهداف المقاطعة الاستهلاكية ذات الأولوية. | **التكاملات محفوظة في الكود ولا يوجد حذف مطلوب الآن.** Gemini وOpenRouter خياران مشروطان بالمفاتيح. حقل `map_url` محفوظ ومدعوم في نموذج الأدمن وبيانات النشاط وصفحته العامة، وتوجد معاينة إحداثيات OSM بجانبه. Google Authenticator مجرد تطبيق TOTP متوافق ولا يستدعي Google API. | في مرحلة مستقبلية فقط: نقيم مزود AI مباشرًا أو نموذجًا مفتوحًا مستضافًا ذاتيًا بدل مسار Gemini/OpenRouter بعد اختبارات تكافؤ؛ وننقل روابط Maps القديمة تدريجيًا إلى الإحداثيات/OSM بعد تدقيق وتحقق السجلات. لا حاجة لاستبدال TOTP؛ يمكن للمستخدم استعمال أي تطبيق متوافق. لا يوجد تكامل API نشط مع Google Business Profile أو Search Console أو Vision. Schema.org وSitemap معايير عامة. |
| **OpenRouter** | وسيط اختياري في مسار المساعد؛ يحدد `OPENROUTER_MODEL` النموذج النهائي، والافتراضي في الكود Google Gemini | يلزم تدقيق الكيان القانوني والملكية والـrouting وسياسات الاحتفاظ والتدريب ومزودي النماذج النهائيين. استخدام OpenRouter لا يعني أن كل طلب يذهب إلى Google، لكنه يذهب افتراضيًا إلى Gemini في إعداد الكود الحالي إذا لم يُحدد نموذج بديل. | **التكامل محفوظ اختياريًا.** `OPENROUTER_API_KEY` كان موجودًا في Vercel Production/Preview/Development في جرد 2026-12-05؛ لا نحذف المفتاح أو نغير القيمة. `OPENROUTER_MODEL` لم يظهر في جرد المشروع، فيُستخدم النموذج الافتراضي. | مستقبلًا يمكن استبدال الوسيط باتصال مباشر إلى مزود جرى اعتماده أو بنموذج ذاتي الاستضافة. لا يبدأ الانتقال إلا بعد مقارنة اختيار النماذج، tool calling، حدود الطلب، الخصوصية، الرسوم، والـfallback واختبارات قبول كاملة. لا تضف `openrouter.ai` إلى CSP المتصفح؛ استدعاء المزود يتم من الخادم. |
| **OpenStreetMap / OSMF** | معاينة الإحداثيات في نموذج الأدمن ورابط فتح خريطة مبني من الإحداثيات؛ يعمل الآن بجانب رابط Google Maps الاختياري | OpenStreetMap Foundation مؤسسة غير ربحية مسجلة في إنجلترا وويلز. بيانات الخرائط مفتوحة، لكن خوادم الخرائط ممولة بالتبرعات، بلا SLA، ولها سياسة استخدام وتخزين مؤقت؛ توجد رعاية CDN من Fastly وفق توثيق خوادم OSM. تدقيق الاستضافة وCDN ما زال مطلوبًا. | **استخدام حالي مكمل — لا استبدال قسري.** معاينة OSM والإحداثيات تعمل الآن، وحقل `map_url` وروابط Google Maps القديمة ما زالت محفوظة ومقروءة. | على المدى اللاحق ندرس OSM-derived tiles من مزود مدقق أو استضافة طبقات ذاتيًا. لا نمسح روابط Maps القديمة قبل جردها والتحقق من كل نشاط وتجربة التراجع. لا تعتبر بيانات OSM المفتوحة اعتمادًا تلقائيًا لمزودي الاستضافة. |
| **Google Web Push / FCM على Chrome** | خدمة تسليم متصفح Chrome لاشتراكات Web Push التي يرسل إليها خادم EAH باستخدام معيار web-push وVAPID | توثيق Chrome الرسمي يذكر أن خدمة Push في Chrome تعتمد على Google FCM حتى عند استخدام Web Push العادي دون Firebase SDK داخل التطبيق. | **السلوك الحالي محفوظ كما هو؛ لا يوجد حظر داخل EAH.** يقبل مسار الاشتراك عنوان endpoint الذي يعيده المتصفح، ويرسل الخادم الإشعارات إليه. | هذا اعتماد غير مباشر من طبقة المتصفح. إذا قرر المالك مستقبلًا منع المرور عبر FCM، فالتغيير الممكن هو تعطيل Web Push على Chrome مع إبقاء إشعارات الحساب داخل EAH؛ لا يستطيع كود EAH تبديل مزود Chrome الداخلي. لا تنفذ ذلك دون قرار منتج واختبار أثره. |
| **Supabase** | قاعدة البيانات الأساسية، Auth، Realtime وبعض عمليات Storage | مراجعة الكيان المتعاقد والعقد والمنطقة والمعالجين الفرعيين والفوترة لم تكتمل. | **اعتماد تشغيلي أساسي — مراجعة P0/P1.** لا ننفذ نقل قاعدة البيانات أو Storage على الإنتاج أثناء هذه المراجعة. | تقييم PostgreSQL مُدار أو ذاتي الاستضافة مع بديل Auth/Realtime وخطة ترحيل واختبار Restore وRLS. لا يوجد مزود بديل معتمد بعد. |
| **Cloudflare Turnstile** | مكافحة الروبوتات والتحقق في التسجيل | المراجعة القانونية والتعاقدية والمعالجون الفرعيون لم تكتمل؛ لا نصنفها هدفًا رسميًا دون دليل. | **مراجعة مفتوحة.** | دراسة بديل مفتوح أو تحقق ذاتي محدود مع قياس أثره على إساءة الاستخدام وإمكانية الوصول. |
| **Upstash** | Redis وتحديد معدل الطلبات | مراجعة الطرف المتعاقد والمنطقة والفوترة والمعالجين الفرعيين لم تكتمل. | **مراجعة مفتوحة.** | Redis ذاتي الاستضافة على بنية تحتية يتم تدقيقها، أو مورد مستقل بعد مراجعة موثقة. |
| **Groq وCerebras** | مساران مباشران إضافيان في موجه AI الحالي إلى جانب Gemini وOpenRouter، ويُستخدم كل واحد عند توافر مفتاحه وترتيبه | لم يظهر الاسمان كهدفين مستقلين بالاسم في مصادر BDS الرسمية التي راجعناها، لكن عدم ظهورهما لا يثبت غياب أي علاقة أو عقد مع إسرائيل. سياسة Groq تذكر Google Analytics في مواقعها، دون دليل أن طلبات API تمر به. Cerebras أعلنت شراكة لإتاحة بنيتها لجهات أمريكية حكومية ودفاعية؛ هذا لا يثبت بمفرده عقدًا إسرائيليًا. مراجعة العقود والمعالجين والعملاء لم تكتمل. | **تكاملات محفوظة؛ المراجعة مفتوحة.** جرد project-level Vercel بتاريخ 2026-12-05 لم يجد `GROQ_API_KEY` أو `CEREBRAS_API_KEY` في البيئات الثلاث؛ هذا لا يشمل مفاتيح الفريق أو الملفات المحلية. لا نمنحهما اعتمادًا نهائيًا ولا نحذفهما من الكود الآن. | قبل اختيار مزود أساسي لاحقًا، راجع الكيان القانوني والملكية والعملاء الحكوميين/الدفاعيين والمعالجين الفرعيين ومكان المعالجة والاحتفاظ والتدريب، ثم اختبر جودة المساعد والأدوات والمهلة والـfallback. يمكن أيضًا تقييم نموذج مفتوح مستضاف ذاتيًا. |
| **Open-Meteo** | جلب حالة الطقس عند طلب الميزة | مراجعة شروط الخدمة والاحتفاظ/المعالجة لم تكتمل. | **مراجعة مفتوحة.** | تخزين بيانات الطقس المطلوبة مؤقتًا أو مورد مستقل بعد تدقيقه؛ لا نضيف مزودًا جديدًا قبل المراجعة. |

## 3. الحالة الفعلية الحالية — استعادة التكاملات في 2026-12-05

هذه السياسة جرد وخطة للمطور وليست أمرًا بحذف التكاملات. بعض الخيارات حُذفت في دفعة سابقة ثم أعيدت بناءً على توجيه المالك بأن يكون العمل هو توثيق الاستبدال المستقبلي فقط.

- موجه الذكاء الاصطناعي يحتفظ بأربعة مزودين: Groq وGemini وOpenRouter وCerebras. كل مزود يعمل فقط عند توفر مفتاحه؛ OpenRouter يستخدم `OPENROUTER_MODEL` أو Gemini افتراضيًا.
- رابط Google Maps الاختياري عاد إلى نموذج الأدمن والحفظ وطبقات القراءة والعرض العام. معاينة الإحداثيات عبر OSM تعمل بجانبه، ولا تلغي الروابط الحالية.
- شرح Google Authenticator/Authy عاد كمثال لتطبيقات TOTP. لا يوجد Google SDK أو Google API داخل المصادقة الثنائية.
- Web Push عاد لسلوكه السابق: يقبل endpoint المتصفح ويرسل إليه، بما في ذلك Chrome/FCM. لا يوجد حظر FCM داخل EAH.
- لا يوجد تكامل API نشط مع Google Business Profile أو Search Console أو Google Vision؛ لا تضف هذه الخدمات بلا حاجة وقرار منفصل.

Commits الاستعادة: `f50fcb6b989855df95268314394c81cf1b4b2170` للمساعد وTOTP، `81cdfb0a7acdef7d5c884eb705ed4fd238e07e1b` و`0b1e9348454b8f44d30c2a78540c8f160a033292` للخرائط، و`856121cfe1557020907b3f45a66f18d9046a339d` للإشعارات. راجع `docs/PALESTINE_MIGRATION_PLAN.md` لمسارات الملفات وخطة المطور.

أي نص قديم يقول إن Gemini أو OpenRouter أو رابط Google Maps محذوف، أو إن مفتاح OpenRouter يجب حذفه، أو إن FCM محظور، هو تاريخ سابق ومستبدل بالحالة الحالية.

## 4. جرد مفاتيح AI على Vercel — آخر فحص project-level بتاريخ 2026-12-05

جرى فحص أسماء متغيرات المشروع فقط مع `decrypt=false`، دون فك تشفير القيم أو طباعتها:

- `OPENROUTER_API_KEY`: كان موجودًا في Production وPreview وDevelopment. التكامل موجود حاليًا؛ **لا تحذف المتغير ولا تلغه بناءً على هذه الوثيقة**.
- `OPENROUTER_MODEL`: لم يظهر في جرد المشروع؛ عند عدم وجوده يستخدم الكود Gemini كنموذج افتراضي داخل OpenRouter.
- `GEMINI_API_KEY`: لم يظهر في جرد project-level Vercel. كود Gemini موجود لكنه لن يعمل في بيئة لا تملك المفتاح.
- `GROQ_API_KEY` و`CEREBRAS_API_KEY`: لم يظهرا في جرد project-level Vercel.
- لم تُراجع shared/team variables أو ملفات `.env.local` أو GitHub Actions Secrets؛ لذلك لا نستنتج غياب المفاتيح من تلك الأماكن.
- لم نضف أو نحذف أو نعدل أي مفتاح، ولم نقرأ أي قيمة سرية.

هذا جرد تاريخي لنطاق مشروع Vercel فقط، وليس طلبًا من المالك لحذف مفتاح أو تشغيل مزود. عند مراجعة الأسرار افحص الأسماء والبيئات فقط ولا تنسخ القيم إلى المحادثة أو المستودع.

## 5. بوابة قبول مورد جديد أو تجديد

هذا الإجراء ينظم أي إضافة أو استبدال مستقبلي، ولا يصرّح بالحذف أو التبديل الآن. قبل إضافة أي SDK أو API أو حساب أو عقد، أو اقتراح استبدال تكامل قائم، سجّل:

1. الكيان القانوني الذي يتلقى المال، بلد تسجيله، الشركة الأم والملكية التابعة.
2. تصنيفه الحالي لدى BDS ونوع التصنيف وتاريخ المصدر.
3. أدلة موثوقة عن العقود الحكومية/العسكرية ذات الصلة، دون استنتاج التواطؤ من مجرد لقاء أو جنسية.
4. مكان معالجة البيانات، المعالجين الفرعيين، مدة الاحتفاظ والحذف والتدريب.
5. البدائل، تكلفة الانتقال، الاعتمادية، ومخاطر نقل البيانات.
6. القرار: **مرفوض / مؤقت بسبب ضرورة تشغيلية / مقبول بشروط / مراجعة معلّقة**؛ مع اسم صاحب القرار وتاريخ المراجعة التالية.

لا يُسمح لوكيل أو مطور بإزالة مورد أساسي من الإنتاج دون خطة نقل واختبارات ونسخ احتياطي، ولا بإضافة بديل غير مدقق لمجرد أنه ليس اسمًا معروفًا في قوائم المقاطعة.

## 6. خطة الانتقال

- **P0 — Cloudinary:** جرد كل الصور والروابط القديمة، إنشاء تخزين جديد، نسخ الصور والتحقق من checksums والأنواع والأحجام، تحويل الروابط تدريجيًا، ثم اختبار الرفع والعرض والحذف والخصوصية والنسخ الاحتياطي قبل إيقاف Cloudinary.
- **P0 — مراجعة AI مستقبلية:** مراجعة Gemini وOpenRouter وGroq وCerebras؛ لا تحذف `OPENROUTER_API_KEY` أو تكاملات الموجه الحالي. إذا تقرر الانتقال مستقبلًا، اختبر مزودًا بديلًا كاملًا قبل cutover.
- **P1 — GitHub:** تحديد رخصة المشروع أولًا؛ تجربة نقل على مستودع تجريبي، التحقق من CI وCodeQL والأسرار والـbranch protection والنسخ الاحتياطي وIssues/Tags ثم نقل الإنتاج.
- **P1 — Vercel:** تجهيز صورة/حاوية Next.js قابلة للتشغيل خارج Vercel، واختبار ISR وServer Actions والجدولة والـlogs والـuploads والـrollback قبل أي تحويل.
- **P1 — Web Push:** السلوك الحالي مستمر. أي قرار مستقبلي بشأن Chrome/FCM قد يعني تعطيل Web Push على Chrome؛ لا تنفذه دون موافقة المالك واختبار بديل إشعارات الحساب.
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
- Read/render/cache dependencies also require a compatibility window: `web/lib/avatar-url.ts` builds Cloudinary transformation URLs; `web/components/wm-image.tsx` treats `res.cloudinary.com` as trusted; `web/next.config.ts` allows the image host; `web/middleware.ts` includes Cloudinary in CSP; and `web/lib/offline/service-worker-policy.ts` permits public Cloudinary image caching. Keep old URLs readable until every stored reference is migrated and verified.
- No active Supabase Storage upload path was found in the current upload callers. The existing error register still records the `order-images` bucket as missing (DB-12); verify current project state before treating that historical note as current. Supabase itself remains under supplier review, so it is not automatically an approved destination.
- Candidate software only: Garage is a self-hosted S3-compatible store aimed at small/medium deployments (AGPLv3); SeaweedFS exposes an S3 API under Apache-2.0. MinIO Community is excluded for a new production deployment: its repository was archived on 2026-04-25 and the vendor says the old OSS codebase no longer receives bug or security fixes; its active AIStor line is commercially licensed. Sources: https://github.com/deuxfleurs-org/garage, https://github.com/seaweedfs/seaweedfs, https://github.com/minio/minio, https://www.min.io/pricing.
- No migration, asset copy, new storage bucket, database mutation, new package, secret change or deploy was performed. Before implementation: select an audited host; prove S3-compatible PUT/GET/HEAD/DELETE, presigned uploads, lifecycle/retention, CORS, public/private access, backup/restore, image resizing/format conversion, and compatibility reads for old Cloudinary URLs. Migrate in batches with checksums and rollback; only then disable Cloudinary.

import { ChecklistMasterItem, Language } from '../types';

export const CATEGORIES: { id: number; sort: number; name: Record<Language, string> }[] = [
  { id: 1, sort: 1, name: { EN: 'Exterior Body & Paint Condition', AR: 'الهيكل الخارجي وحالة الطلاء', UR: 'باہری باڈی اور پینٹ کی حالت' } },
  { id: 2, sort: 2, name: { EN: 'Tires', AR: 'الإطارات', UR: 'ٹائر' } },
  { id: 3, sort: 3, name: { EN: 'Lights & Signals', AR: 'الأضواء والإشارات', UR: 'لائٹس اور سگنلز' } },
  { id: 4, sort: 4, name: { EN: 'Mirrors & Cameras', AR: 'المرايا والكاميرات', UR: 'شیشے اور کیمرے' } },
  { id: 5, sort: 5, name: { EN: 'Posters & Signage', AR: 'الملصقات واللوحات الإرشادية', UR: 'پوسٹرز اور سائن ایج' } },
  { id: 6, sort: 6, name: { EN: 'Doors & Emergency Exits', AR: 'الأبواب ومخارج الطوارئ', UR: 'دروازے اور ہنگامی اخراج' } },
  { id: 7, sort: 7, name: { EN: 'Wheelchair Accessibility', AR: 'إمكانية وصول الكراسي المتحركة', UR: 'وہیل چیئر تک رسائی' } },
  { id: 8, sort: 8, name: { EN: 'Mechanical & Fluids', AR: 'الميكانيكا والسوائل', UR: 'مکینیکل اور سیال' } },
  { id: 9, sort: 9, name: { EN: 'Seats & Seatbelts', AR: 'المقاعد وأحزمة الأمان', UR: 'سیٹیں اور سیٹ بیلٹس' } },
  { id: 10, sort: 10, name: { EN: 'Electrical & Wiring', AR: 'الكهرباء والأسلاك', UR: 'بجلی اور وائرنگ' } },
  { id: 11, sort: 11, name: { EN: 'Braking System', AR: 'نظام الفرامل', UR: 'بریکنگ سسٹم' } },
  { id: 12, sort: 12, name: { EN: 'Windscreen Wipers', AR: 'مساحات الزجاج الأمامي', UR: 'ونڈ اسکرین وائپرز' } },
  { id: 13, sort: 13, name: { EN: 'Air Conditioning', AR: 'نظام التكييف', UR: 'ایئر کنڈیشننگ' } },
  { id: 14, sort: 14, name: { EN: 'Electronic Displays', AR: 'الشاشات الإلكترونية', UR: 'الیکٹرانک ڈسپلے' } },
  { id: 15, sort: 15, name: { EN: 'Safety Equipment', AR: 'معدات السلامة', UR: 'حفاظتی آلات' } },
  { id: 16, sort: 16, name: { EN: 'Cleanliness', AR: 'النظافة', UR: 'صفائی' } },
  { id: 17, sort: 17, name: { EN: 'Electronic Systems', AR: 'الأنظمة الإلكترونية', UR: 'الیکٹرانک سسٹمز' } },
];

const cat = (id: number) => CATEGORIES.find((c) => c.id === id)!;

export const INITIAL_CHECKLIST_MASTER: ChecklistMasterItem[] = [
  {
    ref: '1', parentRef: null, categoryId: 1, categorySort: 1, screenSort: 1, categoryName: cat(1).name,
    text: { EN: 'Inspect the bus exterior for any damage or sharp edges.', AR: 'فحص الهيكل الخارجي للحافلة للتأكد من عدم وجود أضرار أو حواف حادة.', UR: 'بس کے بیرونی حصے کا کسی بھی نقصان یا تیز کناروں کے لیے معائنہ کریں۔' },
    isGroupHeader: false, severity: 'Medium', naAllowed: false, criticalAlert: false, integrationRoute: 'MRO_SR', active: true,
  },
  {
    ref: '2', parentRef: null, categoryId: 1, categorySort: 1, screenSort: 2, categoryName: cat(1).name,
    text: { EN: 'Check for rust, corrosion, or paint damage on the bus body.', AR: 'التحقق من وجود صدأ أو تآكل أو تلف في طلاء هيكل الحافلة.', UR: 'بس کی باڈی پر زنگ، کٹاؤ، یا پینٹ کے نقصان کی جانچ کریں۔' },
    isGroupHeader: false, severity: 'Medium', naAllowed: false, criticalAlert: false, integrationRoute: 'MRO_SR', active: true,
    clientNote: 'New item; adds category “Exterior Body & Paint Condition”.',
  },
  {
    ref: '3', parentRef: null, categoryId: 2, categorySort: 2, screenSort: 3, categoryName: cat(2).name,
    text: { EN: 'Check tire safety and correct air pressure.', AR: 'فحص سلامة الإطارات والتأكد من ضغط الهواء الصحيح.', UR: 'ٹائر کی حفاظت اور درست ہوا کا دباؤ چیک کریں۔' },
    isGroupHeader: false, severity: 'High', naAllowed: false, criticalAlert: true, integrationRoute: 'MRO_SR', active: true,
  },
  {
    ref: '3.1', parentRef: null, categoryId: 2, categorySort: 2, screenSort: 4, categoryName: cat(2).name,
    text: { EN: 'Ensure the spare tire is present in the bus.', AR: 'التأكد من وجود الإطار الاحتياطي في الحافلة.', UR: 'اس بات کو یقینی بنائیں کہ اسپیئر ٹائر بس میں موجود ہے۔' },
    isGroupHeader: false, severity: 'High', naAllowed: false, criticalAlert: true, integrationRoute: 'MRO_SR', active: true,
    clientNote: 'Independent check; 3.1 new – confirmed by ET.',
  },
  {
    ref: '3.2', parentRef: null, categoryId: 2, categorySort: 2, screenSort: 5, categoryName: cat(2).name,
    text: { EN: "Ensure the spare tire's condition and air pressure are proper.", AR: 'التأكد من سلامة الإطار الاحتياطي وضغط الهواء فيه.', UR: 'اس بات کو یقینی بنائیں کہ اسپیئر ٹائر کی حالت اور ہوا کا دباؤ درست ہے۔' },
    isGroupHeader: false, severity: 'High', naAllowed: false, criticalAlert: true, integrationRoute: 'MRO_SR', active: true,
    clientNote: 'Independent check; 3.2 new – confirmed by ET.',
  },
  {
    ref: '4', parentRef: null, categoryId: 3, categorySort: 3, screenSort: 6, categoryName: cat(3).name,
    text: { EN: 'Test all exterior lights and signals, and ensure glass is intact.', AR: 'اختبار جميع الأضواء والإشارات الخارجية والتأكد من سلامة الزجاج.', UR: 'تمام بیرونی لائٹس اور سگنلز کی جانچ کریں، اور یقینی بنائیں کہ شیشہ سلامت ہے۔' },
    isGroupHeader: false, severity: 'High', naAllowed: false, criticalAlert: false, integrationRoute: 'MRO_SR', active: true,
  },
  {
    ref: '5', parentRef: null, categoryId: 4, categorySort: 4, screenSort: 7, categoryName: cat(4).name,
    text: { EN: 'Clean and adjust all mirrors for a clear field of view.', AR: 'تنظيف وضبط جميع المرايا لتوفير مجال رؤية واضح.', UR: 'واضح نظر کے لیے تمام شیشوں کو صاف اور ایڈجسٹ کریں۔' },
    isGroupHeader: false, severity: 'Medium', naAllowed: false, criticalAlert: false, integrationRoute: 'MRO_SR', active: true,
  },
  {
    ref: '6', parentRef: null, categoryId: 4, categorySort: 4, screenSort: 8, categoryName: cat(4).name,
    text: { EN: 'Test the rear camera and the reverse backup horn.', AR: 'اختبار الكاميرا الخلفية وصافرة الرجوع للخلف.', UR: 'ریئر کیمرہ اور ریورس بیک اپ ہارن کی جانچ کریں۔' },
    isGroupHeader: false, severity: 'Medium', naAllowed: true, criticalAlert: false, integrationRoute: 'SF_CASE', active: true,
    clientNote: 'N/A for bus types not fitted with a rear surveillance camera.',
  },
  {
    ref: '7', parentRef: null, categoryId: 5, categorySort: 5, screenSort: 9, categoryName: cat(5).name,
    text: { EN: 'Verify all required internal and external posters are clear, clean, and visible.', AR: 'التحقق من أن جميع الملصقات الداخلية والخارجية المطلوبة واضحة ونظيفة ومرئية.', UR: 'تصدیق کریں کہ تمام ضروری اندرونی اور بیرونی پوسٹرز واضح، صاف اور نمایاں ہیں۔' },
    isGroupHeader: false, severity: 'Low', naAllowed: false, criticalAlert: false, integrationRoute: 'SF_CASE', active: true,
  },
  {
    ref: '8', parentRef: null, categoryId: 6, categorySort: 6, screenSort: 10, categoryName: cat(6).name,
    text: { EN: 'Test the bus door mechanism and ensure full driver control.', AR: 'اختبار آلية باب الحافلة والتأكد من تحكم السائق الكامل بها.', UR: 'بس کے دروازے کے میکانزم کی جانچ کریں اور ڈرائیور کے مکمل کنٹرول کو یقینی بنائیں۔' },
    isGroupHeader: false, severity: 'High', naAllowed: false, criticalAlert: true, integrationRoute: 'MRO_SR', active: true,
  },
  {
    ref: '9', parentRef: null, categoryId: 6, categorySort: 6, screenSort: 11, categoryName: cat(6).name,
    text: { EN: 'Ensure emergency doors close securely and the stop sign arm functions.', AR: 'التأكد من إغلاق أبواب الطوارئ بإحكام وعمل ذراع إشارة التوقف.', UR: 'یقینی بنائیں کہ ہنگامی دروازے محفوظ طریقے سے بند ہوں اور اسٹاپ سائن آرم کام کرے۔' },
    isGroupHeader: false, severity: 'High', naAllowed: false, criticalAlert: true, integrationRoute: 'MRO_SR', active: true,
  },
  {
    ref: '10', parentRef: null, categoryId: 6, categorySort: 6, screenSort: 12, categoryName: cat(6).name,
    text: { EN: 'Check the automatic boarding step at the main door (applicable to certain buses only).', AR: 'فحص درجة الصعود التلقائية عند الباب الرئيسي (ينطبق على حافلات معينة فقط).', UR: 'مرکزی دروازے پر خودکار بورڈنگ اسٹیپ چیک کریں (صرف مخصوص بسوں پر لاگو)۔' },
    isGroupHeader: false, severity: 'Medium', naAllowed: true, criticalAlert: false, integrationRoute: 'MRO_SR', active: true,
    clientNote: 'N/A for buses without an automatic step. Moved next to Doors.',
  },
  {
    ref: '11', parentRef: null, categoryId: 7, categorySort: 7, screenSort: 13, categoryName: cat(7).name,
    text: { EN: 'Test the wheelchair lift mechanism and its securement belts.', AR: 'اختبار آلية رافعة الكراسي المتحركة وأحزمة تثبيتها.', UR: 'وہیل چیئر لفٹ میکانزم اور اس کے حفاظتی بیلٹس کی جانچ کریں۔' },
    isGroupHeader: false, severity: 'High', naAllowed: true, criticalAlert: true, integrationRoute: 'MRO_SR', active: true,
    clientNote: 'N/A for buses not equipped with a wheelchair lift.',
  },
  {
    ref: '12', parentRef: null, categoryId: 8, categorySort: 8, screenSort: 14, categoryName: cat(8).name,
    text: { EN: 'Check all bus fluid levels (detailed below).', AR: 'فحص مستويات جميع السوائل في الحافلة (مفصلة أدناه).', UR: 'بس کے تمام سیال کی سطح چیک کریں (ذیل میں تفصیل)۔' },
    isGroupHeader: true, severity: null, naAllowed: false, criticalAlert: false, integrationRoute: 'MRO_SR', active: true,
    clientNote: 'Group header; opens 5-sub-check fail picker.',
  },
  {
    ref: '12.1', parentRef: '12', categoryId: 8, categorySort: 8, screenSort: 14, categoryName: cat(8).name,
    text: { EN: 'Engine oil', AR: 'زيت المحرك', UR: 'انجن آئل' },
    isGroupHeader: false, severity: 'Medium', naAllowed: false, criticalAlert: false, integrationRoute: 'MRO_SR', active: true,
  },
  {
    ref: '12.2', parentRef: '12', categoryId: 8, categorySort: 8, screenSort: 14, categoryName: cat(8).name,
    text: { EN: 'Power steering fluid', AR: 'سائل التوجيه المعزز', UR: 'پاور اسٹیئرنگ فلوئڈ' },
    isGroupHeader: false, severity: 'Medium', naAllowed: false, criticalAlert: false, integrationRoute: 'MRO_SR', active: true,
  },
  {
    ref: '12.3', parentRef: '12', categoryId: 8, categorySort: 8, screenSort: 14, categoryName: cat(8).name,
    text: { EN: 'Clutch fluid', AR: 'سائل القابض (الكلتش)', UR: 'کلچ فلوئڈ' },
    isGroupHeader: false, severity: 'Medium', naAllowed: false, criticalAlert: false, integrationRoute: 'MRO_SR', active: true,
  },
  {
    ref: '12.4', parentRef: '12', categoryId: 8, categorySort: 8, screenSort: 14, categoryName: cat(8).name,
    text: { EN: 'Brake fluid', AR: 'سائل الفرامل', UR: 'بریک فلوئڈ' },
    isGroupHeader: false, severity: 'High', naAllowed: false, criticalAlert: true, integrationRoute: 'MRO_SR', active: true,
    clientNote: 'Selecting this sub-item escalates the check to Critical.',
  },
  {
    ref: '12.5', parentRef: '12', categoryId: 8, categorySort: 8, screenSort: 14, categoryName: cat(8).name,
    text: { EN: 'Coolant', AR: 'سائل التبريد', UR: 'کولنٹ' },
    isGroupHeader: false, severity: 'Medium', naAllowed: false, criticalAlert: false, integrationRoute: 'MRO_SR', active: true,
  },
  {
    ref: '13', parentRef: null, categoryId: 8, categorySort: 8, screenSort: 15, categoryName: cat(8).name,
    text: { EN: 'Check under the bus for any air or fluid leaks.', AR: 'فحص أسفل الحافلة للتأكد من عدم وجود تسرب للهواء أو السوائل.', UR: 'بس کے نیچے ہوا یا سیال کے کسی بھی رساؤ کے لیے چیک کریں۔' },
    isGroupHeader: false, severity: 'High', naAllowed: false, criticalAlert: true, integrationRoute: 'MRO_SR', active: true,
  },
  {
    ref: '14', parentRef: null, categoryId: 8, categorySort: 8, screenSort: 16, categoryName: cat(8).name,
    text: { EN: 'Ensure there is no heavy or unusual exhaust smoke from the engine.', AR: 'التأكد من عدم وجود دخان عادم كثيف أو غير طبيعي من المحرك.', UR: 'یقینی بنائیں کہ انجن سے کوئی بھاری یا غیر معمولی دھواں نہیں نکل رہا۔' },
    isGroupHeader: false, severity: 'Medium', naAllowed: false, criticalAlert: false, integrationRoute: 'MRO_SR', active: true,
  },
  {
    ref: '15', parentRef: null, categoryId: 8, categorySort: 8, screenSort: 17, categoryName: cat(8).name,
    text: { EN: 'Listen to the engine to ensure there is no unusual noise.', AR: 'الاستماع إلى المحرك للتأكد من عدم وجود أصوات غير طبيعية.', UR: 'انجن کی آواز سنیں تاکہ یقینی بنایا جا سکے کہ کوئی غیر معمولی شور نہیں ہے۔' },
    isGroupHeader: false, severity: 'Medium', naAllowed: false, criticalAlert: false, integrationRoute: 'MRO_SR', active: true,
  },
  {
    ref: '16', parentRef: null, categoryId: 9, categorySort: 9, screenSort: 18, categoryName: cat(9).name,
    text: { EN: 'Inspect driver and passenger seats for safety and stability.', AR: 'فحص مقاعد السائق والركاب للتأكد من سلامتها وثباتها.', UR: 'حفاظت اور مضبوطی کے لیے ڈرائیور اور مسافروں کی سیٹوں کا معائنہ کریں۔' },
    isGroupHeader: false, severity: 'High', naAllowed: false, criticalAlert: false, integrationRoute: 'MRO_SR', active: true,
  },
  {
    ref: '17', parentRef: null, categoryId: 9, categorySort: 9, screenSort: 19, categoryName: cat(9).name,
    text: { EN: 'Verify seatbelt safety across all seating positions (detailed below).', AR: 'التحقق من سلامة أحزمة الأمان في جميع المقاعد (مفصلة أدناه).', UR: 'تمام نشستوں پر سیٹ بیلٹ کی حفاظت کی تصدیق کریں (ذیل میں تفصیل)۔' },
    isGroupHeader: true, severity: null, naAllowed: false, criticalAlert: false, integrationRoute: 'SF_CASE', active: true,
    clientNote: 'Merged items into one point with 6 sub-checks. Confirmed Medium by ET (Oct 2026).',
  },
  {
    ref: '17.1', parentRef: '17', categoryId: 9, categorySort: 9, screenSort: 19, categoryName: cat(9).name,
    text: { EN: 'Extends and retracts smoothly', AR: 'يمتد وينسحب بسلاسة', UR: 'آسانی سے کھنچتا اور واپس جاتا ہے' },
    isGroupHeader: false, severity: 'Medium', naAllowed: false, criticalAlert: false, integrationRoute: 'SF_CASE', active: true,
  },
  {
    ref: '17.2', parentRef: '17', categoryId: 9, categorySort: 9, screenSort: 19, categoryName: cat(9).name,
    text: { EN: 'Latches and locks securely', AR: 'يغلق ويثبت بإحكام', UR: 'محفوظ طریقے سے بند اور لاک ہوتا ہے' },
    isGroupHeader: false, severity: 'Medium', naAllowed: false, criticalAlert: false, integrationRoute: 'SF_CASE', active: true,
  },
  {
    ref: '17.3', parentRef: '17', categoryId: 9, categorySort: 9, screenSort: 19, categoryName: cat(9).name,
    text: { EN: 'Emergency cutter present', AR: 'توفر قاطع الطوارئ', UR: 'ہنگامی کٹر موجود ہے' },
    isGroupHeader: false, severity: 'Medium', naAllowed: false, criticalAlert: false, integrationRoute: 'SF_CASE', active: true,
  },
  {
    ref: '17.4', parentRef: '17', categoryId: 9, categorySort: 9, screenSort: 19, categoryName: cat(9).name,
    text: { EN: 'Tongue and buckle free of deformation or cracks', AR: 'اللسان والإبزيم خاليان من التشوه أو الشقوق', UR: 'ٹنگ اور بکل کسی خرابی یا دراڑ سے پاک ہیں' },
    isGroupHeader: false, severity: 'Medium', naAllowed: false, criticalAlert: false, integrationRoute: 'SF_CASE', active: true,
  },
  {
    ref: '17.5', parentRef: '17', categoryId: 9, categorySort: 9, screenSort: 19, categoryName: cat(9).name,
    text: { EN: 'No cuts, burns, or fraying when pulled', AR: 'لا توجد قطوع أو حروق أو اهتراء عند السحب', UR: 'کھینچنے پر کوئی کٹ، جلنے یا ریشے اترنے کا نشان نہیں' },
    isGroupHeader: false, severity: 'Medium', naAllowed: false, criticalAlert: false, integrationRoute: 'SF_CASE', active: true,
  },
  {
    ref: '17.6', parentRef: '17', categoryId: 9, categorySort: 9, screenSort: 19, categoryName: cat(9).name,
    text: { EN: 'Anchor points securely fastened to the bus', AR: 'نقاط التثبيت مربوطة بإحكام بالحافلة', UR: 'اینکر پوائنٹس بس کے ساتھ مضبوطی سے جڑے ہوئے ہیں' },
    isGroupHeader: false, severity: 'Medium', naAllowed: false, criticalAlert: false, integrationRoute: 'SF_CASE', active: true,
  },
  {
    ref: '18', parentRef: null, categoryId: 10, categorySort: 10, screenSort: 20, categoryName: cat(10).name,
    text: { EN: 'Ensure electrical wires under the steering column are fully covered.', AR: 'التأكد من تغطية الأسلاك الكهربائية أسفل عمود المقود بالكامل.', UR: 'یقینی بنائیں کہ اسٹیئرنگ کالم کے نیچے بجلی کے تار مکمل طور پر ڈھکے ہوئے ہیں۔' },
    isGroupHeader: false, severity: 'Medium', naAllowed: false, criticalAlert: false, integrationRoute: 'MRO_SR', active: true,
  },
  {
    ref: '19', parentRef: null, categoryId: 11, categorySort: 11, screenSort: 21, categoryName: cat(11).name,
    text: { EN: 'Press the brake pedal to check its responsiveness.', AR: 'الضغط على دواسة الفرامل للتحقق من استجابتها.', UR: 'بریک پیڈل کو دبا کر اس کی فعالیت کی جانچ کریں۔' },
    isGroupHeader: false, severity: 'High', naAllowed: false, criticalAlert: true, integrationRoute: 'MRO_SR', active: true,
  },
  {
    ref: '20', parentRef: null, categoryId: 12, categorySort: 12, screenSort: 22, categoryName: cat(12).name,
    text: { EN: 'Test windscreen wipers and ensure washer fluid is filled.', AR: 'اختبار مساحات الزجاج الأمامي والتأكد من امتلاء سائل الغسيل.', UR: 'ونڈ اسکرین وائپرز کی جانچ کریں اور یقینی بنائیں کہ واشر فلوئڈ بھرا ہوا ہے۔' },
    isGroupHeader: false, severity: 'Medium', naAllowed: false, criticalAlert: false, integrationRoute: 'MRO_SR', active: true,
  },
  {
    ref: '21', parentRef: null, categoryId: 13, categorySort: 13, screenSort: 23, categoryName: cat(13).name,
    text: { EN: 'Test the air-conditioning system to ensure it cools properly, with a cabin temperature below 24°C.', AR: 'اختبار نظام التكييف للتأكد من تبريده بشكل صحيح، مع درجة حرارة مقصورة أقل من 24 درجة مئوية.', UR: 'ایئر کنڈیشننگ سسٹم کی جانچ کریں تاکہ یقینی ہو کہ کیبن کا درجہ حرارت 24°C سے کم رہتا ہے۔' },
    isGroupHeader: false, severity: 'Low', naAllowed: false, criticalAlert: false, integrationRoute: 'MRO_SR', active: true,
  },
  {
    ref: '22', parentRef: null, categoryId: 14, categorySort: 14, screenSort: 24, categoryName: cat(14).name,
    text: { EN: 'Ensure the main LCD screen in front of the driver displays correctly.', AR: 'التأكد من أن شاشة LCD الرئيسية أمام السائق تعرض البيانات بشكل صحيح.', UR: 'یقینی بنائیں کہ ڈرائیور کے سامنے والی مرکزی LCD اسکرین درست کام کر رہی ہے۔' },
    isGroupHeader: false, severity: 'Low', naAllowed: true, criticalAlert: false, integrationRoute: 'SF_CASE', active: true,
    clientNote: 'N/A for buses not fitted with an LCD screen.',
  },
  {
    ref: '23', parentRef: null, categoryId: 14, categorySort: 14, screenSort: 25, categoryName: cat(14).name,
    text: { EN: 'Ensure the external route display board (E-board) is working.', AR: 'التأكد من عمل لوحة عرض المسار الخارجية الإلكترونية (E-board).', UR: 'یقینی بنائیں کہ بیرونی روٹ ڈسپلے بورڈ (E-board) کام کر رہا ہے۔' },
    isGroupHeader: false, severity: 'Low', naAllowed: true, criticalAlert: false, integrationRoute: 'MRO_SR', active: true,
    clientNote: 'N/A for buses not fitted with a route E-board.',
  },
  {
    ref: '24', parentRef: null, categoryId: 15, categorySort: 15, screenSort: 26, categoryName: cat(15).name,
    text: { EN: 'Verify two fire extinguishers are present, charged, and accessible.', AR: 'التحقق من وجود طفايتي حريق مشحونتين وسهلتي الوصول إليهما.', UR: 'تصدیق کریں کہ آگ بجھانے والے دو آلات موجود، چارج شدہ، اور قابل رسائی ہیں۔' },
    isGroupHeader: false, severity: 'High', naAllowed: false, criticalAlert: false, integrationRoute: 'SF_CASE', active: true,
  },
  {
    ref: '25', parentRef: null, categoryId: 15, categorySort: 15, screenSort: 27, categoryName: cat(15).name,
    text: { EN: 'Ensure the first aid kit is fully stocked and meets all requirements.', AR: 'التأكد من أن حقيبة الإسعافات الأولية مكتملة التجهيز وتفي بجميع المتطلبات.', UR: 'یقینی بنائیں کہ فرسٹ ایڈ کٹ مکمل طور پر بھری ہوئی ہے اور تمام تقاضے پورے کرتی ہے۔' },
    isGroupHeader: false, severity: 'High', naAllowed: false, criticalAlert: false, integrationRoute: 'SF_CASE', active: true,
  },
  {
    ref: '26', parentRef: null, categoryId: 15, categorySort: 15, screenSort: 28, categoryName: cat(15).name,
    text: { EN: 'Verify 4 to 6 emergency hammers are mounted and accessible.', AR: 'التحقق من تثبيت 4 إلى 6 مطارق طوارئ وسهولة الوصول إليها.', UR: 'تصدیق کریں کہ 4 سے 6 ایمرجنسی ہتھوڑے نصب اور قابل رسائی ہیں۔' },
    isGroupHeader: false, severity: 'High', naAllowed: false, criticalAlert: false, integrationRoute: 'SF_CASE', active: true,
    clientNote: 'Count is configurable by bus type/size (Section 4.4 / SCR-ADM-002).',
  },
  {
    ref: '27', parentRef: null, categoryId: 16, categorySort: 16, screenSort: 29, categoryName: cat(16).name,
    text: { EN: 'Ensure the bus interior and exterior are clean and free of debris.', AR: 'التأكد من نظافة الحافلة من الداخل والخارج وخلوها من المخلفات.', UR: 'یقینی بنائیں کہ بس کا اندرونی اور بیرونی حصہ صاف اور ملبے سے پاک ہے۔' },
    isGroupHeader: false, severity: 'Low', naAllowed: false, criticalAlert: false, integrationRoute: 'NONE', active: true,
    clientNote: 'Route: None (audit only).',
  },
  {
    ref: '28', parentRef: null, categoryId: 17, categorySort: 17, screenSort: 30, categoryName: cat(17).name,
    text: { EN: 'Ensure the empty bus alert and movement sensor are working.', AR: 'التأكد من عمل تنبيه الحافلة الفارغة ومستشعر الحركة.', UR: 'یقینی بنائیں کہ خالی بس الرٹ اور موومنٹ سینسر کام کر رہے ہیں۔' },
    isGroupHeader: false, severity: 'High', naAllowed: true, criticalAlert: false, integrationRoute: 'SF_CASE', active: true,
  },
  {
    ref: '29', parentRef: null, categoryId: 17, categorySort: 17, screenSort: 31, categoryName: cat(17).name,
    text: { EN: 'Ensure the emergency button is functional.', AR: 'التأكد من أن زر الطوارئ يعمل بشكل صحيح.', UR: 'یقینی بنائیں کہ ایمرجنسی بٹن فعال ہے۔' },
    isGroupHeader: false, severity: 'High', naAllowed: true, criticalAlert: false, integrationRoute: 'SF_CASE', active: true,
  },
  {
    ref: '30', parentRef: null, categoryId: 17, categorySort: 17, screenSort: 32, categoryName: cat(17).name,
    text: { EN: 'Ensure the thermometer is present and working inside the bus.', AR: 'التأكد من وجود ميزان الحرارة وعمله داخل الحافلة.', UR: 'یقینی بنائیں کہ بس کے اندر تھرمامیٹر موجود ہے اور کام کر رہا ہے۔' },
    isGroupHeader: false, severity: 'High', naAllowed: true, criticalAlert: false, integrationRoute: 'SF_CASE', active: true,
  },
  {
    ref: '31', parentRef: null, categoryId: 17, categorySort: 17, screenSort: 33, categoryName: cat(17).name,
    text: { EN: 'Ensure the motion detector is working.', AR: 'التأكد من عمل كاشف الحركة.', UR: 'یقینی بنائیں کہ موشن ڈیٹیکٹر کام کر رہا ہے۔' },
    isGroupHeader: false, severity: 'High', naAllowed: true, criticalAlert: false, integrationRoute: 'SF_CASE', active: true,
  },
  {
    ref: '32', parentRef: null, categoryId: 17, categorySort: 17, screenSort: 34, categoryName: cat(17).name,
    text: { EN: 'Ensure 4 external cameras are visible on the monitoring screen.', AR: 'التأكد من ظهور 4 كاميرات خارجية على شاشة المراقبة.', UR: 'یقینی بنائیں کہ مانیٹرنگ اسکرین پر 4 بیرونی کیمرے نظر آ رہے ہیں۔' },
    isGroupHeader: false, severity: 'Medium', naAllowed: true, criticalAlert: false, integrationRoute: 'SF_CASE', active: true,
  },
  {
    ref: '33', parentRef: null, categoryId: 17, categorySort: 17, screenSort: 35, categoryName: cat(17).name,
    text: { EN: 'Ensure the main storage device of the MDVR is working.', AR: 'التأكد من عمل وحدة التخزين الرئيسية لجهاز تسجيل الفيديو (MDVR).', UR: 'یقینی بنائیں کہ MDVR کا مرکزی اسٹوریج ڈیوائس کام کر رہا ہے۔' },
    isGroupHeader: false, severity: 'High', naAllowed: true, criticalAlert: false, integrationRoute: 'SF_CASE', active: true,
  },
];

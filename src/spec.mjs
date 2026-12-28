// The language, as data. The docs page and its tests are built from this file,
// so a keyword that is not here is a keyword the docs do not know about.

export const GROUPS = [
  { id: 'basics', title: 'الأساسيات', blurb: 'متغيرات، طباعة، شروط، حلقات، دوال، وأرقام جاهزة — الكود العادي اللي بيشتغل في الترمينال وفي الصفحة.' },
  { id: 'page', title: 'الصفحة والعناصر', blurb: 'بلوك page وكل العناصر اللي بتتكتب تحته: عناوين، نصوص، زراير، كروت، صور، لينكات.' },
  { id: 'style', title: 'الستايل', blurb: 'خصائص بتتكتب جنب العنصر في نفس الأمر، أو تحت page للصفحة كلها.' },
  { id: 'events', title: 'الأحداث والحركة', blurb: 'اللي يحصل لما حد يدوس: on click، on send، set، show، hide، go.' },
  { id: 'forms', title: 'الفورم', blurb: 'form وinput وselect وsend، وقراءة اللي المستخدم كتبه بـ field.' },
  { id: 'data', title: 'القوايم والبيانات', blurb: 'قوايم بتتحفظ في المتصفح: list وadd to وtotal، وبحث وتعديل ومسح.' },
  { id: 'app', title: 'التثبيت والتطبيق', blurb: 'أمر واحد يخلي الصفحة تطبيق يتثبت على الموبايل والكمبيوتر.' },
  { id: 'store', title: 'ملف المحل', blurb: 'طريقة تانية لكتابة الملف: توصف محل بأسعاره، والكمبايلر يطلع صفحة محل كاملة بالسلة وأوردر واتساب.' },
];

const BASICS = [
  {
    id: 'let',
    group: 'basics',
    name: 'let',
    syntax: 'let price = 175',
    what: 'بيعمل متغير ويحط فيه قيمة، وتقدر تغيّر القيمة بعد كده بأمر عادي زي price = 200.',
    example: `let price = 175
let qty = 2
print price * qty`,
  },
  {
    id: 'print',
    group: 'basics',
    name: 'print',
    syntax: 'print "المجموع " + total',
    what: 'بيطبع قيمة: في الترمينال على الشاشة، وجوه الصفحة في عنصر output.',
    example: `let name = "محمد"
print "أهلاً " + name
print 2 + 3`,
  },
  {
    id: 'if',
    group: 'basics',
    name: 'if',
    syntax: 'if price > 100',
    what: 'بينفّذ السطور اللي تحته (متزوّغة) لو الشرط صح، ويسيبها لو غلط.',
    example: `let bill = 250
if bill > 200
  print "فاتورة كبيرة"
print "خلصنا"`,
  },
  {
    id: 'else-if',
    group: 'basics',
    name: 'else if',
    syntax: 'else if price > 50',
    what: 'شرط تاني بيتجرب لو اللي قبله فشل، وينفع تكرره كذا مرة.',
    example: `let score = 75
if score >= 90
  print "ممتاز"
else if score >= 70
  print "كويس"
else
  print "محتاج تحسين"`,
  },
  {
    id: 'else',
    group: 'basics',
    name: 'else',
    syntax: 'else',
    what: 'السطور اللي بتتنفذ لو كل الشروط اللي فوق فشلت.',
    example: `let age = 15
if age >= 18
  print "كبير"
else
  print "لسه صغير"`,
  },
  {
    id: 'repeat',
    group: 'basics',
    name: 'repeat',
    syntax: 'repeat 3',
    what: 'بيكرر السطور اللي تحته عدد مرات محدد.',
    example: `repeat 3
  print "أهلاً"`,
  },
  {
    id: 'while',
    group: 'basics',
    name: 'while',
    syntax: 'while total < 100',
    what: 'بيكرر السطور اللي تحته طول ما الشرط صح.',
    example: `let n = 1
while n <= 5
  print n
  n = n + 1`,
  },
  {
    id: 'break',
    group: 'basics',
    name: 'break',
    syntax: 'break',
    what: 'بيخرج من الحلقة على طول ويكمّل اللي بعدها.',
    example: `let n = 1
while true
  print n
  if n == 3
    break
  n = n + 1`,
  },
  {
    id: 'function',
    group: 'basics',
    name: 'function',
    syntax: 'function tax(amount)',
    what: 'بيعمل دالة بتاخد قيم بين قوسين وترجّع قيمة بأمر return، وتناديها بالاسم.',
    example: `function tax(amount)
  return round(amount * 0.14)

print tax(250)`,
  },
  {
    id: 'return',
    group: 'basics',
    name: 'return',
    syntax: 'return amount * 2',
    what: 'بيرجّع قيمة من الدالة ويكمّل من مكان النداء.',
    example: `function double(n)
  return n * 2

print double(21)`,
  },
  {
    id: 'comment',
    group: 'basics',
    name: '#',
    syntax: '# ده تعليق',
    what: 'أي أمر يبدأ بـ # الكمبايلر بيتجاهله، ومفيد تشرح بيه الكود.',
    example: `# سعر الفطير
let price = 175
print price`,
  },
  {
    id: 'operators',
    group: 'basics',
    name: '+ - * / %',
    syntax: 'let total = price * qty + 5',
    what: 'العمليات الحسابية، والمقارنة بـ == و!= و> و< و>= و<=، والربط بـ and وor وnot.',
    example: `let a = 10
let b = 3
print a + b
print a % b
print a > b and b > 0
print not (a == b)`,
  },
  {
    id: 'list-literal',
    group: 'basics',
    name: '[ ]',
    syntax: 'let items = ["أ", "ب", "ج"]',
    what: 'قايمة قيم، وتوصل لأي واحد منها برقمه items[0]، وعددهم بـ length(items).',
    example: `let items = ["قهوة", "شاي", "عصير"]
print items[0]
print length(items)
let i = 0
while i < length(items)
  print items[i]
  i = i + 1`,
  },
  {
    id: 'ask',
    group: 'basics',
    name: 'ask',
    syntax: 'let name = ask("اسمك إيه؟")',
    what: 'بيسأل المستخدم ويستنى إجابته، وبيرجّع الإجابة كنص.',
    example: `let name = ask("اسمك إيه؟ ")
print "أهلاً " + name`,
  },
  {
    id: 'number',
    group: 'basics',
    name: 'number',
    syntax: 'number("12.5")',
    what: 'بيحوّل نص لرقم، وبيقبل الأرقام العربية (٤٢) — ولو مش رقم بيقولك بخطأ واضح.',
    example: `let a = number("12.5")
let b = number("٤٢")
print a + b`,
  },
  {
    id: 'text-fn',
    group: 'basics',
    name: 'text',
    syntax: 'text(175)',
    what: 'بيحوّل أي قيمة لنص عشان تلزقها في كلام.',
    example: `let price = 175
print "السعر: " + text(price) + " جنيه"`,
  },
  {
    id: 'length',
    group: 'basics',
    name: 'length',
    syntax: 'length("مرحبا")',
    what: 'بيرجّع عدد حروف النص أو عدد عناصر القايمة.',
    example: `print length("مرحبا")
print length([1, 2, 3])`,
  },
  {
    id: 'round',
    group: 'basics',
    name: 'round',
    syntax: 'round(12.6)',
    what: 'بيقرّب الرقم لأقرب عدد صحيح.',
    example: `print round(12.4)
print round(12.6)`,
  },
  {
    id: 'abs',
    group: 'basics',
    name: 'abs',
    syntax: 'abs(-5)',
    what: 'بيرجّع الرقم من غير إشارة سالبة.',
    example: `print abs(-5)
print abs(3)`,
  },
  {
    id: 'sqrt',
    group: 'basics',
    name: 'sqrt',
    syntax: 'sqrt(81)',
    what: 'بيرجّع الجزر التربيعي للرقم.',
    example: `print sqrt(81)`,
  },
  {
    id: 'max-min',
    group: 'basics',
    name: 'max / min',
    syntax: 'max(10, 4)',
    what: 'الأكبر أو الأصغر بين رقمين.',
    example: `print max(10, 4)
print min(10, 4)`,
  },
  {
    id: 'random',
    group: 'basics',
    name: 'random',
    syntax: 'random(1, 10)',
    what: 'رقم عشوائي صحيح بين الرقمين.',
    example: `let dice = random(1, 6)
print "الزهر رمى " + dice`,
  },
];

const PAGE = [
  {
    id: 'page',
    group: 'page',
    name: 'page',
    covers: ['file'],
    syntax: 'page "اسم الصفحة" file "products.html"',
    what: 'أول أمر في كل صفحة: بيحدد اسمها وكل العناصر بتتكتب تحته متزوّغة؛ الملف الأول index.html وباقي الصفحات بتاخد file وبتطلع ملف HTML لوحدها.',
    example: `page "الرئيسية"
  header
    title "متجر النور" size 32
  link "products.html" text "المنتجات"

page "المنتجات" file "products.html"
  header
    title "منتجاتنا" size 28
  link "index.html" text "رجوع"`,
  },
  {
    id: 'header',
    group: 'page',
    name: 'header',
    syntax: 'header',
    what: 'أعلى الصفحة: بيتشيل العنوان والنص والزرار اللي تحت بعض.',
    example: `page "متجري"
  header
    title "متجر النور" size 34
    text "أحسن منتجات بأحسن سعر" size 15`,
  },
  {
    id: 'section',
    group: 'page',
    name: 'section',
    syntax: 'section "اسم القسم"',
    what: 'قسم بعنوان، بيتشيل عناصر جواه — زي «المنتجات» أو «الحجوزات».',
    example: `page "متجري"
  section "المنتجات"
    item "زيت زيتون" 120
    item "عسل" 250`,
  },
  {
    id: 'row',
    group: 'page',
    name: 'row',
    syntax: 'row',
    what: 'بيحط العناصر اللي جواه جنب بعض في صف واحد.',
    example: `page "أرقام"
  row
    card "١٢" text "طلب"
    card "٤٨" text "عميل"`,
  },
  {
    id: 'column',
    group: 'page',
    name: 'column',
    syntax: 'column',
    what: 'عمود جوه row، بيشيل عناصر تحت بعض.',
    example: `page "أرقام"
  row
    column
      title "١٢" size 28
      text "طلب"
    column
      title "٤٨" size 28
      text "عميل"`,
  },
  {
    id: 'title',
    group: 'page',
    name: 'title',
    syntax: 'title "نص العنوان" size 34',
    what: 'عنوان كبير، وبياخد خصائص ستايل زي size وcolor.',
    example: `page "عنوان"
  title "مصاريفي" size 36 color "#1F3D2B"`,
  },
  {
    id: 'text',
    group: 'page',
    name: 'text',
    syntax: 'text "نص عادي"',
    what: 'صف نص عادي، بيتقرأ زي ما هو.',
    example: `page "نص"
  text "الحجز بيتأكد بمكالمة قبل المعاد بيوم" size 14`,
  },
  {
    id: 'button',
    group: 'page',
    name: 'button',
    syntax: 'button "اطلب" whatsapp "01034409133"',
    what: 'زرار؛ بيفتح واتساب لو حطيت whatsapp، وبيتنادي عليه بـ on click لو مش واتساب.',
    example: `page "تواصل"
  button "كلّمنا واتساب" whatsapp "01034409133"`,
  },
  {
    id: 'card',
    group: 'page',
    name: 'card',
    syntax: 'card "١٢٣" text "طلب"',
    what: 'كارت فيه رقم كبير وتحته وصف صغير — للأرقام المهمة.',
    example: `page "لوحة"
  row
    card "١٢٣" text "طلب الشهر"
    card "٩٨٠" text "جنيه مبيعات"`,
  },
  {
    id: 'image',
    group: 'page',
    name: 'image',
    covers: ['alt'],
    syntax: 'image "https://example.com/photo.jpg" alt "وصف"',
    what: 'صورة من لينك، وبتتحمّل على طول (lazy).',
    example: `page "صور"
  image "https://picsum.photos/600/300" alt "صورة تجريبية" radius 16`,
  },
  {
    id: 'link',
    group: 'page',
    name: 'link',
    syntax: 'link "https://wa.me/201000000000" text "كلّمنا"',
    what: 'لينك بيفتح صفحة تانية، والنص اللي بيتعرض بتحدده بـ text.',
    example: `page "لينكات"
  link "https://wa.me/201000000000" text "واتساب"
  link "https://satr-lang.surge.sh" text "الموقع"`,
  },
  {
    id: 'divider',
    group: 'page',
    name: 'divider',
    syntax: 'divider',
    what: 'خط فاصل رفيع بين الأقسام.',
    example: `page "فاصل"
  text "قبل"
  divider
  text "بعد"`,
  },
  {
    id: 'spacer',
    group: 'page',
    name: 'spacer',
    syntax: 'spacer size 24',
    what: 'مسافة فاضية بارتفاع تحدده بـ size.',
    example: `page "مسافات"
  text "فوق"
  spacer size 40
  text "تحت"`,
  },
  {
    id: 'item',
    group: 'page',
    name: 'item',
    syntax: 'item "اسم الصنف" 175 format "arabic"',
    what: 'صف صنف بسعره، والاسم على جنب والسعر على الجنب التاني؛ و format "arabic" بيطلع السعر بأرقام عربية.',
    example: `page "منيو"
  section "المشروبات"
    item "شاي" 15 format "arabic"
    item "قهوة" 30 format "arabic"`,
  },
  {
    id: 'output',
    group: 'page',
    name: 'output',
    syntax: 'output',
    what: 'صندوق بيتكتب فيه اللي بيطلع من print — من غيره الطباعة بتبقى في شريط تحت الصفحة.',
    example: `page "حاسبة"
  form "الحساب"
    input "الكمية" name "qty" type "number" required
    send "احسب"
  output

on send "احسب"
  print "الكمية: " + field "qty"`,
  },
];

const STYLE = [
  { id: 'style-size', group: 'style', name: 'size', syntax: 'size 34', what: 'حجم الخط بالبكسل.', example: `page "خطوط"\n  title "كبير" size 40\n  text "صغير" size 13` },
  { id: 'style-color', group: 'style', name: 'color', syntax: 'color "#B4470C"', what: 'لون النص — كود لون أو اسم زي red.', example: `page "ألوان"\n  title "أحمر" color "#B4470C"\n  text "رمادي" color "gray"` },
  { id: 'style-background', group: 'style', name: 'background', syntax: 'background "#FFF8EF"', what: 'لون الخلفية للعنصر، أو للصفحة كلها لو تحت page.', example: `page "خلفية"\n  background "#FFF8EF"\n  section "قسم"\n    background "#FFFFFF"\n    text "جوه القسم"` },
  { id: 'style-weight', group: 'style', name: 'weight', syntax: 'weight 700', what: 'تخن النص (400 عادي، 700 عريض).', example: `page "تخن"\n  text "عادي" weight 400\n  text "عريض" weight 700` },
  { id: 'style-align', group: 'style', name: 'align', syntax: 'align "center"', what: 'محاذاة النص: right أو left أو center.', example: `page "محاذاة"\n  text "في النص" align "center"` },
  { id: 'style-padding', group: 'style', name: 'padding', syntax: 'padding 24', what: 'مسافة جوه العنصر من كل الجهات.', example: `page "حشو"\n  section "قسم" padding 28\n    text "جوه القسم"` },
  { id: 'style-radius', group: 'style', name: 'radius', syntax: 'radius 16', what: 'استدارة الأركان.', example: `page "أركان"\n  image "https://picsum.photos/400/200" radius 20` },
  { id: 'style-width', group: 'style', name: 'width', syntax: 'width 320', what: 'عرض العنصر بالبكسل أو بنسبة زي "60%".', example: `page "عرض"\n  button "زرار بعرض" width "70%"` },
  { id: 'style-border', group: 'style', name: 'border', syntax: 'border 2', what: 'سُمك الإطار بالبكسل.', example: `page "إطار"\n  card "١٢" text "بإطار" border 2` },
  { id: 'style-shadow', group: 'style', name: 'shadow', syntax: 'shadow "soft"', what: 'ظل العنصر: soft أو strong أو none.', example: `page "ظل"\n  card "٧" text "بظل" shadow "strong"` },
  { id: 'style-font', group: 'style', name: 'font', syntax: 'font "Cairo"', what: 'خط الصفحة كلها (بيتحمّل من جوجل).', example: `page "خط"\n  font "Cairo"\n  title "بخط القاهرة" size 32` },
  { id: 'style-direction', group: 'style', name: 'direction', syntax: 'direction "rtl"', what: 'اتجاه الصفحة: rtl للعربي (الافتراضي) أو ltr للإنجليزي.', example: `page "اتجاه"\n  direction "ltr"\n  title "English page" size 30` },
];

const EVENTS = [
  {
    id: 'on-click',
    group: 'events',
    name: 'on click',
    covers: ['on', 'click'],
    syntax: 'on click "اسم العنصر"',
    what: 'بينفّذ السطور اللي تحته لما حد يدوس على العنصر اللي اسمه كده.',
    example: `page "عداد"
  title "0" size 40
  button "زوّد"

let n = 0

on click "زوّد"
  let n = n + 1
  set "0" text n`,
  },
  {
    id: 'on-send',
    group: 'events',
    name: 'on send',
    covers: ['on', 'send-handler'],
    syntax: 'on send "اسم زرار الإرسال"',
    what: 'بينفّذ السطور اللي تحته لما الفورم يتبعت، وبعد كده تقدر تقرا الخانات بـ field.',
    example: `page "مصاريفي"
  form "مصروف جديد"
    input "اسم المصروف" name "name" required
    input "المبلغ" name "amount" type "number" required
    send "أضف"
  list "expenses" empty "لسه مفيش"

on send "أضف"
  add to "expenses"`,
  },
  {
    id: 'set',
    group: 'events',
    name: 'set',
    syntax: 'set "اسم العنصر" text قيمة',
    what: 'بيغيّر النص اللي جوه عنصر — زي عنوان بيتحول لرقم العداد.',
    example: `page "اسم"
  title "محمد" size 30
  button "غيّر"

on click "غيّر"
  set "محمد" text "سارة"`,
  },
  {
    id: 'show',
    group: 'events',
    name: 'show',
    covers: ['show'],
    syntax: 'show "اسم العنصر"',
    what: 'بيظهر عنصر كان مخفي؛ وينفع تحط شرط في نفس الأمر: show "ملاحظة" if total > 500.',
    example: `page "تنبيه"
  text "المبلغ كبير" size 15 color "#B4470C"
  form "الحساب"
    input "المبلغ" name "amount" type "number" required
    send "احسب"

hide "المبلغ كبير"

on send "احسب"
  show "المبلغ كبير" if number(field "amount") > 500`,
  },
  {
    id: 'hide',
    group: 'events',
    name: 'hide',
    covers: ['hide'],
    syntax: 'hide "اسم العنصر"',
    what: 'بيخفي عنصر من غير ما تمسحه، ويرجع بـ show.',
    example: `page "إخفاء"
  text "هتلاقيها مخفية" size 15
  button "اظهرها"

hide "هتلاقيها مخفية"

on click "اظهرها"
  show "هتلاقيها مخفية"`,
  },
  {
    id: 'go',
    group: 'events',
    name: 'go',
    syntax: 'go "https://example.com"',
    what: 'بيفتح لينك أو صفحة تانية.',
    example: `page "تحويل"
  button "افتح جوجل"

on click "افتح جوجل"
  go "https://google.com"`,
  },
];

const FORMS = [
  {
    id: 'form',
    group: 'forms',
    name: 'form',
    covers: ['keep'],
    syntax: 'form "عنوان الفورم" keep',
    what: 'بلوك الفورم: بيتشيل input وselect وsend، وبيظهر ككارت بعنوان؛ القيم بتتفضى بعد الإرسال، و keep بيخليها تفضل في الخانات — للحاسبة أو أي حاجة بتتغير فيها العملية وتفضل الأرقام.',
    example: `page "حاسبة"
  form "الحساب" keep
    input "الرقم الأول" name "a" type "number" required
    input "الرقم التاني" name "b" type "number" required
    send "احسب"
  title "النتيجة" size 20

on send "احسب"
  set "النتيجة" text "الناتج: " + (number (field "a") + number (field "b"))`,
  },
  {
    id: 'input',
    group: 'forms',
    name: 'input',
    covers: ['text', 'tel', 'email', 'number', 'date', 'textarea', 'placeholder', 'required', 'name', 'type'],
    syntax: 'input "الاسم" name "name" required placeholder "اكتب اسمك"',
    what: 'خانة كتابة: name هو اسم الخانة، type يحدد نوعها (text أو tel أو email أو number أو date أو textarea)، وrequired يخليها إجبارية.',
    example: `page "تسجيل"
  form "التسجيل"
    input "الاسم" name "name" required placeholder "الاسم بالكامل"
    input "الموبايل" name "phone" type "tel" required
    input "السن" name "age" type "number" required
    send "سجّل"
  list "members" empty "مفيش حد سجل"

on send "سجّل"
  add to "members"`,
  },
  {
    id: 'select',
    group: 'forms',
    name: 'select',
    syntax: 'select "الخدمة" name "service" required placeholder "اختار الخدمة"',
    what: 'قايمة اختيار من حاجات ثابتة؛ الاختيارات بتتكتب تحتها بـ option.',
    example: `page "حجز"
  form "الحجز"
    select "الخدمة" name "service" required placeholder "اختار الخدمة"
      option "قص شعر"
      option "حلاقة"
      option "تنظيف"
    send "احجز"
  list "bookings" empty "مفيش حجوزات"

on send "احجز"
  add to "bookings"`,
  },
  {
    id: 'option',
    group: 'forms',
    name: 'option',
    covers: ['option', 'value'],
    syntax: 'option "قص شعر" value "haircut"',
    what: 'اختيار جوه select؛ value اختياري لو عايز القيمة اللي تتخزن تختلف عن النص.',
    example: `page "حجز"
  form "الحجز"
    select "الخدمة" name "service"
      option "قص شعر" value "haircut"
      option "تنظيف" value "clean"
    send "احجز"
  output

on send "احجز"
  print "اختار: " + field "service"`,
  },
  {
    id: 'send',
    group: 'forms',
    name: 'send',
    covers: ['to', 'done'],
    syntax: 'send "ابعت الطلب" to "https://example.com/order"',
    what: 'زرار إرسال الفورم؛ لو حطيت to بيروح للّينك بالبيانات، ولو مش حاطط لازم يكون فيه on send.',
    example: `page "تواصل"
  form "ابعتلنا"
    input "اسمك" name "name" required
    input "رسالتك" name "message" type "textarea" required
    send "ابعت" done "وصلت، شكراً"
  output

on send "ابعت"
  print "رسالة من " + field "name" + ": " + field "message"`,
  },
  {
    id: 'field',
    group: 'forms',
    name: 'field',
    covers: ['field'],
    syntax: 'field "amount"',
    what: 'بيقرا قيمة خانة من الفورم اللي اتبعت، وبيتكتب جوه on send بس.',
    example: `page "حاسبة"
  form "الحساب"
    input "الكمية" name "qty" type "number" required
    input "السعر" name "price" type "number" required
    send "احسب"
  title "0" size 30

on send "احسب"
  let total = number(field "qty") * number(field "price")
  set "0" text total`,
  },
];

const DATA = [
  {
    id: 'list',
    group: 'data',
    name: 'list',
    covers: ['empty', 'search', 'edit', 'delete', 'confirm', 'meta'],
    syntax: 'list "cart" empty "السلة فاضية" delete "امسح" meta "details"',
    what: 'قايمة بتتحفظ في المتصفح وبتفضل بعد ما تقفل الصفحة؛ تقدر تضيف عليها بحث وتعديل ومسح بتأكيد، و meta بيحدد خانة تتعرض جنب الاسم.',
    example: `page "مصاريفي"
  form "مصروف جديد"
    input "اسم المصروف" name "name" required
    input "المبلغ" name "amount" type "number" required
    send "أضف"
  section "آخر المصاريف"
    list "expenses" empty "لسه مفيش مصاريف" search "name" edit "عدّل" delete "امسح" confirm "متأكد؟" meta "amount"

on send "أضف"
  add to "expenses"`,
  },
  {
    id: 'add-to',
    group: 'data',
    name: 'add to',
    covers: ['add'],
    syntax: 'add to "cart" name "قهوة" price 120 qty 1',
    what: 'بيضيف صف جديد للقايمة بالبيانات اللي في الفورم؛ وينفع تحدد قيم بنفسك زي name وprice عشان تضيف حاجة معينة من زرار.',
    example: `page "المنتجات"
  button "أضف قهوة"
  list "cart" empty "السلة فاضية" meta "details"

on click "أضف قهوة"
  add to "cart" name "قهوة ٢٥٠ جم" price 120 qty 1 details "١ × 120 جنيه"`,
  },
  {
    id: 'clear',
    group: 'data',
    name: 'clear',
    covers: ['clear'],
    syntax: 'clear "cart"',
    what: 'بيفضي قايمة محفوظة كلها — زي السلة بعد ما الأوردر يتم.',
    example: `page "السلة"
  list "cart" empty "السلة فاضية"
  button "افضي السلة"

on click "افضي السلة"
  clear "cart"`,
  },
  {
    id: 'query',
    group: 'events',
    name: 'query',
    syntax: 'let kind = query "p"',
    what: 'بيقرا قيمة من لينك الصفحة زي ?p=coffee، وينفع تستخدمها في شرط show أو hide.',
    example: `page "المنتج"
  title "قهوة عربية" size 26
  button "شوف الشاي"

on click "شوف الشاي"
  go "product.html?p=tea"

show "قهوة عربية" if query "p" == "coffee"`,
  },
  {
    id: 'total',
    group: 'data',
    name: 'total',
    covers: ['format', 'times'],
    syntax: 'total "cart" field "price" times "qty" text "الإجمالي" format "arabic thousands"',
    what: 'بيجمع خانة رقم في قايمة ويعرضها؛ لو حطيت times بيضربها في خانة تانية الأول (سعر × كمية)، و format بيظبط الشكل.',
    example: `page "السلة"
  list "cart" empty "السلة فاضية" delete "امسح" meta "details"
  total "cart" field "price" times "qty" text "الإجمالي" format "arabic thousands"
  total "cart" field "qty" text "عدد القطع" format "arabic"`,
  },
];

const APP = [
  {
    id: 'install',
    group: 'app',
    name: 'install',
    covers: ['install', 'background'],
    syntax: 'install "مصاريفي" background "#1F3D2B"',
    what: 'بيخلي الصفحة تطبيق يتثبت على الموبايل والكمبيوتر، وبيطلع معاه ملف manifest وأيقونات وشغل أوفلاين.',
    example: `page "مصاريفي"
  install "مصاريفي" background "#1F3D2B"
  header
    title "مصاريفي" size 32
    text "سجّل مصاريفك والمجموع بيتحدّث لوحده" size 15`,
  },
];

const STORE = [
  {
    id: 'store',
    group: 'store',
    name: 'store',
    syntax: 'store "اسم المحل"',
    what: 'بدل page: بتوصف محل بأسعاره، والكمبايلر يطلع صفحة محل كاملة بالسلة وأوردر واتساب.',
    example: `store "فطير بابا"
  phone "01034409133"
  whatsapp "01034409133"

  section "مشتلت"
    item "فطير مشلتت وسط" 175`,
  },
  { id: 'store-phone', group: 'store', name: 'phone', covers: ['phone'], syntax: 'phone "01034409133"', what: 'تليفون المحل اللي بيظهر في صفحة المحل.', example: `store "محل"\n  phone "01034409133"\n  section "مشروبات"\n    item "شاي" 15` },
  { id: 'store-whatsapp', group: 'store', name: 'whatsapp', covers: ['whatsapp'], syntax: 'whatsapp "01034409133"', what: 'رقم الواتساب اللي الأوردر بيتبعت عليه.', example: `store "محل"\n  whatsapp "01034409133"\n  section "مشروبات"\n    item "شاي" 15` },
  { id: 'store-address', group: 'store', name: 'address', covers: ['address'], syntax: 'address "مصر الجديدة، ميدان هليوبوليس"', what: 'عنوان المحل اللي بيتكتب في الهيدر.', example: `store "محل"\n  address "مصر الجديدة، ميدان هليوبوليس"\n  section "مشروبات"\n    item "شاي" 15` },
  { id: 'store-currency', group: 'store', name: 'currency', covers: ['currency'], syntax: 'currency "EGP"', what: 'عملة الأسعار اللي بتظهر جنب كل صنف.', example: `store "محل"\n  currency "EGP"\n  section "مشروبات"\n    item "شاي" 15` },
  { id: 'store-section', group: 'store', name: 'section (محل)', covers: ['section-store'], syntax: 'section "اسم القسم"', what: 'قسم جوه المحل، بيتشيل أصنافه تحته.', example: `store "محل"\n  section "مشروبات"\n    item "شاي" 15\n    item "قهوة" 30` },
  { id: 'store-item', group: 'store', name: 'item (محل)', covers: ['item-store'], syntax: 'item "شاي" 15', what: 'صنف بسعره جوه قسم في ملف المحل.', example: `store "محل"\n  section "مشروبات"\n    item "شاي" 15` },
];

export const ENTRIES = [...BASICS, ...PAGE, ...STYLE, ...EVENTS, ...FORMS, ...DATA, ...APP, ...STORE];

// أمثلة جاهزة في صفحة التجربة
export const EXAMPLES = [
  {
    id: 'scratch',
    title: 'جرّب بنفسك',
    note: 'صفحة فاضية تبدأ منها',
    code: `page "صفحتي"
  title "أهلاً" size 32
  text "اكتب هنا اللي تحبه" size 15`,
  },
  {
    id: 'calculator',
    title: 'حاسبة تفاعلية',
    note: 'رقمين + عملية + نتيجة',
    code: `# حاسبة — الرقمين من الفورم، العملية من القايمة، والنتيجة في الصفحة
page "حاسبة"
  header
    title "حاسبة" size 32
    text "اكتب الرقمين، اختار العملية، واضغط احسب." size 14

  form "الحساب" keep
    input "الرقم الأول" name "a" type "number" required placeholder "مثال: 12"
    input "الرقم التاني" name "b" type "number" required placeholder "مثال: 4"
    select "العملية" name "op" required
      option "جمع" value "جمع"
      option "طرح" value "طرح"
      option "ضرب" value "ضرب"
      option "قسمة" value "قسمة"
    send "احسب"

  title "النتيجة" size 22

on send "احسب"
  let a = number (field "a")
  let b = number (field "b")
  let op = field "op"
  if op == "قسمة" and b == 0
    set "النتيجة" text "مينفعش نقسم على صفر — اكتب رقم غير الصفر."
  else if op == "جمع"
    set "النتيجة" text "الناتج: " + (a + b)
  else if op == "طرح"
    set "النتيجة" text "الناتج: " + (a - b)
  else if op == "ضرب"
    set "النتيجة" text "الناتج: " + (a * b)
  else
    set "النتيجة" text "الناتج: " + (a / b)`,
  },
  {
    id: 'masarify',
    title: 'مصاريفي',
    note: 'فورم + قائمة محفوظة',
    code: `# مصاريفي — متتبع مصاريف بسيط
page "مصاريفي"
  install "مصاريفي" background "#1F3D2B"
  background "#F6F2EA"
  font "Cairo"
  color "#241C16"

  header
    title "مصاريفي" size 34 color "#1F3D2B"
    text "سجّل كل جنيه بتصرفه، والمجموع بيتحدّث لوحده" size 15 color "#6B5B4B"

  form "مصروف جديد"
    input "اسم المصروف" name "name" placeholder "مواصلات، أكل، فاتورة…" required
    input "المبلغ (جنيه)" name "amount" type "number" placeholder "0" required
    send "أضف المصروف"

  section "آخر المصاريف"
    list "expenses" search "name" placeholder "دوّر على مصروف" empty "لسه مفيش مصاريف — اكتب أول واحد فوق" edit "عدّل" delete "امسح" confirm "متأكد إنك عايز تمسح المصروف؟"
    total "expenses" field "amount" text "الإجمالي" format "arabic thousands"

on send "أضف المصروف"
  add to "expenses"`,
  },
  {
    id: 'shop',
    title: 'محل',
    note: 'store وأقسام وأصناف',
    code: `# فطير بابا — a shop document
store "فطير بابا"
  phone "01034409133"
  whatsapp "01034409133"
  address "مصر الجديدة، ميدان هليوبوليس"
  currency "EGP"

  section "مشتلت"
    item "فطير مشلتت وسط" 175
    item "فطير مشلتت كبير" 275

  section "افتكاسات البابا"
    item "فطيرة بابا" 300
    item "فطيرة ماما" 310

  section "مشروبات"
    item "شاي" 15
    item "كولا" 25

# plain code works in the same file
let order = 175 + 300
let delivery = 20
print "Order: " + (order + delivery) + " EGP"`,
  },
  {
    id: 'shop-page',
    title: 'صفحة محل',
    note: 'صفحة واحدة جاهزة للنشر',
    code: `# صفحة محل — HTML + CSS + JS في ملف واحد
page "فطير بابا"
  background "#FFF8EF"
  font "Cairo"
  color "#2B1B12"

  header
    title "فطير بابا" size 40 color "#5A2E1E"
    text "مصر الجديدة، ميدان هليوبوليس" size 15 color "#6B5B4B"
    button "اطلب على واتساب" whatsapp "01034409133" background "#C6A35B"

  section "مشتلت"
    item "فطير مشلتت وسط" 175
    item "فطير مشلتت كبير" 275

  section "مشروبات"
    item "شاي" 15
    item "كولا" 25

  row
    card "٤.٨" text "تقييم"
    card "١٢٣" text "طلب"

  divider

  section "اطلب بسرعة"
    text "دوس زيادة وعدّ الأطباق اللي هتطلبها" size 14
    title "العداد" size 28 color "#B4470C"
    button "زيادة" background "#2B1B12"

let n = 0

on click "زيادة"
  let n = n + 1
  set "العداد" text n`,
  },
  {
    id: 'landing',
    title: 'لاندنج',
    note: 'صفحة شخصية',
    code: `# صفحة شخصية
page "محمد — مطوّر"
  background "#0F1115"
  font "Cairo"
  color "#EDEAE3"

  header
    title "محمد محمد" size 38 color "#FFFFFF"
    text "ببني مواقع وتطبيقات للمحلات والمطاعم" size 16 color "#A8A29A"
    button "كلّمني على واتساب" whatsapp "01034409133" background "#C6A35B"

  row
    card "٢٤" text "مشروع"
    card "٣" text "سنين خبرة"
    card "١٠٠٪" text "تسليم في الميعاد"

  section "أشغل عليها"
    text "مواقع المحلات — صفحة واحدة، سريعة، والطلب على واتساب" size 15
    text "تطبيقات المنيو — بالعربي وبتشتغل على أي موبايل" size 15

  divider

  section "لينكات"
    link "https://wa.me/201034409133" text "واتساب"
    link "https://github.com" text "جيت هاب"

  divider

  section "متاح للشغل"
    text "مشغول دلوقتي" size 15 color "#A8A29A"
    button "شوف لو متاح" background "#C6A35B"

on click "شوف لو متاح"
  set "مشغول دلوقتي" text "أيوه متاح — ابعت واتساب على طول"`,
  },
  {
    id: 'calculator',
    title: 'حاسبة',
    note: 'متغيرات وعمليات',
    code: `# calculator
let a = 12
let b = 4

print "add: " + (a + b)
print "subtract: " + (a - b)
print "multiply: " + (a * b)
print "divide: " + (a / b)
print "remainder: " + (a % b)`,
  },
  {
    id: 'guess',
    title: 'لعبة تخمين',
    note: 'شرط و while',
    code: `# guess the number
let secret = random(1, 10)
let tries = 0

while true
  let guess = number(ask("Guess a number from 1 to 10: "))
  tries = tries + 1

  if guess == secret
    print "Correct! It was " + secret
    print "You got it in " + tries + " tries"
    break
  else if guess > secret
    print "Lower"
  else
    print "Higher"

print "Thanks for playing"`,
  },
  {
    id: 'functions',
    title: 'دوال',
    note: 'دوال وقوايم',
    code: `# a function that gives a value back
function tax(amount)
  return round(amount * 0.14)

let bill = 250 + 175 + 90
let vat = tax(bill)

print "Subtotal: " + bill
print "VAT 14%: " + vat
print "Total: " + (bill + vat)`,
  },
];

export const DEFAULT_EXAMPLE = EXAMPLES.find((item) => item.id === 'masarify') || EXAMPLES[0];

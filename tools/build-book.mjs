// Builds the printable Star guide: book/star-guide.html -> /downloads/star-guide.pdf
// Content comes from src/spec.mjs (the same definition the docs page uses), plus the
// complete example programs in examples/. Page numbers in the table of contents are
// found by rendering once, reading the page each chapter landed on, and rendering again.
//
// Run: node tools/build-book.mjs

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { GROUPS, ENTRIES } from '../src/spec.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const bookDir = path.resolve(root, '..', 'book');
const htmlPath = path.join(bookDir, 'star-guide.html');
const finalPdf = '/downloads/star-guide.pdf';

const AR_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
const ar = (value) => String(value).replace(/[0-9]/g, (digit) => AR_DIGITS[Number(digit)]);

const esc = (text) => String(text ?? '').replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));

const today = new Date().toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric' });

const groupIntro = {
  basics: 'قلب اللغة: متغيرات، طباعة، شروط، لف، ودوال. كل حاجة هنا بتتكتب أمر واحد في كل مرة، والبلوك بيتعرّف بالمسافات اللي في أول الأمر.',
  page: 'الصفحة هي المخرج الأساسي: عناصر جوه بعض، وكل عنصر أمر واحد. لو عرفت العناصر دي هتعرف تبني أي صفحة.',
  style: 'الستايل بيتكتب جنب العنصر في نفس الأمر — مفيش ملف CSS منفصل. اللي تكتبه هنا هو اللي بيظهر على الشاشة.',
  events: 'الصفحة بتتحرك: زرار بيتضغط، عنصر بيظهر أو يختفي، رقم بيتغير، ولينك بيفتح صفحة تانية. كله أوامر عادية تحت الحدث.',
  forms: 'الفورم هو اللي بيحوّل الصفحة لتطبيق: المستخدم يكتب، يدوس، والبيانات تتخزن في المتصفح وتفضل بعد ما يقفل الصفحة.',
  data: 'القوايم هي الذاكرة: بتضيف وتعدّل وتمسح وتدوّر، والمجموع بيتحسب لوحده. نفس البيانات بتفضل على الجهاز.',
  install: 'أمر واحد يخلي الصفحة تطبيق يتثبت على الشاشة الرئيسية، بيفتح من غير نت وبيبان زي أي تطبيق تاني.',
  store: 'ملف المحل هو الشكل التاني للغة: بتكتب أقسام وأصناف وأسعار، والكمبايلر يطلّع صفحة محل كاملة بسلة وأوردر واتساب.',
};

const projects = [
  {
    id: 'calculator',
    title: 'حاسبة صغيرة',
    file: 'examples/calculator.satr',
    intro: 'أبسط برنامج كامل: متغيرين وعمليات حسابية وطباعة. ده اللي بيشتغل في تاب الكونسول وفي التيرمنال بالظبط.',
    notes: [
      'السطور اللي بتبدأ بـ <code>let</code> بتعمل متغير وتحط فيه قيمة.',
      '<code>print</code> بيطبع نص متجمّع بـ <code>+</code> مع نتيجة العملية الحسابية.',
      'الأقواس حوالين العملية بتخلي الحساب يحصل الأول قبل ما يتلزق في النص.',
    ],
  },
  {
    id: 'masarify',
    title: 'مصاريفي — متتبع مصاريف',
    file: 'examples/masarify.satr',
    intro: 'تطبيق كامل في ٢٢ أمر: فورم لإضافة مصروف، قايمة محفوظة بتعدّل وتمسح، ومجموع بيتحدّث لوحده بأرقام عربية.',
    notes: [
      '<code>page</code> بتفتح الصفحة، وكل اللي تحتها متزوّغ مسافتين بيتحط جواها.',
      '<code>form</code> و<code>input</code> و<code>send</code> بيعملوا الفورم، و<code>on send</code> بيقول الكمبايلر يعمل إيه لما المستخدم يدوس.',
      '<code>list</code> بتخزن في المتصفح، و<code>edit</code> و<code>delete</code> و<code>confirm</code> بيخلوها قايمة حقيقية.',
      '<code>total</code> بيحسب مجموع خانة معينة، و<code>format "arabic thousands"</code> بيطلع الرقم بأرقام عربية وفواصل.',
    ],
  },
  {
    id: 'page-shop',
    title: 'صفحة محل — عرض وطلب',
    file: 'examples/page-shop.satr',
    intro: 'صفحة محل كاملة: هيدر وصور وكروت وأقسام وفورم طلب، وحركة على الزراير. دي أقرب حاجة لصفحة بترفعها لعميل بجد.',
    notes: [
      '<code>section</code> و<code>row</code> و<code>card</code> بترتب المحتوى زي ما بتعمل بـ div وgrid في HTML.',
      'الستايل بيتكتب في نفس أمر العنصر: <code>size</code> و<code>color</code> و<code>background</code> و<code>padding</code>.',
      '<code>on click</code> بيربط الزرار بكود، و<code>set</code> بيغيّر نص أو لون عنصر موجود.',
      '<code>go "رابط"</code> بينقل لصفحة تانية، و<code>link</code> بيعمل لينك عادي.',
    ],
  },
  {
    id: 'shop-app',
    title: 'بن الحارة — محل كامل في خمس صفحات',
    file: 'examples/shop-app.satr',
    pages: true,
    intro: 'محل بن حقيقي بخمس صفحات: رئيسية، منتجات، تفاصيل منتج، سلة، وإتمام أوردر. ده نفس الملف اللي بيبني الموقع الشغال على satr-lang.surge.sh/shop، ومكتوب كله في ملف واحد. الصفحات مقطوعة تحت صفحة صفحة، وكل صفحة وراها اللي بتعمله.',
    parts: [
      {
        name: 'الرئيسية — index.html',
        note: 'أول <code>page</code> في الملف من غير <code>file</code>، عشان كده بقت <code>index.html</code>. الهيدر فيه لينكات لكل الصفحات، وفي النص كروت وأصناف بـ <code>item ... format "arabic"</code>، وكل لينك تفاصيل بياخد <code>?p=</code> بمعرّف المنتج.',
      },
      {
        name: 'المنتجات — products.html',
        note: 'شبكة كروت بـ <code>row</code> و<code>column</code>. كل كارت فيه زرار «أضف» بيروح لـ <code>on click</code> تحت في الملف، وهناك <code>add to "cart"</code> بالقيم مكتوبة جوه الأمر، وبعدها <code>go "cart.html"</code>. الإجمالي تحت الصفحة بيتقرا من السلة نفسها.',
      },
      {
        name: 'تفاصيل المنتج — product.html',
        note: 'ستة بلوكات، واحد لكل منتج، وكلهن مخفيين في آخر الملف بـ <code>hide</code>، وبعدين <code>show ... if query "p" == "espresso"</code> بيظهر المنتج اللي جاي في اللينك بس. الفورم فيه <code>select</code> للكمية عشان تختار ١ أو ٢ أو ٣.',
      },
      {
        name: 'السلة — cart.html',
        note: 'قايمة <code>cart</code> ومعاها <code>meta "details"</code> عشان كل صف يبان جنبه «٢ × ١٨٥ جنيه»، و<code>total ... times "qty"</code> بيحسب السعر × الكمية، وتحته عدد القطع. زرار «إتمام الأوردر» بينقل لصفحة الشيك أوت.',
      },
      {
        name: 'إتمام الأوردر — checkout.html',
        note: 'فورم بيانات التوصيل. <code>on send "أكد الأوردر"</code> بيضيف صف في قايمة <code>orders</code> بالقيم اللي المستخدم كتبها (<code>name field "name"</code>)، وبعدها <code>clear "cart"</code> بيفضي السلة و<code>hide</code>/<code>show</code> بيبدلوا الفورم برسالة الشكر.',
      },
      {
        name: 'الأحداث واللينكات — تحت الصفحات',
        note: 'الجزء اللي تحت بيشتغل على كل الصفحات: <code>on click</code> لكل زرار إضافة، و<code>on send</code> لكل فورم كمية، و<code>on send "أكد الأوردر"</code> اللي بيسجل الأوردر، وفي الآخر <code>hide</code> و<code>show ... if query</code> بتاعة صفحة التفاصيل.',
      },
    ],
    notes: [
      'السلة قايمة محفوظة في المتصفح باسم <code>cart</code>. كل الصفحات بتقرا نفس الاسم من نفس الموقع، عشان كده اللي بتضيفه في صفحة المنتجات بيبان في السلة وفي الشيك أوت من غير أي كود زيادة، ويفضل موجود لو قفلت الصفحة وفتحتها تاني.',
      'اللينكات بين الصفحات بأسماء الملفات اللي في <code>file</code> — لو غيّرت اسم ملف لازم تغيّره في كل <code>link</code> و<code>go</code> كمان.',
      'عشان تحوّله لمحل تاني: غيّر الأسماء والأسعار والصور، وزوّد أو امسح بلوكات المنتجات في صفحة التفاصيل، وسيب الباقي زي ما هو.',
    ],
    try: 'جرّبه: انسخ الكود كله في المحرر ودوس Compile، وبعدين افتح تاب الملفات — هتلاقي خمس ملفات، وتاب المعاينة بيوريك الصفحة اللي تختارها. أو افتح <span class="url" dir="ltr">satr-lang.surge.sh/shop</span> وشوفه شغال.',
  },
];

const commonErrors = [
  ['«مش فاهم» أو «الكلمة مش معروفة»', 'الأمر بيبدأ بكلمة مش من اللغة. اتأكد إن أول كلمة أمر صحيح زي <code>let</code> أو <code>print</code> أو <code>title</code>.'],
  ['«المسافة البادئة غلط»', 'الأوامر اللي جوه بلوك لازم تكون متزوّغة مسافتين أو ٤، واللي بره البلوك من غير مسافة.'],
  ['«مش رقم»', 'السعر أو المبلغ لازم يكون رقم من غير حروف. لو جاي من فورم، استخدم <code>type "number"</code>.'],
  ['«لازم تكون جوه page»', 'عنصر زي <code>title</code> أو <code>section</code> مينفعش يبقى لوحده — حطه تحت أمر <code>page</code> متزوّغ.'],
  ['«الاسم مستخدم قبل كده»', 'فيه عنصرين بنفس الاسم في الصفحة. غيّر اسم واحد منهم.'],
  ['«الزرار مش موصول بحركة»', 'فيه <code>send</code> من غير <code>on send</code>، أو <code>button</code> من غير <code>on click</code>.'],
];

function entryBlock(entry) {
  return `<div class="entry">
    <div class="entry-head"><span class="name" dir="ltr">${esc(entry.name)}</span><span class="what">${esc(entry.what)}</span></div>
    <div class="syntax" dir="ltr">${esc(entry.syntax)}</div>
    <pre class="code" dir="ltr">${esc(entry.example)}</pre>
  </div>`;
}

function chapter(id, number, title, body) {
  return `<section class="chapter" id="${id}">
    <div class="marker" dir="ltr">MK-${id}-END</div>
    <div class="ch-head"><span class="ch-num">الفصل ${number}</span><h1>${esc(title)}</h1></div>
    ${body}
  </section>`;
}

function tocRow(id, title, pages) {
  const page = pages[id] ? ar(pages[id]) : '·';
  return `<li><a href="#${id}"><span class="t">${esc(title)}</span><span class="dots"></span><span class="pg">${page}</span></a></li>`;
}

function buildHtml(pages) {
  const chapters = [];

  // 1 — getting started
  const firstPage = `page "صفحتي الأولى"
  title "أهلاً بيك" size 34
  text "دي أول صفحة بكتبها بلغة Star." size 16
  button "اضغطني"`;
  const start = `
    <p class="lead">اللغة دي بتتكتب في المتصفح. مفيش حاجة تتنزّل ولا تتثبت: تفتح اللينك، تكتب، وتشوف الناتج في نفس الصفحة.</p>

    <h2>١. افتح اللينك</h2>
    <p>افتح <span class="url" dir="ltr">satr-lang.surge.sh</span> من أي متصفح — موبايل أو كمبيوتر. الصفحة اللي هتفتح هي الكمبايلر نفسه، وبتشتغل من غير نت بعد أول فتح.</p>

    <h2>٢. اكتب أول صفحة</h2>
    <p>امسح اللي في المحرر واكتب الأوامر دي بالظبط. المسافات في أول الأمر مهمة: كل حاجة متزوّغة تحت <code>page</code> بتبقى جزء من الصفحة.</p>
    <pre class="code" dir="ltr">${esc(firstPage)}</pre>
    <p>دوس <b>Compile</b> (أو <b>Ctrl + Enter</b>). هتلاقي على الشمال صفحة فيها عنوان ونص وزرار — دي صفحتك. تحت المحرر شريط الحالة بيقولك الكمبايلر خلص على كام أمر.</p>

    <h2>٣. الكمبايلر فيه تلات تابات</h2>
    <ul class="plain">
      <li><b>الكونسول</b> — اللي البرنامج بيطبعه وبيحصل فيه، زي <code>print</code> والأخطاء اللي وقت التشغيل.</li>
      <li><b>JavaScript</b> — الكود اللي الكمبايلر طلّعه من سطورك. تقدر تنزّله أو تنسخه.</li>
      <li><b>الملفات</b> — الملفات اللي هترفعها: <code>index.html</code> لوحدها للصفحة، أو الصفحة + ملفات التطبيق لو كتبت <code>install</code>.</li>
    </ul>

    <h2>٤. التيرمنال — لو عايز تجرب أمر ورا أمر</h2>
    <p>افتح <span class="url" dir="ltr">satr-lang.surge.sh/repl/</span>. اكتب أمر واضغط Enter، والناتج بيظهر على طول. المتغيرات بتفضل معاك من أمر لأمر، ولو كتبت تعبير زي <code>price * 2</code> هيوريك قيمته. مفيد لما تكون بتجرب فكرة صغيرة قبل ما تكتبها في الصفحة.</p>

    <h2>٥. نزّل وارفع</h2>
    <p class="count">الفصل الأخير في الكتاب بيشرح الخطوة دي بالتفصيل: من اللينك لحد ما ترفع الملفات على لينك بتاعك.</p>
    <p>من تاب الملفات دوس <b>نزّل الموقع</b>. لو الصفحة مفيهاش <code>install</code> هتنزل ملف <code>index.html</code> واحد — ارفعه على أي استضافة وخلاص. لو فيها <code>install</code> هتنزل ملف مضغوط فيه الصفحة وملفات التطبيق، ارفعهم كلهم مع بعض.</p>

    <h2>٦. لو غلطت</h2>
    <p>الكمبايلر بيقولك رقم الأمر وإيه المشكلة بالعربي، وكمان تلميح للإصلاح. مثال حقيقي:</p>
    <pre class="code err" dir="ltr">page "صفحتي"
  titel "غلط في الاسم" size 30</pre>
    <div class="err-sample"><b>أمر 2</b> العنصر «titel» مش معروف للغة — تلميح: أقرب عنصر هو <code>title</code>.</div>

    <h2>٧. قواعد اللغة في ٦ سطور</h2>
    <ul class="plain">
      <li>أمر واحد في كل مرة. مفيش فاصلة منقوطة في الآخر.</li>
      <li>البلوك بيتكتب تحته سطور متزوّغة مسافتين أو ٤.</li>
      <li>النصوص بين علامتي تنصيص <code>"زي كده"</code>.</li>
      <li>الأرقام زي ما هي: <code>5</code> أو <code>3.5</code>، والقوايم <code>[1, 2, 3]</code>.</li>
      <li>أي أمر يبدأ بـ <code>#</code> تعليق، الكمبايلر بيتجاهله.</li>
      <li>كلمات اللغة إنجليزي، وكل اللي بيتكتب على الشاشة عربي.</li>
    </ul>

    <h2>٨. أخطاء بتتكرر وإزاي تصلحها</h2>
    <table class="errors">
      <thead><tr><th>الرسالة</th><th>السبب والعلاج</th></tr></thead>
      <tbody>
        ${commonErrors.map(([msg, fix]) => `<tr><td>${msg}</td><td>${fix}</td></tr>`).join('\n        ')}
      </tbody>
    </table>`;
  chapters.push(chapter('start', '١', 'ابدأ هنا', start));

  // 2 — quick map
  const mapRows = GROUPS.map((group) => {
    const items = ENTRIES.filter((entry) => entry.group === group.id);
    return `<h3>${esc(group.title)}</h3>
      <table class="map">
        <tbody>
        ${items.map((entry) => `<tr><td class="k" dir="ltr">${esc(entry.name)}</td><td>${esc(entry.what)}</td></tr>`).join('\n        ')}
        </tbody>
      </table>`;
  }).join('\n');
  chapters.push(chapter('map', '٢', 'خريطة اللغة', `<p class="lead">كل كلمة وعنصر وخاصية في اللغة، في جملة واحدة لكل واحدة. ده الفهرس السريع اللي ترجعله وانت بتكتب.</p>${mapRows}`));

  // 3..10 — one chapter per group
  GROUPS.forEach((group, index) => {
    const items = ENTRIES.filter((entry) => entry.group === group.id);
    const intro = groupIntro[group.id] || group.blurb;
    const body = `<p class="lead">${esc(intro)}</p>
      <p class="count">${ar(items.length)} عنصر في الفصل ده.</p>
      ${items.map(entryBlock).join('\n')}`;
    chapters.push(chapter(group.id, ar(index + 3), group.title, body));
  });

  // multi-page + shared cart — the six things a real multi-page app needed
  const multiPageIds = ['page', 'list', 'add-to', 'clear', 'query', 'total'];
  const multiPageEntries = multiPageIds.map((id) => ENTRIES.find((entry) => entry.id === id)).filter(Boolean);
  const miniShop = `page "الرئيسية"
  header
    title "متجر النور" size 30
    text "قهوة وأدواتها" size 14
    row
      link "products.html" text "المنتجات"
      link "cart.html" text "السلة"

page "المنتجات" file "products.html"
  header
    title "منتجاتنا" size 26
    row
      link "index.html" text "الرئيسية"
      link "cart.html" text "السلة"
  button "أضف قهوة"
  total "cart" field "price" times "qty" text "إجمالي السلة" format "arabic"

page "السلة" file "cart.html"
  header
    title "السلة" size 26
  list "cart" empty "السلة فاضية — اختار من المنتجات" delete "امسح" meta "details"
  total "cart" field "price" times "qty" text "الإجمالي" format "arabic thousands"
  total "cart" field "qty" text "عدد القطع" format "arabic"
  button "افضي السلة"

on click "أضف قهوة"
  add to "cart" name "قهوة ٢٥٠ جم" price 120 qty 1 details "١ × 120 جنيه"
  go "cart.html"

on click "افضي السلة"
  clear "cart"`;
  chapters.push(chapter('multipage', ar(GROUPS.length + 3), 'أكتر من صفحة وسلة واحدة', `
    <p class="lead">لما التطبيق يكبر عن صفحة واحدة، بتكمّل في نفس الملف: كل صفحة أمر <code>page</code> جديد، واللي بيفرّقها عن بعضها <code>file</code>. والبيانات بتفضل معاك بين الصفحات لأنها متخزنة في المتصفح باسم واحد.</p>
    <p>الستة أوامر اللي تحت هي كل اللي بتحتاجه لتطبيق متعدد الصفحات: أمر لكل صفحة، قايمة مشتركة، إضافة بقيم من عندك، تفريغ القايمة، قراءة من اللينك، ومجموع بضرب.</p>
    ${multiPageEntries.map(entryBlock).join('\n')}
    <h2>مثال صغير كامل — تلات صفحات وسلة</h2>
    <p>انسخ ده في المحرر ودوس Compile: هتطلع تلات ملفات، والسلة بتفضل شايلة اللي ضفته وانت بتنقل بينهم.</p>
    <pre class="code" dir="ltr">${esc(miniShop)}</pre>
    <h3>إزاي السلة بتفضل بين الصفحات</h3>
    <ul class="plain">
      <li>القايمة بتتخزن في المتصفح باسمها (<code>cart</code>)، وكل الصفحات بتقرا نفس الاسم — عشان كده مفيش كود نقل بيانات بين الصفحات.</li>
      <li>الشرط إن الصفحات تكون على نفس الموقع. لو فتحت صفحة من فولدر وصفحة من فولدر تاني، كل واحدة هتشوف سلة مختلفة.</li>
      <li>نفس الفكرة تنفع لأي حاجة عايزها مشتركة: <code>orders</code> للأوردرات، <code>favorites</code> للمفضلة، <code>reviews</code> للتقييمات.</li>
      <li>أول <code>page</code> في الملف دايمًا <code>index.html</code>؛ أي صفحة تانية من غير <code>file</code> الكمبايلر بيرفضها ويقولك ضيف <code>file</code>.</li>
    </ul>`));

  // projects
  const wordFor = (lines) => `${ar(lines)} ${lines === 1 ? 'أمر' : lines === 2 ? 'أمرين' : lines >= 3 && lines <= 10 ? 'أوامر' : 'أمر'}`;
  const projectBody = projects.map((project) => {
    const source = fs.readFileSync(path.join(root, project.file), 'utf8').replace(/\s+$/, '');
    const lines = source.split('\n').length;
    if (project.pages) {
      let chunks = source.split(/^(?=page ")/m).map((chunk) => chunk.replace(/\s+$/, '')).filter(Boolean);
      if (!chunks[0].startsWith('page "')) chunks = [chunks[0] + '\n\n' + chunks[1], ...chunks.slice(2)];
      const parts = chunks.map((chunk, index) => {
        const meta = (project.parts || [])[index] || {};
        const partLines = chunk.split('\n').length;
        return `<div class="part">
        <h3>${esc(meta.name || `الصفحة ${ar(index + 1)}`)}</h3>
        ${meta.note ? `<p>${meta.note}</p>` : ''}
        <pre class="code tall" dir="ltr">${esc(chunk)}</pre>
        <p class="count">${wordFor(partLines)}.</p>
      </div>`;
      }).join('\n');
      return `<div class="project long">
      <h2>${esc(project.title)}</h2>
      <p>${esc(project.intro)}</p>
      <p class="count">${wordFor(lines)}، في ${ar(chunks.length)} صفحات، كلهم في ملف واحد.</p>
      ${parts}
      <h3>إزاي السلة بتفضل معاك وانت بتنقل بين الصفحات</h3>
      <ul class="plain">${project.notes.map((note) => `<li>${note}</li>`).join('')}</ul>
      <p class="try">${project.try}</p>
    </div>`;
    }
    return `<div class="project">
      <h2>${esc(project.title)}</h2>
      <p>${esc(project.intro)}</p>
      <pre class="code tall" dir="ltr">${esc(source)}</pre>
      <p class="count">${wordFor(lines)}.</p>
      <ul class="plain">${project.notes.map((note) => `<li>${note}</li>`).join('')}</ul>
      <p class="try">جرّبه: افتح البلاي جراوند واختار «${esc(project.title)}» من الأمثلة اللي فوق المحرر، أو انسخ الكود في المحرر ودوس Compile.</p>
    </div>`;
  }).join('\n');
  chapters.push(chapter('projects', ar(GROUPS.length + 4), 'مشاريع كاملة', `<p class="lead">أربع برامج مكتوبين بالكامل، من حاسبة في تلات سطور لحد محل بخمس صفحات. اقرأهم أمر ورا أمر، وبعدين عدّل فيهم: غيّر الأسماء والأرقام وشوف الناتج.</p>${projectBody}`));

  // last — take it with you
  chapters.push(chapter('publish', ar(GROUPS.length + 5), 'نزّل نسختك واشتغل بيها', `
    <p class="lead">الفصل ده للحظة اللي بتقرر فيها تعمل حاجة بنفسك: تفتح اللينك، تكتب صفحتك الأولى، تنزّل الملفات، وترفعهم على لينك تبعك.</p>

    <h2>١. اللينك</h2>
    <p>افتح <span class="url" dir="ltr">satr-lang.surge.sh</span> من أي متصفح — موبايل أو كمبيوتر. الصفحة اللي بتفتح هي الكمبايلر: بتكتب على اليمين والصفحة بتظهر على الشمال. مفيش تنزيل ومفيش تثبيت ومفيش حساب.</p>

    <h2>٢. ابدأ من صفحة فاضية</h2>
    <p>امسح اللي في المحرر واكتب ده، وبعدين دوس <b>Compile</b>:</p>
    <pre class="code" dir="ltr">page "صفحتي"
  header
    title "أهلاً" size 32
    text "دي أول صفحة ليا" size 15
  button "اضغطني"</pre>
    <p>قواعد لازم تفتكرها وانت بتبدأ: أول أمر في الملف لازم يكون <code>page</code>، وكل حاجة تحته متزوّغة مسافتين أو ٤ بتبقى جواه، والنصوص بين علامتي تنصيص.</p>
    <p>عايز صفحة تانية؟ زوّد تحت في نفس الملف <code>page "اسمها" file "اسمها.html"</code>، وحط لينكات بينهم بـ <code>link</code> و<code>go</code>. عايز تبدأ من مثال جاهز؟ فوق المحرر فيه أمثلة (مصاريفي، محل، صفحة محل) — اختار واحد وعدّل فيه.</p>

    <h2>٣. الملفات اللي بتنزل</h2>
    <p>تاب <b>الملفات</b> تحت المحرر بيعرض بالظبط اللي هترفعه:</p>
    <ul class="plain">
      <li><b>صفحة واحدة</b> → ملف <code>index.html</code> وبس.</li>
      <li><b>أكتر من صفحة</b> → ملف HTML لكل صفحة، بأسماء اللي كتبتها في <code>file</code>، وكلهن محتاجين يترفعوا مع بعض في نفس الفولدر.</li>
      <li><b>لو حطيت <code>install</code></b> → زيادة عليه ملف التطبيق و<code>manifest</code> و<code>sw.js</code> والأيقونات، وكلهم لازم يترفعوا مع بعض.</li>
    </ul>
    <p>زرار <b>نزّل الموقع</b> بينزلهم: ملف واحد لو الصفحة واحدة، أو فولدر مضغوط لو أكتر من ملف.</p>

    <h2>٤. ارفع</h2>
    <p>أي استضافة ملفات ثابتة بتشتغل — Netlify Drop أو GitHub Pages أو Surge أو استضافة عادية على cPanel. ارفع الملفات زي ما هي، من غير ما تغيّر أسماءها، في نفس الفولدر، وخلي <code>index.html</code> هي الصفحة اللي بتفتح أول واحدة.</p>
    <p>أهم حاجة: أسماء الملفات في <code>file</code> هي نفسها اللينكات اللي في الكود. لو غيّرت اسم ملف بعد الرفع، اللينك هيتكسر — غيّره في الكود كمان وارفع تاني.</p>

    <h2>٥. تشوفها على جهازك الأول</h2>
    <p>تقدر تفتح <code>index.html</code> بالدبل كليك وتشوف الشكل واللينكات بين الصفحات. لكن السلة والقوايم بتتخزن في المتصفح على أساس الموقع، فالأضمن تجرب من اللينك بعد الرفع — كده اللي هتشوفه هو اللي الزائر هيشوفه بالظبط.</p>

    <h2>٦. تعدّل بعد كده</h2>
    <p>الكود بتاعك هو الأصل، مش الملفات اللي طلعت منه. احتفظ بملف <code>.satr</code> عندك، وكل تعديل: افتح اللينك، الصق الكود، عدّل، Compile، نزّل، ارفع تاني. لو عايز تسيب نسخة لحد يشتغل عليها، ابعتهوله ملف <code>.satr</code> — هو بيلزقه في نفس اللينك ويكمّل.</p>

    <h2>٧. قبل ما تبعته لحد</h2>
    <ul class="plain">
      <li>افتح اللينك من الموبايل والكمبيوتر، ودوس على كل لينك بين الصفحات.</li>
      <li>ضيف حاجة للسلة من صفحة المنتجات، وافتح السلة، وامسح صف، وكمّل أوردر لحد الآخر.</li>
      <li>اتأكد إن كل الصفحات اللي في تاب الملفات اترفعت فعلًا، وإن الأسماء زي ما هي.</li>
      <li>شيل أي نص أو سعر أو رقم موبايل تجريبي، وحط الحقيقي.</li>
      <li>افتح تاب الكونسول مرة: لو فيه خطأ أحمر، الكمبايلر هيقولك رقم الأمر.</li>
    </ul>`));

  const tocEntries = [
    ['start', 'الفصل ١ — ابدأ هنا'],
    ['map', 'الفصل ٢ — خريطة اللغة'],
    ...GROUPS.map((group, index) => [group.id, `الفصل ${ar(index + 3)} — ${group.title}`]),
    ['multipage', `الفصل ${ar(GROUPS.length + 3)} — أكتر من صفحة وسلة واحدة`],
    ['projects', `الفصل ${ar(GROUPS.length + 4)} — مشاريع كاملة`],
    ['publish', `الفصل ${ar(GROUPS.length + 5)} — نزّل نسختك واشتغل بيها`],
  ];

  const html = `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8" />
<title>Star — دليل اللغة</title>
<style>
  @font-face { font-family: "Naskh"; src: url("file:///usr/share/fonts/truetype/noto/NotoNaskhArabic-Regular.ttf"); font-weight: 400; }
  @font-face { font-family: "Naskh"; src: url("file:///usr/share/fonts/truetype/noto/NotoNaskhArabic-Bold.ttf"); font-weight: 700; }
  @font-face { font-family: "SansAR"; src: url("file:///usr/share/fonts/truetype/noto/NotoSansArabic-Regular.ttf"); font-weight: 400; }
  @font-face { font-family: "SansAR"; src: url("file:///usr/share/fonts/truetype/noto/NotoSansArabic-Bold.ttf"); font-weight: 700; }
  @font-face { font-family: "LatinSans"; src: url("file:///usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf"); font-weight: 400; }
  @font-face { font-family: "LatinSans"; src: url("file:///usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf"); font-weight: 700; }
  @font-face { font-family: "Mono"; src: url("file:///usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"); font-weight: 400; }
  @font-face { font-family: "Mono"; src: url("file:///usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf"); font-weight: 700; }

  @page {
    size: A4;
    margin: 19mm 17mm 20mm;
    @top-left { content: "Star"; font-family: "LatinSans"; font-size: 9pt; font-weight: 700; color: #b4470c; }
    @top-right { content: "دليل اللغة"; font-family: "SansAR"; font-size: 9pt; color: #8a7f6d; }
    @bottom-center { content: counter(page, arabic-indic); font-family: "SansAR"; font-size: 9.5pt; color: #6f6759; }
  }
  @page cover { margin: 0; @top-left { content: none; } @top-right { content: none; } @bottom-center { content: none; } }

  * { box-sizing: border-box; }
  body { margin: 0; font-family: "Naskh", serif; font-size: 11.6pt; line-height: 1.85; color: #1c1710; background: #fff; }

  /* ---------- الغلاف ---------- */
  .cover { page: cover; height: 297mm; padding: 34mm 24mm 22mm; background: #f7f4ee; position: relative; page-break-after: always; }
  .cover .mark { font-size: 40pt; color: #b4470c; line-height: 1; }
  .cover h1 { font-family: "LatinSans"; font-size: 58pt; margin: 10mm 0 2mm; letter-spacing: -1px; color: #14110e; }
  .cover .sub { font-family: "SansAR"; font-size: 21pt; font-weight: 700; color: #1f3d2b; margin: 0 0 6mm; }
  .cover .tag { font-size: 13.5pt; color: #5b5145; max-width: 120mm; line-height: 1.9; margin: 0; }
  .cover .rule { height: 3px; width: 44mm; background: #b4470c; margin: 12mm 0 8mm; }
  .cover .meta { position: absolute; bottom: 24mm; right: 24mm; left: 24mm; font-family: "SansAR"; font-size: 10.5pt; color: #6f6759; border-top: 1px solid #ddd3c2; padding-top: 5mm; }
  .cover .meta span { margin-inline-end: 10mm; }
  .cover .badge { display: inline-block; background: #1f3d2b; color: #f7f4ee; font-family: "SansAR"; font-size: 10pt; font-weight: 700; border-radius: 999px; padding: 2mm 6mm; margin-top: 10mm; }

  /* ---------- الفهرس ---------- */
  .toc-page { page-break-after: always; }
  .toc-page h1 { font-family: "SansAR"; font-size: 26pt; margin: 0 0 2mm; }
  .toc-page .note { color: #6f6759; font-size: 10.8pt; margin: 0 0 8mm; }
  ul.toc { list-style: none; padding: 0; margin: 0; }
  ul.toc li { margin: 0 0 3.2mm; }
  ul.toc a { text-decoration: none; color: #1c1710; display: flex; align-items: baseline; gap: 2mm; font-size: 12.2pt; }
  ul.toc .t { font-family: "SansAR"; font-weight: 700; }
  ul.toc .dots { flex: 1; border-bottom: 1.5px dotted #cfc3ae; transform: translateY(-2px); }
  ul.toc .pg { font-family: "SansAR"; color: #b4470c; font-weight: 700; min-width: 8mm; text-align: left; }

  /* ---------- الفصول ---------- */
  .chapter { page-break-before: always; }
  .marker { font-size: 3px; color: #ffffff; line-height: 1; direction: ltr; }
  .ch-head { border-bottom: 2px solid #b4470c; padding-bottom: 3mm; margin-bottom: 6mm; }
  .ch-num { font-family: "SansAR"; font-size: 10pt; font-weight: 700; color: #b4470c; letter-spacing: 0.4px; }
  .chapter h1 { font-family: "SansAR"; font-size: 24pt; margin: 1mm 0 0; color: #14110e; }
  .chapter h2 { font-family: "SansAR"; font-size: 14pt; margin: 8mm 0 2mm; color: #1f3d2b; page-break-after: avoid; }
  .chapter h3 { font-family: "SansAR"; font-size: 12pt; margin: 6mm 0 2mm; color: #b4470c; page-break-after: avoid; }
  p { margin: 0 0 3mm; }
  .lead { font-size: 12.4pt; color: #2c2419; }
  .count { font-family: "SansAR"; font-size: 9.5pt; color: #8a7f6d; margin: 0 0 5mm; }
  code { font-family: "Mono"; font-size: 9.6pt; background: #f2ece1; border-radius: 4px; padding: 0.4mm 1.6mm; direction: ltr; unicode-bidi: isolate; }
  .url { font-family: "Mono"; font-size: 9.6pt; background: #1f3d2b; color: #f7f4ee; border-radius: 4px; padding: 0.6mm 2mm; }
  ul.plain { margin: 0 0 4mm; padding-inline-start: 5mm; }
  ul.plain li { margin-bottom: 1.6mm; }

  /* ---------- عناصر اللغة ---------- */
  .entry { page-break-inside: avoid; border: 1px solid #e6dfd1; border-radius: 3mm; padding: 4mm 4.5mm; margin-bottom: 5mm; background: #fffdf9; }
  .entry-head { display: flex; align-items: baseline; gap: 3mm; flex-wrap: wrap; margin-bottom: 2.5mm; }
  .name { font-family: "Mono"; font-weight: 700; font-size: 10.5pt; background: #1f3d2b; color: #f7f4ee; border-radius: 2mm; padding: 1mm 2.6mm; }
  .what { font-size: 11.4pt; color: #2c2419; }
  .syntax { font-family: "Mono"; font-size: 9.4pt; background: #f7f4ee; border: 1px dashed #d9cdb8; border-radius: 2mm; padding: 2mm 3mm; margin-bottom: 2.5mm; color: #4a3d2c; white-space: pre-wrap; }
  pre.code { font-family: "Mono"; font-size: 9pt; line-height: 1.6; background: #f4f1ea; border-inline-start: 1.2mm solid #b4470c; border-radius: 2mm; padding: 3mm 3.5mm; margin: 0; white-space: pre-wrap; word-break: break-word; color: #241d15; }
  pre.code.tall { font-size: 8.6pt; }
  pre.code.err { background: #fbeeea; border-inline-start-color: #b3261e; }
  .err-sample { background: #fbeeea; border: 1px solid #e6c3ba; border-radius: 2mm; padding: 3mm; font-size: 10.6pt; color: #7a231a; margin-bottom: 4mm; }

  /* ---------- جداول ---------- */
  table { width: 100%; border-collapse: collapse; margin-bottom: 5mm; }
  table.map { font-size: 10.2pt; margin-bottom: 3mm; }
  table.map td { border-bottom: 1px solid #eee7d9; padding: 1.6mm 2mm; vertical-align: top; }
  table.map td.k { font-family: "Mono"; font-size: 9pt; color: #1f3d2b; font-weight: 700; white-space: nowrap; width: 32mm; direction: ltr; unicode-bidi: isolate; text-align: right; }
  table.errors { font-size: 10.2pt; }
  table.errors th { background: #f2ece1; font-family: "SansAR"; font-size: 10pt; text-align: right; padding: 2mm; border: 1px solid #e6dfd1; }
  table.errors td { border: 1px solid #e6dfd1; padding: 2mm; vertical-align: top; }

  /* ---------- المشاريع ---------- */
  .project { page-break-inside: avoid; margin-bottom: 9mm; }
  .project.long { page-break-inside: auto; }
  .project .part { margin-bottom: 6mm; }
  .project .part h3 { margin-top: 6mm; }
  .project h2 { border-bottom: 1px solid #e6dfd1; padding-bottom: 1.5mm; }
  .try { font-size: 10.6pt; color: #1f3d2b; background: #eef3ee; border-radius: 2mm; padding: 2.5mm 3mm; }
</style>
</head>
<body>

<section class="cover">
  <div class="mark">★</div>
  <h1>Star</h1>
  <p class="sub">دليل اللغة الكامل</p>
  <div class="rule"></div>
  <p class="tag">لغة برمجة بتتكتب أمر لكل حاجة: الصفحة والستايل والحركة في ملف واحد، كلماتها إنجليزي وكل اللي بتشوفه عربي. الكتاب ده بياخدك من أول أمر لحد محل كامل بخمس صفحات، وبيوريك إزاي تنزّله وترفعه على لينك بتاعك.</p>
  <div class="badge">بيشتغل في المتصفح — مفيش تثبيت</div>
  <div class="meta">
    <span>satr-lang.surge.sh</span>
    <span>النسخة 0.3</span>
    <span>${esc(today)}</span>
    <span>اتعمل في Arab Work</span>
  </div>
</section>

<section class="toc-page">
  <h1>الفهرس</h1>
  <p class="note">كل فصل بيبدأ في صفحة جديدة. أرقام الصفحات اللي على الشمال هي صفحة بداية كل فصل.</p>
  <ul class="toc">
    ${tocEntries.map(([id, title]) => tocRow(id, title, pages)).join('\n    ')}
  </ul>
</section>

${chapters.join('\n')}

</body>
</html>`;

  return html;
}

function render(pages) {
  fs.mkdirSync(bookDir, { recursive: true });
  fs.writeFileSync(htmlPath, buildHtml(pages), 'utf8');
  const tmpPdf = path.join(bookDir, 'pass.pdf');
  execFileSync('google-chrome', [
    '--headless', '--disable-gpu', '--no-sandbox', '--no-pdf-header-footer',
    `--print-to-pdf=${tmpPdf}`, `file://${htmlPath}`,
  ], { stdio: 'ignore' });
  return tmpPdf;
}

function pageMap(pdf) {
  const text = execFileSync('pdftotext', [pdf, '-'], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  const pages = text.split('\f');
  const found = {};
  pages.forEach((pageText, index) => {
    for (const match of pageText.matchAll(/MK-([a-z-]+)-END/g)) found[match[1]] = index + 1;
  });
  return found;
}

let pages = {};
let pdf = render(pages);
for (let pass = 0; pass < 4; pass++) {
  const found = pageMap(pdf);
  const same = Object.keys(found).length === Object.keys(pages).length
    && Object.entries(found).every(([id, page]) => pages[id] === page);
  if (same) break;
  pages = found;
  pdf = render(pages);
}

fs.copyFileSync(pdf, finalPdf);
fs.rmSync(pdf, { force: true });

const pageCount = execFileSync('pdfinfo', [finalPdf], { encoding: 'utf8' }).match(/Pages:\s+(\d+)/)[1];
console.log(`book built: ${finalPdf} — ${pageCount} pages`);
console.log(`chapters start on: ${Object.entries(pages).map(([id, page]) => `${id}=${page}`).join(', ')}`);

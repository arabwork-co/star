<p align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="brand/logo-horizontal-dark.svg"><img src="brand/logo-horizontal.svg" width="300" alt="Star"></picture></p>

# Star — لغة برمجة صغيرة تقراها زي الكلام

**أمر واحد في السطر. الكلمات إنجليزي، واللي بيتكتب على الشاشة عربي. ولو حبيت، نفس الملف يطلع محل كامل بخمس صفحات.**

[ابدأ هنا](https://satr-lang.surge.sh/start/) · [جرّبها في المتصفح](https://satr-lang.surge.sh/) · [الحلقات الثمانية](https://satr-lang.surge.sh/learn/) · [دليل اللغة PDF](https://satr-lang.surge.sh/guide.pdf) · [الدوكس الكاملة](https://satr-lang.surge.sh/docs/) · [مثال المحل بخمس صفحات](https://satr-lang.surge.sh/shop/)

![Star playground](docs/screenshots/playground.png)

> **جديد هنا؟** [ابدأ هنا](https://satr-lang.surge.sh/start/) — صفحة واحدة فيها إيه هي Star في ٣ سطور، واللي بتعمله فعلاً، والحلقات الثمانية، و[دليل اللغة PDF](https://satr-lang.surge.sh/guide.pdf).

## إيه هي Star؟

Star لغة كلماتها إنجليزي وكل اللي بيتكتب على الشاشة عربي. أمر واحد في كل مرة، والمسافة اللي في أول الأمر بتخلي الأمر جوه اللي فوقه — زي ما HTML بتعمل بالتاجز.

تقدر تكتب بيها برامج عادية (متغيرات، شروط، لف، دوال)، أو تبني صفحة واحدة، أو تطبيق كامل بأكتر من صفحة — بسلة وأوردرات ولينكات بين الصفحات. ولو كتبت `store`، الملف بيتحوّل لصفحة محل حقيقية بأقسام وأصناف وأسعار.

الكمبايلر بيترجم ملف `.satr` لـ JavaScript عادي، يشتغل على Node وعلى المتصفح.

## أول برنامج

```satr
# examples/calculator.satr
let a = 12
let b = 4

print "add: " + (a + b)
print "subtract: " + (a - b)
print "multiply: " + (a * b)
print "divide: " + (a / b)
print "remainder: " + (a % b)
```

```
add: 16
subtract: 8
multiply: 48
divide: 3
remainder: 0
```

## تشغيلها في ٣ خطوات

محتاج **Node.js نسخة 18 أو أحدث** — نزّله من [nodejs.org](https://nodejs.org) وسيبه يتثبت. (الكود اتجرب على 22.) مفيش أي حاجة تانية: مفيش `npm install` للفولدر، ومفيش مكتبات خارجية.

1. فك ضغط الفولدر، وافتح التيرمنال (CMD أو PowerShell على ويندوز) جواه.
2. شغّل أول برنامج من غير أي تثبيت:

   ```
   node bin\star.mjs run examples\calculator.satr
   ```

3. عايز تكتب `star` بس من أي مكان؟ اعمل تثبيت محلي مرة واحدة:

   ```
   npm install -g .
   ```

   وبعد كده من أي فولدر:

   ```
   star run examples/calculator.satr
   ```

> **ويندوز:** الأوامر دي في CMD أو PowerShell، والمسار بالـ `\`. على ماك ولينكس خليها `node bin/star.mjs` و`examples/calculator.satr`.
>
> لو `npm install -g` عمل مشكلة صلاحيات على ويندوز، شغّل CMD مرة واحدة «As administrator»، أو سيبها خالص واستخدم `node bin\star.mjs` في كل مرة — شغالة زي ما هي.

## الأوامر

| الأمر | بيعمل إيه |
| --- | --- |
| `star run file.satr` | بيترجم الملف وينفذه على طول |
| `star check file.satr` | بيتأكد من الملف ويقولك الأخطاء من غير ما ينفذ |
| `star build file.satr -o out.js` | بيطلّع ملف JavaScript تقدر تشغله بـ `node out.js` أو تحطه في أي صفحة |
| `star build file.satr --web out` | بيبني الموقع: `out/index.html`، وملف لكل صفحة كتبتها بـ `file` |
| `star --help` | كل الأوامر |
| `star --version` | رقم النسخة |

## أول برنامج تكتبه بنفسك

اكتب في ملف اسمه `hello.satr`:

```
let price = 175
let qty = 2
print price * qty

if price > 100
  print "غالي"
else
  print "رخيص"

repeat 3
  print "أهلاً"
```

وشغّله:

```
node bin\star.mjs run hello.satr
```

## صفحة واحدة

```
page "صفحتي"
  header
    title "أهلاً" size 32
    text "دي أول صفحة بكتبها بلغة Star" size 15
  section "منتجات"
    item "قهوة ٢٥٠ جم" 120 format "arabic"
    item "شاي" 75 format "arabic"
  button "اطلب"
```

```
node bin\star.mjs build mypage.satr --web out
```

افتح `out\index.html`: صفحة كاملة — عنوان ونص وأصناف بأسعارها وزرار. مفيش ملف CSS ومفيش JavaScript مكتوب بإيدك: الستايل والحركة بيتكتبوا في نفس أمر العنصر.

## أكتر من صفحة — تطبيق محل كامل

كل صفحة أمر `page`، واللي بيفرّقها عن بعضها `file`. البيانات (السلة والأوردرات) بتتخزن في المتصفح باسم واحد، فبتفضل معاك وانت بتنقل بين الصفحات.

```
page "الرئيسية"
  header
    title "متجر النور" size 30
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

on click "أضف قهوة"
  add to "cart" name "قهوة ٢٥٠ جم" price 120 qty 1 details "١ × 120 جنيه"
  go "cart.html"
```

```
node bin\star.mjs build shop.satr --web out
```

هتلاقي في `out` تلات ملفات: `index.html` و`products.html` و`cart.html`. ارفعهم مع بعض على أي استضافة، واللينكات بينهم شغالة، والسلة شايلة اللي ضفته.

**مثال كامل جاهز:** `examples/shop-app.satr` — محل بن بخمس صفحات (رئيسية، منتجات، تفاصيل منتج، سلة، إتمام أوردر)، ٢٩٨ أمر:

```
node bin\star.mjs build examples\shop-app.satr --web out
```

بيطلّع خمس ملفات: `index.html` · `products.html` · `product.html` · `cart.html` · `checkout.html`. نسخته الشغالة على النت: [satr-lang.surge.sh/shop](https://satr-lang.surge.sh/shop).

![المحل بخمس صفحات](docs/screenshots/shop.png)

## الكلمات كلها

| الكلمة | بتعمل إيه | مثال |
| --- | --- | --- |
| `store` | يبدأ مستند محل (اسم، تليفون، واتساب، عنوان، عملة) | `store "فطير بابا"` |
| `section` / `item` | قسم جوه المحل، وصنف بسعره | `item "كولا" 15` |
| `page` | يبدأ صفحة؛ الأول `index.html` والباقي بـ `file` | `page "السلة" file "cart.html"` |
| `header` / `section` / `row` / `column` / `card` | ترتيب المحتوى | `section "منتجات"` |
| `title` / `text` / `item` / `button` / `link` / `image` | عناصر الصفحة | `item "شاي" 15 format "arabic"` |
| `form` / `input` / `select` / `option` / `send` | الفورم (`keep` بيخلي القيم تفضل بعد الإرسال) | `form "الحساب" keep` |
| `list` | قايمة محفوظة في المتصفح | `list "cart" empty "فاضية" meta "details"` |
| `add to` | تضيف صف للقايمة | `add to "cart" name "قهوة" price 120 qty 1` |
| `clear` | تفضي قايمة | `clear "cart"` |
| `total` | مجموع خانة، وبالضرب لو حبيت | `total "cart" field "price" times "qty"` |
| `query` | تقرا قيمة من لينك الصفحة | `show "قهوة" if query "p" == "coffee"` |
| `on click` / `on send` | حركة على زرار أو فورم | `on click "أضف"` |
| `show` / `hide` / `set` / `go` | تظهر، تخفي، تغيّر، تنقل | `go "cart.html"` |
| `install` | تخلي الصفحة تطبيق يتثبت | `install "مصاريفي"` |
| `let` / `print` | متغير وطباعة | `let total = price * 2` |
| `if` / `else if` / `else` | قرار | `if total > 300` |
| `repeat` / `while` / `break` | لف | `repeat 3` |
| `function` / `return` | دالة بترجع قيمة | `function tax(x)` |
| `#` | تعليق، مش بيتنفذ | `# ملاحظة` |

**العمليات:** `+` (جمع أو لصق نصوص) · `-` · `*` · `/` · `%`
**المقارنة:** `==` · `!=` · `>` · `<` · `>=` · `<=`
**المنطق:** `and` · `or` · `not`
**القيم:** `5` · `3.5` · `"نص"` · `true` · `false` · `[1, 2, 3]` · `list[0]`
**دوال جاهزة:** `ask` · `number` · `text` · `length` · `round` · `abs` · `sqrt` · `max` · `min` · `random`

الفهرس الكامل — كل كلمة وخاصية بشرح ومثال، وجنبها زرار «جرّبه» بيفتحه في المتصفح — على [satr-lang.surge.sh/docs](https://satr-lang.surge.sh/docs).

![الدوكس](docs/screenshots/docs.png)

## حلقات الشرح

ثمان حلقات بالعربي، بالترتيب، كل واحدة بتعلّمك حاجة واحدة. وكود كل حلقة جاهز تجربه في المحرر من صفحة [تعلّم Star](https://satr-lang.surge.sh/learn).

القناة: [Arab work code على يوتيوب](https://www.youtube.com/@mohanedmohamed-w7p)

| # | الحلقة | بتعلّمك إيه |
| --- | --- | --- |
| ١ | [السعر و الكميه](https://www.youtube.com/watch?v=4wcHSiaN7gg) | الإجمالي من السعر × الكمية |
| ٢ | [المتغيرات و الانواع](https://www.youtube.com/watch?v=H25h4YoWJow) | الرقم والنص و true/false، وإزاي تسمّي القيمة |
| ٣ | [الشروط](https://www.youtube.com/watch?v=gKcofAcOj00) | if / else — البرنامج ياخد قرار |
| ٤ | [التكرار](https://www.youtube.com/watch?v=6XlFsjabPfQ) | repeat و while — نفس الأمر كذا مرة |
| ٥ | [الدوال](https://www.youtube.com/watch?v=yj_GbDOIz8o) | function / return — حساب متكرر مرة واحدة |
| ٦ | [اول صفحه](https://www.youtube.com/watch?v=Va5xRmI4zsE) | أول صفحة كاملة بـ page |
| ٧ | [بناء محل و أسعاره](https://www.youtube.com/watch?v=EbMG7UMrWYM) | ملف store بأقسام وأصناف وأسعار |
| ٨ | [من صفحه الي تطبيق ويب](https://www.youtube.com/watch?v=ZhcRNWhR8to) | أكتر من صفحة ولينكات بينهم |

## الأخطاء

الكمبايلر بيقولك رقم الأمر ونصه وإيه اللي تصلحه:

```
خطأ hello.satr:3  السعر «abc» مش رقم
  item "Cola" abc
  تلميح: السعر أرقام بس، مثال: 175 أو 12.5
```

ولو الغلط وقت التشغيل (زي متغير مش موجود):

```
خطأ وقت التشغيل في الأمر 2
  print b
  المتغير «b» مش موجود
  تلميح: اعمله الأول: let b = ...
```

## التستات

```
node test/run-tests.mjs
```

**٢١٣ فحص، كلهم بيعدّوا.** بتغطي الكمبايلر والأخطاء والـ JavaScript اللي بيطلع، الصفحات والستايل، الفورم والقوايم والسلة، تعدد الصفحات، التطبيق اللي بيتثبت، مثال المحل كامل، والدوكس والموقع نفسه.

## اللي جوه الفولدر

```
bin/star.mjs      الأمر اللي بتكتبه في التيرمنال
src/lexer.mjs     بيقسّم الأمر لكلمات
src/parser.mjs    بيبني الشجرة ويتأكد من القواعد
src/compiler.mjs  بيترجم الشجرة لـ JavaScript
src/runtime.mjs   الدوال اللي البرنامج المترجم بيستخدمها
src/pageview.mjs  بيبني الصفحة والموقع (ملف لكل صفحة)
src/storeview.mjs بيبني صفحة المحل من ملف المحل
src/spec.mjs      تعريف اللغة: كل كلمة بشرحها ومثالها
src/cli.mjs       أوامر التيرمنال
examples/         أمثلة جاهزة: calculator, calculator-app, functions, guess, landing, shop, page-shop, shop-app, masarify
test/             التستات الكاملة
web/              الموقع اللي على النت: البلاي جراوند والدوكس والتيرمنال وصفحة ابدأ هنا
web/start/        صفحة «ابدأ هنا» — الباب الواحد للتعريف باللغة
web/guide.pdf     دليل اللغة الكامل (PDF، ١٣ فصل)
tools/            اللي بيبني الدوكس والكتاب من src/spec.mjs
docs/screenshots/ صور الموقع اللي في الـ README
```

## أسئلة سريعة

**أقدر أستخدمه على الموبايل؟** أيوه — نفس اللغة في المتصفح على [satr-lang.surge.sh](https://satr-lang.surge.sh)، تكتب وتشوف النتيجة من غير تثبيت حاجة.

**الموقع اللي بيطلع بيشتغل فين؟** أي استضافة ملفات ثابتة: Netlify Drop أو GitHub Pages أو Surge أو استضافة عادية. ارفع الفولدر كله، وخلي `index.html` هي أول صفحة، وما تغيّرش أسماء الملفات لأن اللينكات بتشاور عليها بالاسم.

**بيشتغل على ويندوز؟** أيوه. كل حاجة شغالة، ما عدا سؤال `ask` في التيرمنال — ده محتاج `sh` (شغال على ماك ولينكس وأغلب بيئات ويندوز الحديثة). لو وقف عندك، شغّل البرنامج في صفحة المتصفح بدل التيرمنال.

**عايز أضيف كلمة جديدة للغة؟** الكلمة بتتضاف في `src/parser.mjs` (القراءة) و`src/compiler.mjs` (الترجمة) و`src/spec.mjs` (الشرح والمثال)، وبعدها `node test/run-tests.mjs` بيقولك لو الدوكس ناقصة حاجة.

---

# Star — a small language you can read

**One instruction per line. English keywords, Arabic on the screen. And if you want, the same file builds a five-page shop.**

[Start here](https://satr-lang.surge.sh/start/) · [Try it in the browser](https://satr-lang.surge.sh/) · [The eight video episodes](https://satr-lang.surge.sh/learn/) · [Language guide PDF](https://satr-lang.surge.sh/guide.pdf) · [Full docs](https://satr-lang.surge.sh/docs/) · [Five-page shop demo](https://satr-lang.surge.sh/shop/)

Star is a tiny programming language. Every keyword is English, the text you put on screen is whatever you write — Arabic, English, anything. One instruction per line, and indentation decides what belongs to what, the way HTML nests tags.

You can write ordinary programs (variables, conditions, loops, functions), a single page, or a full multi-page app with a cart, orders and links between pages. A `store` block turns a plain description into a real shop page with sections, items and prices.

The compiler turns a `.satr` file into plain JavaScript that runs on Node and in the browser. No dependencies, nothing to install.

## Example

```satr
# examples/calculator.satr
let a = 12
let b = 4

print "add: " + (a + b)
print "subtract: " + (a - b)
print "multiply: " + (a * b)
print "divide: " + (a / b)
print "remainder: " + (a % b)
```

```
add: 16
subtract: 8
multiply: 48
divide: 3
remainder: 0
```

## Run it

You need **Node.js 18 or newer** ([nodejs.org](https://nodejs.org)). There is no `npm install` and no third-party library.

```
node bin/star.mjs run examples/calculator.satr
```

To get the `star` command anywhere, install it once:

```
npm install -g .
star run examples/calculator.satr
```

On Windows use `node bin\star.mjs` and backslashes in paths.

## Commands

| Command | What it does |
| --- | --- |
| `star run file.satr` | Compile the file and run it |
| `star check file.satr` | Check the file and report errors without running |
| `star build file.satr -o out.js` | Emit plain JavaScript you can run with `node out.js` or drop in a page |
| `star build file.satr --web out` | Build the site: `out/index.html` plus one file per `page` |
| `star --help` | Every command |
| `star --version` | Version |

## One page

```
page "My page"
  header
    title "Hello" size 32
    text "My first page in Star" size 15
  section "Products"
    item "Coffee 250g" 120 format "arabic"
    item "Tea" 75 format "arabic"
  button "Order"
```

```
node bin/star.mjs build mypage.satr --web out
```

Open `out/index.html` and you get a finished page: heading, text, priced items and a button. You write no CSS and no JavaScript — styling and behaviour are written on the same line as the element.

## Many pages — a whole shop

Each page is a `page`, and `file` gives it its file name. Data (cart, orders) lives in the browser under one name, so it survives moving between pages.

```
page "Home"
  header
    title "Al Noor Store" size 30
    row
      link "products.html" text "Products"
      link "cart.html" text "Cart"

page "Products" file "products.html"
  header
    title "Our products" size 26
  button "Add coffee"
  total "cart" field "price" times "qty" text "Cart total" format "arabic"

on click "Add coffee"
  add to "cart" name "Coffee 250g" price 120 qty 1
  go "cart.html"
```

A complete, real example ships in the repo: `examples/shop-app.satr` — a five-page coffee-roaster shop (home, products, product detail, cart, checkout) in 298 instructions.

```
node bin/star.mjs build examples/shop-app.satr --web out
```

The live build is at [satr-lang.surge.sh/shop](https://satr-lang.surge.sh/shop).

![Five-page shop](docs/screenshots/shop.png)

## Videos

Eight short episodes in Arabic, in order, each teaching one thing — and each episode's code opens ready to run in the playground: [satr-lang.surge.sh/learn](https://satr-lang.surge.sh/learn). Channel: [Arab work code](https://www.youtube.com/@mohanedmohamed-w7p).

## Tests

```
node test/run-tests.mjs
```

213 checks, all passing: the compiler and its errors, the JavaScript it emits, pages and styling, forms and lists and the cart, multi-page builds, the installable app, the full shop example, and the docs site itself.

## Project layout

```
bin/star.mjs      the terminal command
src/lexer.mjs     splits a line into tokens
src/parser.mjs    builds the tree and checks the grammar
src/compiler.mjs  turns the tree into JavaScript
src/runtime.mjs   helpers the compiled program calls
src/pageview.mjs  builds a page and a site (one file per page)
src/storeview.mjs builds a shop page from a store document
src/spec.mjs      the language definition: every keyword with an example
src/cli.mjs       the terminal commands
examples/         ready-made programs and shops
test/             the full test suite
web/              the live site: playground, docs, terminal
tools/            docs and book builders driven by src/spec.mjs
docs/screenshots/ screenshots used in this README
```

## License

MIT — see [LICENSE](LICENSE). Copyright (c) 2026 Mohaned Mohamed.

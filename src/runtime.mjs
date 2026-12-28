// The runtime that gets embedded in every compiled program.
// Keep this string free of backticks and ${ so it can live in a template literal.

export const RUNTIME = String.raw`
var __satr = (function () {
  var IS_NODE = typeof process !== "undefined" && process.versions && process.versions.node;
  var SRC = [];

  function typeName(value) {
    if (value === null || value === undefined) return "لا شيء";
    if (Array.isArray(value)) return "قائمة";
    if (typeof value === "number") return "رقم";
    if (typeof value === "string") return "نص";
    if (typeof value === "boolean") return "صح/غلط";
    if (typeof value === "function") return "دالة";
    return "حاجة";
  }

  function format(value) {
    if (value === null || value === undefined) return "لا شيء";
    if (typeof value === "number") {
      if (!isFinite(value)) return "رقم مش معروف";
      return String(Math.round(value * 1e6) / 1e6);
    }
    if (typeof value === "boolean") return value ? "true" : "false";
    if (typeof value === "string") return value;
    if (Array.isArray(value)) return "[" + value.map(format).join(", ") + "]";
    if (typeof value === "function") return "دالة " + (value.name || "بدون اسم");
    return String(value);
  }

  function truthy(value) {
    if (value === null || value === undefined) return false;
    if (typeof value === "boolean") return value;
    if (typeof value === "number") return value !== 0;
    if (typeof value === "string") return value.length > 0;
    if (Array.isArray(value)) return value.length > 0;
    return true;
  }

  function satrError(message, hint, line, text) {
    var error = new Error(message);
    error.name = "SatrError";
    error.satrMessage = message;
    error.satrHint = hint || "";
    error.satrLine = line;
    error.satrText = text || "";
    return error;
  }

  function readLine(promptText) {
    if (!IS_NODE) {
      if (typeof window !== "undefined" && window.prompt) {
        var answer = window.prompt(promptText);
        return answer === null ? "" : answer;
      }
      return "";
    }
    try {
      var childProcess = require("child_process");
      process.stdout.write(promptText);
      var out = childProcess.execFileSync("sh", ["-c", "IFS= read -r line; printf %s \"$line\""], {
        stdio: ["inherit", "pipe", "inherit"],
      });
      return String(out);
    } catch (error) {
      return "";
    }
  }

  var api = {
    line: 0,
    steps: 0,
    maxSteps: 1000000,
    setSource: function (lines) { SRC = lines; },
    fail: function (message, hint) {
      throw satrError(message, hint, this.line, SRC[this.line - 1] || "");
    },
    tick: function () {
      this.steps++;
      if (this.steps > this.maxSteps) {
        this.fail("البرنامج مش بيخلص", "اتأكد إن شرط الحلقة بيتغير جواها، أو استخدم break.");
      }
    },
    repeatCount: function (value) {
      if (typeof value !== "number") this.fail("«repeat» محتاجة رقم", "مثال: repeat 3");
      return Math.floor(value);
    },
    format: format,
    truthy: truthy,
    print: function (value) {
      var text = format(value);
      if (typeof window !== "undefined" && window.__satrPage && window.__satrPage.printLine) {
        window.__satrPage.printLine(text);
        return;
      }
      console.log(text);
    },
    add: function (a, b) {
      if (typeof a === "string" || typeof b === "string") return format(a) + format(b);
      if (typeof a === "number" && typeof b === "number") return a + b;
      if (Array.isArray(a) && Array.isArray(b)) return a.concat(b);
      this.fail("مش بنقدر نجمع " + typeName(a) + " مع " + typeName(b), "الجمع بيشتغل على رقمين أو نصين.");
    },
    sub: function (a, b) { return this.math2("-", a, b); },
    math2: function (op, a, b) {
      if (typeof a !== "number" || typeof b !== "number") {
        this.fail("الحساب محتاج أرقام، لقيت " + typeName(a) + " و" + typeName(b), "اتأكد إن القيمتين أرقام.");
      }
      if (op === "-") return a - b;
      if (op === "*") return a * b;
      if (op === "/") {
        if (b === 0) this.fail("مش بنقسم على صفر", "شوف القيمة اللي على يمين علامة القسمة.");
        return a / b;
      }
      if (op === "%") {
        if (b === 0) this.fail("مش بنقسم على صفر", "شوف القيمة اللي على يمين علامة الباقي.");
        return a % b;
      }
      return a;
    },
    mul: function (a, b) { return this.math2("*", a, b); },
    div: function (a, b) { return this.math2("/", a, b); },
    mod: function (a, b) { return this.math2("%", a, b); },
    neg: function (value) {
      if (typeof value !== "number") this.fail("السالب محتاج رقم، لقيت " + typeName(value), "شوف القيمة اللي بعد علامة -.");
      return -value;
    },
    eq: function (a, b) {
      if (typeof a === "number" && typeof b === "number") return a === b;
      if (typeof a === "boolean" || typeof b === "boolean") return truthy(a) === truthy(b);
      return format(a) === format(b);
    },
    ne: function (a, b) { return !this.eq(a, b); },
    compare: function (op, a, b) {
      var sameKind = (typeof a === "number" && typeof b === "number") || (typeof a === "string" && typeof b === "string");
      if (!sameKind) {
        this.fail("مقارنة مش مظبوطة: " + typeName(a) + " مع " + typeName(b) + " بـ " + op, "قارن رقمين برقمين، أو نصين بنصين.");
      }
      if (op === ">") return a > b;
      if (op === "<") return a < b;
      if (op === ">=") return a >= b;
      return a <= b;
    },
    gt: function (a, b) { return this.compare(">", a, b); },
    lt: function (a, b) { return this.compare("<", a, b); },
    ge: function (a, b) { return this.compare(">=", a, b); },
    le: function (a, b) { return this.compare("<=", a, b); },
    and: function (a, b) { return truthy(a) ? truthy(b) : false; },
    or: function (a, b) { return truthy(a) ? true : truthy(b); },
    not: function (a) { return !truthy(a); },
    index: function (target, index) {
      if (typeof index !== "number") this.fail("الفهرس لازم يكون رقم", "مثال: items[0] هو أول عنصر.");
      var list = typeof target === "string" ? Array.from(target) : target;
      if (!Array.isArray(list)) this.fail("مش بنقدر ناخد عنصر من " + typeName(target), "الفهرسة بتشتغل على القوائم والنصوص بس.");
      if (index < 0 || index >= list.length) {
        this.fail("مفيش عنصر رقم " + index + " (الطول " + list.length + ")", "العد بيبدأ من 0.");
      }
      return list[index];
    },
    ask: function (question) { return readLine(format(question)); },
    number: function (value) {
      var text = format(value).trim()
        .replace(/[\u0660-\u0669]/g, function (d) { return String(d.charCodeAt(0) - 0x0660); })
        .replace(/[\u06F0-\u06F9]/g, function (d) { return String(d.charCodeAt(0) - 0x06F0); })
        .replace(/\u066B/g, '.')
        .replace(/[\u066C\u060C]/g, '');
      var parsed = Number(text);
      if (text === "" || isNaN(parsed) || !/^-?\d+(\.\d+)?$/.test(text)) {
        this.fail("مش عارف أحوّل «" + format(value) + "» لرقم", "اكتب رقم زي 12 أو 12.5 من غير أي حروف أو نقط زيادة.");
      }
      return parsed;
    },
    text: function (value) { return format(value); },
    length: function (value) {
      if (typeof value === "string") return value.length;
      if (Array.isArray(value)) return value.length;
      this.fail("«length» بتشتغل على نص أو قائمة، مش على " + typeName(value), "مثال: length(\"أهلاً\")");
    },
    round: function (value) {
      if (typeof value !== "number") this.fail("«round» محتاجة رقم، لقيت " + typeName(value), "ابعت رقم.");
      return Math.round(value);
    },
    abs: function (value) {
      if (typeof value !== "number") this.fail("«abs» محتاجة رقم، لقيت " + typeName(value), "ابعت رقم.");
      return Math.abs(value);
    },
    sqrt: function (value) {
      if (typeof value !== "number") this.fail("«sqrt» محتاجة رقم، لقيت " + typeName(value), "ابعت رقم.");
      return Math.sqrt(value);
    },
    max: function (a, b) {
      if (typeof a !== "number" || typeof b !== "number") this.fail("«max» محتاجة رقمين", "مثال: max(1, 2)");
      return Math.max(a, b);
    },
    min: function (a, b) {
      if (typeof a !== "number" || typeof b !== "number") this.fail("«min» محتاجة رقمين", "مثال: min(1, 2)");
      return Math.min(a, b);
    },
    random: function (a, b) {
      if (typeof a !== "number" || typeof b !== "number") this.fail("«random» محتاجة رقمين", "مثال: random(1, 10)");
      var low = Math.ceil(a);
      var high = Math.floor(b);
      if (high < low) this.fail("«random» محتاجة الرقم الأول أصغر من التاني", "مثال: random(1, 10)");
      return low + Math.floor(Math.random() * (high - low + 1));
    },
    findElement: function (label) {
      if (typeof document === "undefined") return null;
      var all = document.querySelectorAll("[data-satr]");
      for (var i = 0; i < all.length; i++) {
        if (all[i].getAttribute("data-satr") === label) return all[i];
      }
      return null;
    },
    onClick: function (label, handler) {
      if (typeof document === "undefined") return;
      var element = this.findElement(label);
      if (element) element.addEventListener("click", handler);
    },
    setText: function (label, value) {
      if (typeof document === "undefined") return;
      var element = this.findElement(label);
      if (element) element.textContent = value;
    },
    go: function (url) {
      if (typeof window !== "undefined") window.location.href = String(url);
    },
    onSend: function (label, handler) {
      if (typeof window !== "undefined" && window.__satrOnSend) window.__satrOnSend(String(label), handler);
    },
    setVisible: function (label, flag) {
      if (typeof window !== "undefined" && window.__satrPage && window.__satrPage.setVisible) {
        window.__satrPage.setVisible(String(label), !!flag);
      }
    },
    field: function (name) {
      if (typeof window !== "undefined" && window.__satrPage) return window.__satrPage.field(String(name));
      return "";
    },
    addRow: function (list, values) {
      if (typeof window !== "undefined" && window.__satrPage) window.__satrPage.addRow(String(list), values || null);
    },
    clearList: function (list) {
      if (typeof window !== "undefined" && window.__satrPage) window.__satrPage.clearList(String(list));
    },
    query: function (name) {
      try {
        if (typeof location === "undefined" || !location.search) return "";
        return new URLSearchParams(location.search).get(String(name)) || "";
      } catch (e) { return ""; }
    },
    report: function (error) {
      var message;
      var hint;
      var line;
      var text;
      if (error && error.satrMessage) {
        message = error.satrMessage;
        hint = error.satrHint;
        line = error.satrLine;
        text = error.satrText;
      } else if (error && error.name === "ReferenceError") {
        var name = String(error.message).split(" is not defined")[0];
        message = "المتغير «" + name + "» مش موجود";
        hint = "اعمله الأول: let " + name + " = ...";
        line = this.line;
        text = SRC[this.line - 1] || "";
      } else {
        message = (error && error.message) || String(error);
        hint = "";
        line = this.line;
        text = SRC[this.line - 1] || "";
      }
      var out = "\nخطأ وقت التشغيل في الأمر " + line + "\n";
      if (text) out += "  " + text + "\n";
      out += "  " + message + "\n";
      if (hint) out += "  تلميح: " + hint + "\n";
      if (IS_NODE) {
        console.error(out);
        process.exitCode = 1;
      } else if (typeof console !== "undefined") {
        console.error(out);
      }
    },
  };

  return api;
})();
`;

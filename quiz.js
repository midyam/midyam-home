(function () {
  "use strict";
  var letters = ["أ", "ب", "ج"];
  var numbers = ["١", "٢", "٣"];
  var questions = [
    { q: "وش اللي شاغل بالك هالفترة؟", a: [
      "ودي بسيدات يشبهوني، أتكلم معهم وأنا مرتاحة.",
      "عندي هدف أأجله من فترة، وأبغى ألتزم فيه هالمرة.",
      "عندي أكثر من مسار، وما أعرف وين أركز."
    ]},
    { q: "وش أكثر شي تحتاجينه اليوم؟", a: [
      "مساحة خفيفة، أحضرها بفضول وبدون التزام.",
      "رفقة عندهم نفس النية، ونمشي سوا خطوة بخطوة.",
      "أحد يجلس معي، ويرتب معي الصورة كاملة."
    ]},
    { q: "بعد ثلاث شهور، وش تتمنين يتغير؟", a: [
      "أحس بصِلة أعمق مع النساء اللي حولي.",
      "أشوف هدفي يتقدم فعلًا.",
      "يكون عندي طريقة عمل واضحة وتشبهني."
    ]}
  ];
  var results = {
    a: { label: "أغلب إجاباتك (أ)", title: "سُلالة", text: "شكل الصِلة هي اللي تحتاجينها اليوم. في سُلالة نجتمع مرة في الشهر على زوم، واللقاء مجاني، كل اللي عليك تحضرين دفتر وقلم.. وتفتحين قلبك.", button: "سجلي اهتمامك بسُلالة" },
    b: { label: "أغلب إجاباتك (ب)", title: "ترويسة", text: "أنتِ عارفة وش تبين، بس ينقصك الالتزام والرفقة. في ترويسة تحطين هدفك في الصدارة ثلاث شهور، مع سيدات عندهم نفس النية.", button: "سجلي اهتمامك للدفعة القادمة", href: "https://midyam.com/tarweesa#notify" },
    c: { label: "أغلب إجاباتك (ج)", title: "توليفة", text: "عندك الكثير تقدمينه، وتحتاجين مساحة ترتبينه فيها. في توليفة نجلس سوا في جلسات فردية، ونصمم طريقة عملك من خبراتك ومهاراتك وهباتك.", button: "ابدئي بالجلسة الاستكشافية", href: "https://salla.sa/midym/DpmzAlD" },
    mixed: { label: "إجاباتك متنوعة", title: "الجلسة الاستكشافية", text: "عادي تكون الصورة مو واضحة الحين. في 45 دقيقة نفهم احتياجك سوا، ونكتشف المساحة اللي تناسبك.", button: "احجزي الجلسة الاستكشافية", href: "https://salla.sa/midym/DpmzAlD" }
  };
  var open = document.getElementById("quiz-open");
  var panel = document.getElementById("quiz");
  var stage = document.getElementById("quiz-stage");
  var answers = [];
  var submitting = false;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  }
  function secondary(text, action) {
    var b = el("button", "quiz-secondary", text);
    b.type = "button";
    b.addEventListener("click", action);
    return b;
  }
  function settle(target) {
    target.focus({ preventScroll: true });
    var r = panel.getBoundingClientRect();
    if (r.top < 0 || r.bottom > window.innerHeight) {
      panel.scrollIntoView({ behavior: reduce.matches ? "auto" : "smooth", block: "start" });
    }
  }
  function close() {
    panel.hidden = true;
    open.hidden = false;
    open.setAttribute("aria-expanded", "false");
    if (!submitting && answers.length < 3) { answers = []; stage.replaceChildren(); }
    open.focus({ preventScroll: true });
  }
  function controls(items) {
    var row = el("div", "quiz-controls");
    items.forEach(function (i) { row.appendChild(i); });
    row.appendChild(secondary("إغلاق", close));
    stage.appendChild(row);
  }
  function showQuestion(i) {
    stage.replaceChildren();
    var q = questions[i];
    var field = el("div", "quiz-field");
    field.setAttribute("role", "group");
    var heading = el("h4", "quiz-question", numbers[i] + ". " + q.q);
    heading.id = "quiz-question";
    heading.tabIndex = -1;
    field.setAttribute("aria-labelledby", heading.id);
    field.appendChild(heading);
    q.a.forEach(function (answer, j) {
      var option = el("button", "quiz-option");
      option.type = "button";
      if (answers[i] === j) option.setAttribute("aria-pressed", "true");
      option.appendChild(el("span", "quiz-letter", letters[j] + "."));
      option.appendChild(el("span", "", answer));
      option.addEventListener("click", function () {
        answers[i] = j;
        if (i < questions.length - 1) showQuestion(i + 1);
        else showResult();
      });
      field.appendChild(option);
    });
    stage.appendChild(field);
    controls(i > 0 ? [secondary("السؤال السابق", function () { showQuestion(i - 1); })] : []);
    settle(heading);
  }
  function resultKey() {
    var counts = [0, 0, 0];
    answers.forEach(function (a) { counts[a]++; });
    for (var k = 0; k < 3; k++) if (counts[k] >= 2) return ["a", "b", "c"][k];
    return "mixed";
  }
  function showResult() {
    stage.replaceChildren();
    var key = resultKey();
    var r = results[key];
    var box = el("div", "quiz-result");
    box.setAttribute("data-result", key);
    box.appendChild(el("p", "quiz-result-label", r.label));
    var title = el("h4", "quiz-result-title", r.title);
    title.tabIndex = -1;
    box.appendChild(title);
    box.appendChild(el("p", "quiz-result-text", r.text));
    if (key === "a") {
      box.appendChild(sulalaForm(r.button));
    } else {
      var link = el("a", "btn btn-olive quiz-action", r.button);
      link.href = r.href;
      if (r.href.indexOf("https://") === 0) {
        link.target = "_blank";
        link.rel = "noopener noreferrer";
      }
      box.appendChild(link);
    }
    stage.appendChild(box);
    var retake = secondary("أعيدي الأسئلة", function () {
      answers = [];
      showQuestion(0);
    });
    retake.id = "quiz-retake";
    controls([retake]);
    settle(title);
  }
  function sulalaForm(buttonText, idp) {
    idp = idp || "sulala";
    var form = el("form", "quiz-form");
    form.noValidate = true;
    var label = el("label", "sr-only", "البريد الإلكتروني");
    label.htmlFor = idp + "-email";
    var input = el("input", "quiz-input");
    input.id = idp + "-email";
    input.name = "email";
    input.type = "email";
    input.inputMode = "email";
    input.autocomplete = "email";
    input.placeholder = "بريدك الإلكتروني";
    input.required = true;
    input.maxLength = 254;
    var hp = el("div", "quiz-hp");
    hp.setAttribute("aria-hidden", "true");
    var hpInput = el("input");
    hpInput.type = "text";
    hpInput.name = "website";
    hpInput.tabIndex = -1;
    hpInput.autocomplete = "off";
    hp.appendChild(hpInput);
    var btn = el("button", "btn btn-olive", buttonText);
    btn.type = "submit";
    var msg = el("p", "quiz-msg");
    msg.setAttribute("role", "status");
    msg.setAttribute("aria-live", "polite");
    msg.id = idp + "-msg";
    input.setAttribute("aria-describedby", msg.id);
    [label, input, hp, btn, msg].forEach(function (e) { form.appendChild(e); });

    function busy(value) {
      submitting = value;
      btn.disabled = value;
      var retake = document.getElementById("quiz-retake");
      if (retake) retake.disabled = value;
    }
    function invalid() {
      msg.textContent = "تأكدي من كتابة البريد الإلكتروني بشكل صحيح.";
      input.setAttribute("aria-invalid", "true");
      input.focus();
    }
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (submitting) return;
      var email = input.value.trim();
      input.removeAttribute("aria-invalid");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { invalid(); return; }
      busy(true);
      msg.textContent = "";
      fetch("https://midyam-forms.pages.dev/api/sulala-signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email, website: hpInput.value })
      }).then(function (res) {
        return res.json().then(function (d) { return { ok: res.ok && d && d.ok, status: res.status }; });
      }).then(function (res) {
        if (res.ok) {
          input.hidden = true;
          btn.hidden = true;
          msg.textContent = "وصلنا بريدك، وبنرسل لك تفاصيل لقاءات سُلالة.";
        } else if (res.status === 400) {
          invalid();
        } else {
          msg.textContent = "تعذّر حفظ البريد، حاولي مرة أخرى.";
        }
      }).catch(function () {
        msg.textContent = "تعذّر حفظ البريد، تأكدي من الاتصال وحاولي مرة أخرى.";
      }).then(function () { busy(false); });
    });
    return form;
  }
  var cardSlot = document.getElementById("sulala-card-form");
  if (cardSlot) cardSlot.replaceChildren(sulalaForm("سجلي اهتمامك", "sulala-card"));
  open.addEventListener("click", function () {
    panel.hidden = false;
    open.hidden = true;
    open.setAttribute("aria-expanded", "true");
    if (answers.length === 3) {
      settle(stage.querySelector(".quiz-result-title"));
    } else {
      answers = [];
      showQuestion(0);
    }
  });
  panel.addEventListener("keydown", function (e) {
    if (e.key === "Escape") close();
  });
})();

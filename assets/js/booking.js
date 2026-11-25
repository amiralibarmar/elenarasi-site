/* Dr. Elen Arasi — booking form (no dependencies)
   Sends the answers as JSON to the n8n webhook. */
(function () {
  "use strict";

  // Paste the production webhook URL from n8n between the quotes.
  var WEBHOOK_URL = "https://n8n.amirn8nflow.xyz/webhook/elenarasi-booking";

  var form = document.getElementById("booking-form");
  if (!form) return;

  // Messages default to Persian; the English page overrides them with data-* attributes on the form.
  var MSG_REQUIRED = form.dataset.msgRequired || "این بخش را پر کنید.";
  var MSG_EMAIL = form.dataset.msgEmail || "ایمیل را درست وارد کنید.";
  var MSG_PHONE = form.dataset.msgPhone || "شماره را با کد کشور وارد کنید، مثلاً ‎+971…";
  var MSG_FAIL = form.dataset.msgFail || "ارسال انجام نشد؛ لطفاً دوباره تلاش کنید.";
  var MSG_SENDING = form.dataset.msgSending || "در حال ارسال…";
  var submitBtn = form.querySelector(".form-submit");
  var failBox = document.getElementById("form-fail");
  var success = document.getElementById("form-success");

  function fieldOf(el) {
    return el.closest(".field");
  }
  function setError(field, message) {
    field.classList.add("has-error");
    var box = field.querySelector(".field-error");
    if (box) box.textContent = message;
    var control = field.querySelector("input, textarea");
    if (control) control.setAttribute("aria-invalid", "true");
  }
  function clearError(field) {
    field.classList.remove("has-error");
    field.querySelectorAll("input, textarea").forEach(function (c) {
      c.removeAttribute("aria-invalid");
    });
  }

  function value(name) {
    var el = form.elements[name];
    return el && el.value ? el.value.trim() : "";
  }
  function checkedValue(name) {
    var el = form.querySelector('input[name="' + name + '"]:checked');
    return el ? el.value : "";
  }
  function checkedValues(name) {
    return Array.prototype.map.call(
      form.querySelectorAll('input[name="' + name + '"]:checked'),
      function (i) {
        return i.value;
      }
    );
  }

  function validate() {
    var firstBad = null;
    function bad(name, message) {
      var el = form.querySelector('[name="' + name + '"]');
      var field = fieldOf(el);
      setError(field, message);
      if (!firstBad) firstBad = el;
    }
    form.querySelectorAll(".field").forEach(clearError);

    ["name", "business", "field"].forEach(function (n) {
      if (!value(n)) bad(n, MSG_REQUIRED);
    });
    if (!checkedValue("location")) bad("location", MSG_REQUIRED);
    if (!checkedValue("staff")) bad("staff", MSG_REQUIRED);
    if (!checkedValues("concerns").length) bad("concerns", MSG_REQUIRED);

    var phone = value("whatsapp");
    if (!phone) bad("whatsapp", MSG_REQUIRED);
    else if (!/^\+?[0-9۰-۹٠-٩][0-9۰-۹٠-٩\s\-()]{6,19}$/.test(phone))
      bad("whatsapp", MSG_PHONE);

    var email = value("email");
    if (!email) bad("email", MSG_REQUIRED);
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) bad("email", MSG_EMAIL);

    if (firstBad) firstBad.focus();
    return !firstBad;
  }

  // Clear an error as soon as the person fixes the field
  form.addEventListener("input", function (e) {
    var f = fieldOf(e.target);
    if (f) clearError(f);
  });
  form.addEventListener("change", function (e) {
    var f = fieldOf(e.target);
    if (f) clearError(f);
  });

  function showFail() {
    failBox.textContent = MSG_FAIL;
    failBox.classList.add("is-visible");
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    failBox.classList.remove("is-visible");
    if (!validate()) return;

    if (!WEBHOOK_URL) {
      showFail();
      return;
    }

    var payload = {
      name: value("name"),
      business: value("business"),
      field: value("field"),
      location: checkedValue("location"),
      staff: checkedValue("staff"),
      concerns: checkedValues("concerns"),
      details: value("details"),
      whatsapp: value("whatsapp"),
      email: value("email"),
      time: checkedValue("time"),
      lang: document.documentElement.lang || "fa",
      website: value("website"), // hidden anti-bot field; n8n ignores requests where it is filled
      submittedAt: new Date().toISOString()
    };

    var label = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.textContent = MSG_SENDING;

    fetch(WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    })
      .then(function (res) {
        if (!res.ok) throw new Error("bad status " + res.status);
        form.hidden = true;
        success.classList.add("is-visible");
        success.setAttribute("tabindex", "-1");
        success.focus();
        success.scrollIntoView({ behavior: "smooth", block: "center" });
      })
      .catch(function () {
        showFail();
        submitBtn.disabled = false;
        submitBtn.textContent = label;
      });
  });
})();

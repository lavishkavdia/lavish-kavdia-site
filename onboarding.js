// Multi-step onboarding questionnaire. Questions come from form-data.js (window.FORM).
// ---- Settings ----
// After deploying automation/Code.gs as a Google Apps Script web app, paste its URL here.
// Until then, applications are copied to the clipboard and sent by Instagram DM.
const FORM_OPENED = Date.now();
const APPLY_ENDPOINT = "https://script.google.com/macros/s/AKfycbyAr_PeVLSAA2RMF909d_HHcUm6_tFnngMKNWVfXJfhnLyXa3MDP_JqTP_1fGdApbt8Hw/exec";
const OWNER_INSTAGRAM = "https://instagram.com/lavish_kavdia";
const DRAFT_KEY = "lk_draft_v1";

(function () {
  const root = document.getElementById("onboard");
  if (!root || !window.FORM) return;
  const sections = window.FORM.sections;
  const total = sections.length;
  let step = 0;
  let a = {}; // answers: id -> string | string[]

  const safe = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
    del(k) { try { localStorage.removeItem(k); } catch (e) {} },
  };

  // ---- Restore draft, calculator results and ?plan= ----
  try { a = JSON.parse(safe.get(DRAFT_KEY) || "{}").a || {}; } catch (e) { a = {}; }
  try {
    const c = JSON.parse(safe.get("lk_calc") || "null");
    if (c) {
      if (!a.gender && c.sex) a.gender = c.sex === "m" ? "Male" : "Female";
      if (!a.age && c.age) a.age = String(c.age);
      if (!a.height && c.height) a.height = String(c.height);
      if (!a.weight && c.weight) a.weight = String(c.weight);
    }
  } catch (e) {}
  const planParam = new URLSearchParams(location.search).get("plan");
  if (planParam) a.plan = planParam;
  try { const d = JSON.parse(safe.get(DRAFT_KEY) || "{}"); if (typeof d.step === "number" && !planParam) step = Math.min(d.step, total - 1); } catch (e) {}

  const save = () => safe.set(DRAFT_KEY, JSON.stringify({ a, step }));
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const visible = (q) => !q.show || (q.show.any || []).includes(a[q.show.id]);
  const asText = (v) => (Array.isArray(v) ? v.join("; ") : v || "");

  // ---- Rendering ----
  function qHtml(q) {
    const v = a[q.id];
    const req = q.req ? ' <span class="req" aria-hidden="true">*</span>' : ' <span class="opt">(optional)</span>';
    const hint = q.hint ? `<p class="hint">${esc(q.hint)}</p>` : "";
    let body = "";
    if (q.type === "single" || q.type === "multi") {
      const t = q.type === "single" ? "radio" : "checkbox";
      body = `<div class="opts">` + q.options.map((o) => {
        const on = q.type === "single" ? v === o : (v || []).includes(o);
        return `<label class="chip"><input type="${t}" name="${q.id}" value="${esc(o)}"${on ? " checked" : ""}><span>${esc(o)}</span></label>`;
      }).join("") + `</div>`;
    } else if (q.type === "textarea") {
      body = `<textarea name="${q.id}" rows="3" placeholder="${esc(q.ph || "")}">${esc(v || "")}</textarea>`;
    } else if (q.type === "consent") {
      body = `<label class="chip chip-wide"><input type="checkbox" name="${q.id}" value="yes"${v === "yes" ? " checked" : ""}><span>${esc(q.label)}</span></label><p class="fine consent-note">How your details are used and stored: <a class="link" href="privacy.html" target="_blank" rel="noopener">privacy notice</a>.</p>`;
    } else {
      const mode = q.type === "number" ? ' inputmode="decimal"' : q.type === "tel" ? ' inputmode="tel" autocomplete="tel"' : q.type === "email" ? ' inputmode="email" autocomplete="email"' : "";
      const attrs = q.type === "number" ? ` min="${q.min ?? ""}" max="${q.max ?? ""}" step="any"` : "";
      const unit = q.unit ? `<span class="unit">${esc(q.unit)}</span>` : "";
      body = `<div class="numrow"><input class="txt" type="${q.type === "number" ? "number" : q.type}" name="${q.id}" value="${esc(v || "")}" placeholder="${esc(q.ph || "")}"${mode}${attrs}>${unit}</div>`;
    }
    const legend = q.type === "consent" ? "" : `<legend>${esc(q.label)}${req}</legend>`;
    return `<fieldset class="q" data-q="${q.id}">${legend}${hint}${body}<p class="err" role="alert" hidden></p></fieldset>`;
  }

  function renderStep() {
    const s = sections[step];
    const pct = Math.round(((step + 1) / total) * 100);
    const last = step === total - 1;
    root.innerHTML = `
      <div class="ob-top">
        <p class="ob-count">Step ${step + 1} of ${total}: ${esc(s.title)}</p>
        <div class="ob-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><span style="width:${pct}%"></span></div>
      </div>
      <h2 class="ob-h" tabindex="-1">${esc(s.title)}</h2>
      <p class="ob-intro">${esc(s.intro)}</p>
      ${window.OFFER ? `<div class="ob-offer"><strong>${esc(window.OFFER.title)}</strong><p>${esc(window.OFFER.text)}</p></div>` : ""}
      <form class="ob-form" novalidate>
        <div class="hp" aria-hidden="true"><label>Website <input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>
        <div id="qs">${s.qs.filter(visible).map(qHtml).join("")}</div>
        <div class="ob-nav">
          ${step > 0 ? '<button type="button" class="btn btn-outline" data-act="back">Back</button>' : "<span></span>"}
          <button type="submit" class="btn btn-large">${last ? "Send my application" : "Next"}</button>
        </div>
        <p class="status" id="ob-status" role="status" aria-live="polite"></p>
        <p class="ob-save">Your answers are saved on this device as you go.</p>
      </form>`;
    const h = root.querySelector(".ob-h");
    h.focus({ preventScroll: true });
    window.scrollTo({ top: root.getBoundingClientRect().top + window.scrollY - 70 });
  }

  function readStep() {
    const form = root.querySelector("form");
    sections[step].qs.forEach((q) => {
      const els = [...form.querySelectorAll(`[name="${q.id}"]`)];
      if (!els.length) return;
      if (q.type === "single") { const c = els.find((e) => e.checked); a[q.id] = c ? c.value : ""; }
      else if (q.type === "multi") { a[q.id] = els.filter((e) => e.checked).map((e) => e.value); }
      else if (q.type === "consent") { a[q.id] = els[0].checked ? "yes" : ""; }
      else { a[q.id] = els[0].value.trim(); }
    });
    save();
  }

  function check(q) {
    const v = a[q.id];
    const empty = Array.isArray(v) ? !v.length : !v;
    if (empty) return q.req ? (q.type === "consent" ? "Please tick this to continue." : "Please choose or fill this in.") : "";
    if (q.type === "email" && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) return "Enter a valid email.";
    if (q.type === "tel" && v.replace(/\D/g, "").length < 8) return "Enter a valid number.";
    if (q.type === "number") {
      const n = parseFloat(v);
      if (isNaN(n) || (q.min != null && n < q.min) || (q.max != null && n > q.max)) return `Enter a number between ${q.min} and ${q.max}.`;
    }
    return "";
  }

  function validate() {
    let first = null;
    sections[step].qs.filter(visible).forEach((q) => {
      const fs = root.querySelector(`[data-q="${q.id}"]`);
      if (!fs) return;
      const msg = check(q);
      const err = fs.querySelector(".err");
      err.textContent = msg; err.hidden = !msg;
      fs.classList.toggle("bad", !!msg);
      if (msg && !first) first = fs;
    });
    if (first) { first.scrollIntoView({ block: "center" }); const i = first.querySelector("input,textarea"); if (i) i.focus({ preventScroll: true }); }
    return !first;
  }

  // ---- Events ----
  root.addEventListener("change", (e) => {
    if (!e.target.closest(".ob-form")) return;
    const before = JSON.stringify(a);
    readStep();
    // Re-render the question list if an answer changed which questions are shown.
    const shownNow = sections[step].qs.filter(visible).map((q) => q.id).join(",");
    const shownDom = [...root.querySelectorAll("[data-q]")].map((n) => n.dataset.q).join(",");
    if (shownNow !== shownDom) {
      root.querySelector("#qs").innerHTML = sections[step].qs.filter(visible).map(qHtml).join("");
    }
    const fs = e.target.closest("[data-q]");
    if (fs) { fs.classList.remove("bad"); const er = fs.querySelector(".err"); if (er) er.hidden = true; }
    if (before === JSON.stringify(a)) return;
  });
  root.addEventListener("input", (e) => { if (e.target.matches(".txt,textarea")) readStep(); });
  root.addEventListener("click", (e) => {
    if (e.target.dataset.act === "back") { readStep(); step = Math.max(0, step - 1); save(); renderStep(); }
  });
  root.addEventListener("submit", async (e) => {
    e.preventDefault();
    readStep();
    if (!validate()) { setStatus("A few answers are missing. They are highlighted above.", true); return; }
    if (step < total - 1) { step++; save(); renderStep(); return; }
    if (root.querySelector('[name="website"]').value) return; // honeypot
    await submit();
  });

  function setStatus(msg, err) {
    const s = document.getElementById("ob-status");
    if (s) { s.textContent = msg; s.classList.toggle("error", !!err); }
  }

  // ---- Submit ----
  function localId() {
    const d = new Date();
    const p = (n) => String(n).padStart(2, "0");
    return "LK-" + String(d.getFullYear()).slice(2) + p(d.getMonth() + 1) + p(d.getDate()) + "-" + Math.random().toString(36).slice(2, 6).toUpperCase();
  }
  function summaryText(id) {
    const lines = ["Coaching application " + id];
    if (window.OFFER) lines.push("Offer: " + window.OFFER.id + " (" + window.OFFER.label + ")");
    sections.forEach((s) => {
      lines.push("", s.title.toUpperCase());
      s.qs.filter(visible).forEach((q) => { const v = asText(a[q.id]); if (v) lines.push(q.col + ": " + v); });
    });
    return lines.join("\n");
  }

  async function submit() {
    const btn = root.querySelector('button[type="submit"]');
    btn.disabled = true; setStatus("Sending…");
    const answers = {};
    sections.forEach((s) => s.qs.filter(visible).forEach((q) => { answers[q.id] = asText(a[q.id]); }));
    const offer = window.OFFER;
    if (offer) answers.notes = "[OFFER " + offer.id + ": " + offer.label + ", valid until " + offer.end.slice(0, 10) + "] " + (answers.notes || "");
    let id = "", sent = false;
    if (APPLY_ENDPOINT) {
      try {
        const res = await fetch(APPLY_ENDPOINT, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ answers, page: location.href, elapsed: Math.round((Date.now() - FORM_OPENED) / 1000) }) });
        const j = await res.json();
        if (j && j.ok) { id = j.clientId; sent = true; }
      } catch (err) { /* fall through to the manual route */ }
    }
    if (!sent) id = localId();
    const text = summaryText(id);
    let copied = false;
    if (!sent) { try { await navigator.clipboard.writeText(text); copied = true; } catch (err) {} }
    safe.del(DRAFT_KEY);
    done(id, sent, copied, text, answers.email);
  }

  function done(id, sent, copied, text, email) {
    const wa = (window.FORM.whatsapp || "");
    root.innerHTML = `
      <div class="ob-done">
        <p class="ob-count">Application received</p>
        <h2 class="ob-h" tabindex="-1">${sent ? "Thanks. You're in." : "Almost done. One last step."}</h2>
        <p class="id-card">Your client ID<strong>${esc(id)}</strong></p>
        ${window.OFFER ? `<div class="ob-offer"><strong>${esc(window.OFFER.label)} offer noted</strong><p>${esc(window.OFFER.text)} ${esc(window.OFFER.fine || "")}</p></div>` : ""}
        ${sent
          ? `<p>I've got your details${email ? ` and sent a confirmation to <b>${esc(email)}</b>` : ""}. I'll review them and reply on your preferred channel with the plan I'd recommend. Keep your client ID handy.</p>`
          : `<p>${copied ? "Your application is copied." : "Copy your application below."} Send it to me on Instagram with your client ID and I'll take it from there.</p>
             <textarea class="copybox" readonly rows="8">${esc(text)}</textarea>
             <p class="ob-actions"><button class="btn" type="button" id="copy-again">Copy application</button>
             <a class="btn btn-outline" href="${OWNER_INSTAGRAM}" rel="noopener">Open Instagram</a></p>`}
        <p><a class="link" href="index.html">Back to home</a></p>
      </div>`;
    root.querySelector(".ob-h").focus();
    window.scrollTo({ top: root.getBoundingClientRect().top + window.scrollY - 70 });
    const cb = document.getElementById("copy-again");
    if (cb) cb.addEventListener("click", async () => { try { await navigator.clipboard.writeText(text); cb.textContent = "Copied"; } catch (e) { root.querySelector(".copybox").select(); } });
  }

  renderStep();
})();

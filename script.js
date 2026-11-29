// ---- Settings ----
// Add your WhatsApp number with country code and no + or spaces (e.g. "91XXXXXXXXXX").
// When set, applications open a pre-filled WhatsApp message.
// When empty, the application is copied to the clipboard and the form links to your Instagram DMs.
const WHATSAPP_NUMBER = "";
const INSTAGRAM_URL = "https://instagram.com/lavish_kavdia";

const yearEl = document.getElementById("year");
if (yearEl) yearEl.textContent = new Date().getFullYear();

// Mobile menu
const menuBtn = document.querySelector(".menu-btn");
const nav = document.getElementById("nav");
if (menuBtn && nav) {
  menuBtn.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.textContent = open ? "Close" : "Menu";
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && nav.classList.contains("open")) menuBtn.click();
  });
}

// Application form (only on apply.html)
const form = document.getElementById("apply-form");
if (form) {
  const status = document.getElementById("form-status");

  // Pre-select a plan from ?plan=Lifestyle|Physique|Competition
  const planParam = new URLSearchParams(window.location.search).get("plan");
  if (planParam) {
    const select = document.getElementById("plan");
    [...select.options].forEach((o) => { if (o.value === planParam || o.text === planParam) select.value = o.value || o.text; });
  }

  const setStatus = (html, isError) => {
    status.innerHTML = html;
    status.classList.toggle("error", !!isError);
  };

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    let firstInvalid = null;
    form.querySelectorAll("[required]").forEach((field) => {
      const bad = !field.value.trim();
      field.classList.toggle("invalid", bad);
      field.setAttribute("aria-invalid", bad ? "true" : "false");
      if (bad && !firstInvalid) firstInvalid = field;
    });
    if (firstInvalid) {
      setStatus("Fill in the highlighted fields, then send again.", true);
      firstInvalid.focus();
      return;
    }

    const d = Object.fromEntries(new FormData(form).entries());
    const message = [
      "Coaching application",
      `Name: ${d.name}`,
      `Contact: ${d.contact}`,
      `Goal: ${d.goal}`,
      `Plan: ${d.plan || "Not sure yet"}`,
      `Experience: ${d.experience}`,
      `Training days per week: ${d.days}`,
      d.notes ? `Notes: ${d.notes}` : ""
    ].filter(Boolean).join("\n");

    if (WHATSAPP_NUMBER) {
      window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`, "_blank", "noopener");
      setStatus("WhatsApp opened with your application. Send the message to finish.");
      return;
    }

    try {
      await navigator.clipboard.writeText(message);
      setStatus(`Application copied. <a class="link" href="${INSTAGRAM_URL}" target="_blank" rel="noopener">Open Instagram</a> and paste it into a DM to send it.`);
    } catch (err) {
      setStatus(`Couldn’t copy automatically. <a class="link" href="${INSTAGRAM_URL}" target="_blank" rel="noopener">Message me on Instagram</a> with your goal, experience and training days.`, true);
    }
  });

  form.querySelectorAll("[required]").forEach((field) => {
    field.addEventListener("input", () => {
      if (field.value.trim()) {
        field.classList.remove("invalid");
        field.setAttribute("aria-invalid", "false");
      }
    });
  });
}

// Accessibility: mark required fields, close mobile menu after choosing a link
document.querySelectorAll("[required]").forEach((f) => f.setAttribute("aria-required", "true"));
if (nav && menuBtn) nav.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => { if (nav.classList.contains("open")) menuBtn.click(); }));

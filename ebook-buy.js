/* Ebook page: take name and email, create the order on the server, then go to Razorpay. Needs plan-view.js. */
(function () {
  var f = document.getElementById("eb-form");
  if (!f || typeof lkPost === "undefined") return;
  var OPENED = Date.now();
  var err = document.getElementById("eb-err"), go = document.getElementById("eb-go");
  function show(m) { err.textContent = m || ""; err.hidden = !m; }
  function reset() { go.disabled = false; go.innerHTML = "Buy for &#8377;499"; }
  if (typeof LK_SALES_OPEN !== "undefined" && !LK_SALES_OPEN) {
    go.disabled = true; go.textContent = "Opens very soon";
    show("Sales open shortly. Message me on Instagram and I will tell you the moment it is ready.");
    err.className = "fine";
    return;
  }
  f.addEventListener("submit", function (e) {
    e.preventDefault(); show("");
    if (!document.getElementById("eb-consent").checked) { show("Please tick the box to continue."); return; }
    go.disabled = true; go.textContent = "Taking you to payment…";
    lkPost({
      action: "order_create", product: "ebook_fatloss",
      name: document.getElementById("eb-name").value, email: document.getElementById("eb-email").value,
      consent: true, website: document.getElementById("eb-hp").value,
      elapsed: Math.round((Date.now() - OPENED) / 1000)
    }).then(function (r) {
      if (r && r.ok && r.url) { try { localStorage.setItem("lk_order_ref", r.ref); } catch (x) {} location.href = r.url; return; }
      reset(); show((r && r.error) || "Could not start the payment. Please try again.");
    }).catch(function () { reset(); show("Could not reach the server. Please check your connection and try again."); });
  });
})();

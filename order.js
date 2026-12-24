/* Order page: shown after Razorpay sends the buyer back. Asks the server whether the payment went through,
   then shows the full plan, or confirms the ebook was emailed. Needs plan-view.js. */
(function () {
  var box = document.getElementById("ord");
  if (!box || typeof PlanView === "undefined") return;
  var h = PlanView.h, head = document.getElementById("ord-h");
  var ref = (new URLSearchParams(location.search).get("ref") || "").replace(/[^a-f0-9]/gi, "");
  if (!ref) { try { ref = (localStorage.getItem("lk_order_ref") || "").replace(/[^a-f0-9]/gi, ""); } catch (e) {} }
  var tries = 0, MAX_TRIES = 40;

  function card(title, text, extra) {
    box.textContent = "";
    box.appendChild(h("div", { class: "ord-box" }, [h("h2", { text: title }), text ? h("p", { text: text }) : null].concat(extra || [])));
  }
  function resendForm(label) {
    var email = h("input", { class: "txt", type: "email", autocomplete: "email", placeholder: "you@example.com", "aria-label": "Your email" });
    var out = h("p", { class: "fine", role: "status" });
    var btn = h("button", { type: "button", class: "btn", text: "Email it to me again" });
    btn.addEventListener("click", function () {
      btn.disabled = true;
      lkPost({ action: "order_resend", email: email.value }).then(function (r) {
        btn.disabled = false;
        out.textContent = r && r.ok ? "If there is a paid order for that email, it is on its way." : ((r && r.error) || "Please try again.");
      }).catch(function () { btn.disabled = false; out.textContent = "Could not reach the server. Please try again."; });
    });
    return h("div", { class: "ord-resend" }, [h("p", { class: "fine", text: label }), email, btn, out]);
  }
  function waiting() {
    box.textContent = "";
    box.appendChild(h("div", { class: "ord-box" }, [
      h("h2", { text: "Confirming your payment" }),
      h("p", null, [h("span", { class: "ord-spin", "aria-hidden": "true" }), "This usually takes a few seconds. Please keep this page open."])
    ]));
  }

  function poll() {
    tries++;
    lkGet({ action: "order_get", ref: ref }).then(function (r) {
      if (!r || !r.ok) { card("We could not find that order", "Check the link in your payment confirmation, or ask for it again below.", [resendForm("Enter the email you paid with.")]); return; }
      if (r.status === "paid") return done(r);
      if (r.status === "expired" || r.status === "cancelled") {
        card("This payment did not go through", "No money was taken. You can start again whenever you like.", [h("p", null, [h("a", { class: "btn", href: r.product === "plan" ? "calculator.html" : "ebook-fat-loss.html", text: "Start again" })])]);
        return;
      }
      if (tries >= MAX_TRIES) {
        card("Still waiting for your payment to confirm", "If you have paid, please do not pay again. It will be emailed to you as soon as it confirms, and you can come back to this page later.", [resendForm("Already paid? Enter your email and we will send it as soon as it is ready.")]);
        return;
      }
      setTimeout(poll, 3000);
    }).catch(function () {
      if (tries >= MAX_TRIES) { card("We could not reach the server", "Please refresh this page in a minute. If you have paid, you will not be charged twice."); return; }
      setTimeout(poll, 4000);
    });
  }

  function done(r) {
    if (r.product === "plan" && r.plan) {
      if (head) head.textContent = "Your plan";
      box.textContent = "";
      box.appendChild(h("p", { class: "lede", text: "Thank you" + (r.name ? ", " + String(r.name).split(" ")[0] : "") + ". Here is your full plan. A copy has also been emailed to you." }));
      var body = h("div", { class: "plan-preview" });
      PlanView.render(r.plan, body, true);
      box.appendChild(body);
      var print = h("button", { type: "button", class: "btn btn-outline", text: "Print or save as PDF" });
      print.addEventListener("click", function () { window.print(); });
      box.appendChild(h("div", { class: "ord-actions" }, [print, h("a", { class: "btn", href: "apply.html", text: "Make this a real plan with me" })]));
      return;
    }
    if (head) head.textContent = "Thank you";
    card("Payment received", r.delivered
      ? "Your ebook is on its way to " + (r.email || "your email") + ". If you do not see it in a few minutes, check Promotions or Spam."
      : "Your payment is confirmed. Your ebook is being sent to " + (r.email || "your email") + " and can take a few minutes. If it has not arrived in 15 minutes, use the box below.",
      [resendForm("Did not get it? Enter your email and we will send it again.")]);
  }

  if (!ref) { if (head) head.textContent = "Find your order"; card("Looking for your plan or ebook?", "Enter the email you paid with and we will send it to you again.", [resendForm("")]); return; }
  waiting();
  poll();
})();

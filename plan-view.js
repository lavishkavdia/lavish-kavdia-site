/* Shared by the calculator (free preview) and the order page (full plan).
   Draws a plan the way the coaching sheet does: meal by meal, quantities in grams, then target versus actual. */
var LK_API = "https://script.google.com/macros/s/AKfycbyAr_PeVLSAA2RMF909d_HHcUm6_tFnngMKNWVfXJfhnLyXa3MDP_JqTP_1fGdApbt8Hw/exec";

/* The sales switch. While false, people can build and preview a plan but the buy buttons say "opening soon".
   You can still test with real checkout by adding ?sales=on to the page address, e.g. calculator.html?sales=on.
   Change false to true when Razorpay is live and tested. */
var LK_SALES_OPEN = false;
try { if (new URLSearchParams(location.search).get("sales") === "on") LK_SALES_OPEN = true; } catch (e) {}

function lkPost(body) {
  return fetch(LK_API, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(body) })
    .then(function (r) { return r.json(); });
}
function lkGet(params) {
  return fetch(LK_API + "?" + new URLSearchParams(params).toString()).then(function (r) { return r.json(); });
}

var PlanView = (function () {
  function h(tag, attrs, kids) {
    var el = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      if (k === "class") el.className = attrs[k]; else if (k === "text") el.textContent = attrs[k]; else el.setAttribute(k, attrs[k]);
    });
    (kids || []).forEach(function (c) { if (c) el.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
    return el;
  }
  function num(n) { return Math.round(n * 10) / 10; }
  var GOAL = { cut: "Lose fat", maintain: "Maintain", bulk: "Build muscle" };

  function targetsCard(t, goal) {
    var box = h("div", { class: "pv-targets" }, [
      h("p", { class: "pv-kicker", text: (GOAL[goal] || "") + " · daily targets" }),
      h("p", { class: "pv-big" }, [t.kcal.toLocaleString("en-IN"), h("small", { text: " kcal" })]),
      h("ul", { class: "pv-macros" }, [
        h("li", null, [h("b", { text: t.p + " g" }), " protein ", h("span", { text: t.pct.p + "%" })]),
        h("li", null, [h("b", { text: t.c + " g" }), " carbs ", h("span", { text: t.pct.c + "%" })]),
        h("li", null, [h("b", { text: t.f + " g" }), " fat ", h("span", { text: t.pct.f + "%" })])
      ])
    ]);
    if (t.notes && t.notes.length) {
      box.appendChild(h("ul", { class: "pv-notes" }, t.notes.map(function (n) { return h("li", { text: n }); })));
    }
    return box;
  }

  function mealCard(m, i) {
    var card = h("section", { class: "pv-meal" + (m.locked ? " is-locked" : "") });
    card.appendChild(h("header", null, [
      h("h3", { text: "Meal " + (i + 1) }),
      h("p", { class: "pv-when", text: m.title }),
      h("p", { class: "pv-tgt", text: "about " + m.target.kcal + " kcal" })
    ]));
    if (m.locked) {
      var ghost = h("div", { class: "pv-ghost", "aria-hidden": "true" }, [h("span"), h("span"), h("span"), h("span")]);
      card.appendChild(ghost);
      card.appendChild(h("p", { class: "pv-lock", text: "Unlocks with the full plan" }));
      return card;
    }
    var tb = h("table", { class: "pv-table" });
    tb.appendChild(h("thead", null, [h("tr", null, [h("th", { text: "Food" }), h("th", { text: "Quantity" }), h("th", { class: "r", text: "kcal" }), h("th", { class: "r mc", text: "P" }), h("th", { class: "r mc", text: "C" }), h("th", { class: "r mc", text: "F" })])]));
    var body = h("tbody");
    m.items.forEach(function (it) {
      body.appendChild(h("tr", null, [
        h("td", { class: "f" }, [it.name, it.added ? h("em", { text: " added to hit your protein", class: "pv-add" }) : null]),
        h("td", { class: "q", text: it.label }),
        h("td", { class: "r", text: String(it.kcal) }), h("td", { class: "r mc", text: String(num(it.p)) }), h("td", { class: "r mc", text: String(num(it.c)) }), h("td", { class: "r mc", text: String(num(it.f)) })
      ]));
    });
    body.appendChild(h("tr", { class: "sub" }, [h("td", { text: "Meal subtotal" }), h("td"), h("td", { class: "r", text: String(m.total.kcal) }), h("td", { class: "r mc", text: String(m.total.p) }), h("td", { class: "r mc", text: String(m.total.c) }), h("td", { class: "r mc", text: String(m.total.f) })]));
    tb.appendChild(body);
    card.appendChild(h("div", { class: "pv-scroll" }, [tb]));
    card.appendChild(h("p", { class: "pv-msub", text: "Protein " + m.total.p + " g · Carbs " + m.total.c + " g · Fat " + m.total.f + " g" }));
    if (m.dropped && m.dropped.length) card.appendChild(h("p", { class: "pv-drop", text: "Did not fit this meal: " + m.dropped.join(", ") + "." }));
    if (m.auto) card.appendChild(h("p", { class: "pv-drop", text: "You left this meal empty, so I chose a simple one." }));
    return card;
  }

  function totalsCard(plan) {
    var t = plan.targets, a = plan.totals;
    function row(label, target, actual, unit) {
      var d = Math.round((actual - target) * 10) / 10;
      return h("tr", null, [h("td", { text: label }), h("td", { class: "r", text: target + unit }), h("td", { class: "r", text: actual + unit }), h("td", { class: "r", text: (d > 0 ? "+" : "") + d + unit })]);
    }
    var tb = h("table", { class: "pv-table pv-total" });
    tb.appendChild(h("thead", null, [h("tr", null, [h("th", { text: "Whole day" }), h("th", { class: "r", text: "Target" }), h("th", { class: "r", text: "Your plan" }), h("th", { class: "r", text: "Difference" })])]));
    tb.appendChild(h("tbody", null, [row("Calories", t.kcal, a.kcal, ""), row("Protein", t.p, a.p, " g"), row("Carbs", t.c, a.c, " g"), row("Fat", t.f, a.f, " g")]));
    return h("section", { class: "pv-day" }, [h("h3", { text: "Day total" }), h("div", { class: "pv-scroll" }, [tb]),
      h("p", { class: "pv-fine", text: "A few grams either way is normal. The day is what matters, not each meal." })]);
  }

  function rules() {
    return h("section", { class: "pv-rules" }, [
      h("h3", { text: "How to follow it" }),
      h("ul", null, [
        h("li", { text: "Weights marked raw or dry are measured before cooking. Weigh once, and after a week you can estimate by eye." }),
        h("li", { text: "Eat this same day for 7 days. Note your energy, hunger and morning weight." }),
        h("li", { text: "Use salt and sauces within reason, and drink plenty of water." }),
        h("li", { text: "Swap like for like only: a roti for a roti, not for a paratha." })
      ]),
      h("p", { class: "pv-fine", text: "General guidance for healthy adults, not medical advice. Speak to a doctor first if you have a health condition, take medicine, or are pregnant or breastfeeding." })
    ]);
  }

  /* plan: from the server. full=false shows the locked preview, full=true the whole plan with totals and rules. */
  function render(plan, into, full) {
    into.textContent = "";
    into.appendChild(targetsCard(plan.targets, plan.goal));
    plan.meals.forEach(function (m, i) { into.appendChild(mealCard(m, i)); });
    if (full && plan.totals) { into.appendChild(totalsCard(plan)); into.appendChild(rules()); }
  }
  return { render: render, h: h };
})();

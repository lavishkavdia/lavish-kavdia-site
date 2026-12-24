/* Calculator add-on: tick what you eat, see a free preview, pay for the full day.
   Needs plan-foods.js and plan-view.js. The plan is built on the server, so nothing here can hand out the full plan. */
(function () {
  var root = document.getElementById("plan-inner");
  var wrap = document.getElementById("plan-app");
  if (!root || !wrap || typeof PLAN_FOODS === "undefined" || typeof PlanView === "undefined") return;
  var h = PlanView.h, OPENED = Date.now(), PRICE = "99";
  var KEY = "lk_plan_pick";
  var state = { goal: "cut", meals: 5, diet: "v", foods: { b: [], m: [], l: [], s: [], d: [], t: [] }, all: {}, calc: null };
  try { var saved = JSON.parse(localStorage.getItem(KEY) || "null"); if (saved && saved.foods) { state.goal = saved.goal || state.goal; state.meals = saved.meals || state.meals; state.diet = saved.diet || state.diet; state.foods = saved.foods; } } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify({ goal: state.goal, meals: state.meals, diet: state.diet, foods: state.foods })); } catch (e) {} }

  function ok(f) { return f.d === "v" || (f.d === "e" && (state.diet === "e" || state.diet === "n")) || (f.d === "n" && state.diet === "n"); }

  function chips(legend, hint, name, type, opts, current, onpick) {
    var set = h("fieldset", { class: "q" }, [h("legend", { text: legend })]);
    if (hint) set.appendChild(h("p", { class: "hint", text: hint }));
    var row = h("div", { class: "opts" });
    opts.forEach(function (o) {
      var inp = h("input", { type: type, name: name, value: String(o[0]) });
      if (String(current) === String(o[0])) inp.checked = true;
      inp.addEventListener("change", function () { onpick(o[0]); });
      row.appendChild(h("label", { class: "chip" }, [inp, h("span", { text: o[1] })]));
    });
    set.appendChild(row);
    return set;
  }

  function foodBlock(slot, title, open) {
    var d = h("details", { class: "pk" });
    if (open) d.open = true;
    var count = h("span", { class: "pk-n" });
    var sum = h("summary", null, [h("span", { text: title }), count]);
    function updateCount() { var n = state.foods[slot].length; count.textContent = n ? n + " picked" : "skip = I choose"; }
    d.appendChild(sum);
    var list = h("div", { class: "opts" });
    function fill() {
      list.textContent = "";
      var foods = PLAN_FOODS.filter(function (f) { return ok(f) && (state.all[slot] || f.s.indexOf(slot) >= 0); });
      state.foods[slot] = state.foods[slot].filter(function (id) { return PLAN_BYID[id] && ok(PLAN_BYID[id]); });
      foods.forEach(function (f) {
        var inp = h("input", { type: "checkbox", value: f.id });
        inp.checked = state.foods[slot].indexOf(f.id) >= 0;
        inp.addEventListener("change", function () {
          var a = state.foods[slot], i = a.indexOf(f.id);
          if (inp.checked && i < 0) a.push(f.id); if (!inp.checked && i >= 0) a.splice(i, 1);
          updateCount(); save();
        });
        list.appendChild(h("label", { class: "chip" }, [inp, h("span", { text: f.n })]));
      });
      updateCount();
    }
    var more = h("button", { type: "button", class: "pk-more", text: "Show every food" });
    more.addEventListener("click", function () { state.all[slot] = !state.all[slot]; more.textContent = state.all[slot] ? "Show fewer foods" : "Show every food"; fill(); });
    fill();
    d.appendChild(list); d.appendChild(more);
    return d;
  }

  var out = h("div", { id: "plan-out", class: "plan-out", "aria-live": "polite" });

  function draw() {
    root.textContent = "";
    root.appendChild(h("h2", { class: "h-medium", text: "Turn your numbers into a food plan" }));
    root.appendChild(h("p", { class: "lede", text: "Tell me what you usually eat. I will build one full day from your foods, split 30% protein, 50% carbs and 20% fat, with every quantity in grams. Eat it for a week. If it feels good, we turn it into a plan built around you." }));
    var form = h("div", { class: "plan-form" });
    form.appendChild(chips("What is your goal?", "", "pg", "radio", [["cut", "Lose fat"], ["maintain", "Maintain"], ["bulk", "Build muscle"]], state.goal, function (v) { state.goal = v; save(); }));
    form.appendChild(chips("Meals per day", "", "pm", "radio", [[4, "4 meals"], [5, "5 meals"], [6, "6 meals"]], state.meals, function (v) { state.meals = +v; save(); draw(); }));
    form.appendChild(chips("What do you eat?", "I will only use foods that match.", "pd", "radio", [["v", "Vegetarian"], ["e", "Eggetarian"], ["n", "Non-vegetarian"]], state.diet, function (v) { state.diet = v; save(); draw(); }));
    form.appendChild(h("p", { class: "plan-pick-h", text: "What do you usually eat at each meal?" }));
    form.appendChild(h("p", { class: "hint", text: "Tick as many as you like. Skip a meal and I will suggest a normal one." }));
    PLAN_SLOTS[state.meals].forEach(function (s, i) { form.appendChild(foodBlock(s[0], "Meal " + (i + 1) + ": " + s[1], i === 0)); });
    var err = h("p", { class: "err", role: "alert", hidden: "hidden" });
    var go = h("button", { type: "button", class: "btn btn-large", text: "Show my plan" });
    go.addEventListener("click", function () { preview(go, err); });
    form.appendChild(err); form.appendChild(go);
    root.appendChild(form);
    root.appendChild(out);
  }

  function inputObj() {
    var c = state.calc;
    return { sex: c.sex, age: c.age, height: c.height, weight: c.weight, act: c.act, goal: state.goal, meals: state.meals, diet: state.diet, foods: state.foods };
  }

  function preview(btn, err) {
    err.hidden = true;
    btn.disabled = true; btn.textContent = "Building your plan…";
    out.textContent = "";
    lkPost({ action: "plan_preview", input: inputObj() }).then(function (r) {
      btn.disabled = false; btn.textContent = "Show my plan";
      if (!r || !r.ok) { err.textContent = (r && r.error) || "Something went wrong. Please try again."; err.hidden = false; return; }
      var box = h("div", { class: "plan-preview" });
      PlanView.render(r.preview, box, false);
      out.appendChild(h("h2", { class: "h-small", text: "Your plan, first meal free" }));
      out.appendChild(box);
      out.appendChild(buyBox());
      out.scrollIntoView({ behavior: "smooth", block: "start" });
    }).catch(function () {
      btn.disabled = false; btn.textContent = "Show my plan";
      err.textContent = "Could not reach the server. Check your connection and try again."; err.hidden = false;
    });
  }

  function buyBox() {
    var name = h("input", { class: "txt", type: "text", id: "pb-name", autocomplete: "name", placeholder: "Your name" });
    var email = h("input", { class: "txt", type: "email", id: "pb-email", autocomplete: "email", placeholder: "you@example.com" });
    var hp = h("input", { type: "text", name: "website", tabindex: "-1", autocomplete: "off" });
    var consent = h("input", { type: "checkbox", id: "pb-consent" });
    var msg = h("p", { class: "err", role: "alert", hidden: "hidden" });
    var pay = h("button", { type: "button", class: "btn btn-large", text: "Get the full plan for ₹" + PRICE });
    pay.addEventListener("click", function () {
      msg.hidden = true;
      if (!consent.checked) { msg.textContent = "Please tick the box to continue."; msg.hidden = false; return; }
      pay.disabled = true; pay.textContent = "Taking you to payment…";
      lkPost({ action: "order_create", product: "plan", name: name.value, email: email.value, consent: true, website: hp.value, elapsed: Math.round((Date.now() - OPENED) / 1000), input: inputObj() })
        .then(function (r) {
          if (r && r.ok && r.url) { try { localStorage.setItem("lk_order_ref", r.ref); } catch (e) {} location.href = r.url; return; }
          pay.disabled = false; pay.textContent = "Get the full plan for ₹" + PRICE;
          msg.textContent = (r && r.error) || "Could not start the payment. Please try again."; msg.hidden = false;
        }).catch(function () {
          pay.disabled = false; pay.textContent = "Get the full plan for ₹" + PRICE;
          msg.textContent = "Could not reach the server. Please try again."; msg.hidden = false;
        });
    });
    if (typeof LK_SALES_OPEN !== "undefined" && !LK_SALES_OPEN) {
      return h("section", { class: "plan-buy" }, [
        h("h3", { text: "The full plan opens very soon" }),
        h("p", { text: "This is your first meal and your daily targets. The full day, with every quantity in grams and your totals against target, goes on sale shortly." }),
        h("p", null, [h("a", { class: "btn", href: "https://instagram.com/lavish_kavdia", rel: "noopener", text: "Tell me when it opens" })])
      ]);
    }
    return h("section", { class: "plan-buy" }, [
      h("h3", { text: "Unlock all " + state.meals + " meals" }),
      h("p", { text: "You get every meal with quantities in grams, your whole-day totals against target, and how to follow it. It opens the moment you pay, and a copy is emailed to you." }),
      h("div", { class: "pb-fields" }, [
        h("label", { class: "pb-l", for: "pb-name" }, ["Name", name]),
        h("label", { class: "pb-l", for: "pb-email" }, ["Email", email])
      ]),
      h("div", { class: "hp", "aria-hidden": "true" }, [hp]),
      h("label", { class: "pb-consent", for: "pb-consent" }, [consent, h("span", { text: " I am 18 or older and in good health, and I understand this is general guidance, not medical advice." })]),
      msg, pay,
      h("p", { class: "fine", text: "Pay securely by UPI or card through Razorpay. Digital product, delivered instantly. See the refund policy for details." })
    ]);
  }

  document.addEventListener("lk:calc", function (e) {
    state.calc = e.detail;
    if (!(e.detail.age >= 18)) {
      root.textContent = "";
      root.appendChild(h("h2", { class: "h-medium", text: "Food plans are for adults" }));
      root.appendChild(h("p", { class: "lede", text: "The sample plan is for people aged 18 and over. Your calorie numbers above are still yours to use with a parent or guardian." }));
      wrap.hidden = false; return;
    }
    draw(); wrap.hidden = false;
  });
})();

(function () {
  var list = document.getElementById("tf-list"), sec = document.getElementById("transformations");
  var data = window.CLIENTS || [];
  if (!list || !sec || !data.length) return;
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  list.innerHTML = data.map(function (c) {
    var meta = [c.plan, c.weeks ? c.weeks + " weeks" : ""].filter(Boolean).join(" · ");
    return '<li class="tf-card"><div class="pair"><img src="' + esc(c.before) + '" alt="' + esc(c.name) + ' before" loading="lazy" decoding="async"><img src="' + esc(c.after) + '" alt="' + esc(c.name) + ' after" loading="lazy" decoding="async"><span class="pl">Before</span><span class="pr">After</span></div>' +
      '<div class="tf-body"><h3>' + esc(c.name) + '</h3>' + (meta ? '<p class="tf-meta">' + esc(meta) + '</p>' : "") +
      (c.result ? '<p class="tf-res">' + esc(c.result) + '</p>' : "") + (c.quote ? '<p class="tf-q">“' + esc(c.quote) + '”</p>' : "") + '</div></li>';
  }).join("");
  sec.hidden = false;
  var chip = document.getElementById("tf-chip"); if (chip) chip.hidden = false;
})();

/* UPI payment page. Set UPI_ID below (your UPI address, e.g. name@bank), then upload the site again. */
(function () {
  var UPI_ID = "lavish98kavdia-1@okicici";               // <- your UPI ID
  var PAYEE = "Lavish Kavdia";   // name shown in the UPI app
  var el = function (i) { return document.getElementById(i); };
  if (!el("pay")) return;
  var q = new URLSearchParams(location.search);
  var item = q.get("item"), plan = q.get("plan"), term = q.get("term"), cid = q.get("id");
  var product = item && window.ITEMS && ITEMS[item] ? ITEMS[item] : null;
  if (product) { ["p-plan", "p-term"].forEach(function (i) { el(i).parentNode.hidden = true; }); }
  if (plan && window.PRICES && PRICES[plan]) el("p-plan").value = plan;
  if (term === "3" || term === "6") el("p-term").value = term;
  if (cid) el("p-id").value = cid.slice(0, 20);

  function fmt(n) { return "₹" + n.toLocaleString("en-IN"); }
  function render() {
    var amt = product ? product.price : PRICES[el("p-plan").value][el("p-term").value];
    el("p-amt").textContent = fmt(amt);
    if (!UPI_ID) { el("p-off").hidden = false; el("p-live").hidden = true; return; }
    var id = el("p-id").value.replace(/[^A-Za-z0-9-]/g, "");
    var note = product ? "LK ebook " + item.slice(0, 20) : "LK " + el("p-plan").value + " " + el("p-term").value + "m" + (id ? " " + id : "");
    var url = "upi://pay?pa=" + UPI_ID + "&pn=" + encodeURIComponent(PAYEE) +
      "&am=" + amt + "&cu=INR&tn=" + encodeURIComponent(note);
    var qr = qrcode(0, "M"); qr.addData(url); qr.make();
    el("p-qr").innerHTML = qr.createSvgTag({ cellSize: 6, margin: 4, scalable: true });
    el("p-link").href = url;
    el("p-upi").textContent = UPI_ID;
    el("p-live").hidden = false; el("p-off").hidden = true;
  }
  ["p-plan", "p-term", "p-id"].forEach(function (i) { el(i).addEventListener("input", render); });
  el("p-copy").addEventListener("click", function () {
    var b = this;
    try { navigator.clipboard.writeText(UPI_ID).then(function () { b.textContent = "Copied"; setTimeout(function () { b.textContent = "Copy"; }, 1500); }); } catch (e) {}
  });
  render();
})();

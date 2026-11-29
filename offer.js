/* ============================================================
   SALES AND OFFERS: edit this block, then upload the site again.
   An offer shows automatically between `start` and `end` and
   disappears by itself after `end`. Times are India time (+05:30).
   To switch one off early, set on: false.
   To add another (Republic Day, Independence Day...), copy a block.
   ============================================================ */
window.OFFERS = [
  /* No sale running. To start one, add a block like this and upload the site again:
  { on: true, id: "REPUBLICDAY", label: "26% off", title: "Republic Day offer: 26% off",
    text: "Apply and pay by 26 Jan, 11:59 PM IST.",
    start: "2027-01-22T00:00:00+05:30", end: "2027-01-26T23:59:59+05:30",
    fine: "New clients only." }
  */
];

(function () {
  var now = Date.now();
  var offer = (window.OFFERS || []).filter(function (o) {
    return o.on && now >= Date.parse(o.start) && now <= Date.parse(o.end);
  })[0];
  window.OFFER = offer || null;
  if (!offer) return;
  var ms = Date.parse(offer.end) - now, h = Math.ceil(ms / 36e5);
  var left = h > 48 ? Math.ceil(h / 24) + " days left" : h > 1 ? "Ends in " + h + " hours" : "Ends within the hour";
  var bar = document.createElement("a");
  bar.className = "offer-bar";
  bar.href = "apply.html";
  bar.innerHTML = "<strong></strong> <span></span> <em></em>";
  bar.children[0].textContent = offer.title + ".";
  bar.children[1].textContent = offer.text;
  bar.children[2].textContent = left + " →";
  document.body.insertBefore(bar, document.body.firstChild);
})();

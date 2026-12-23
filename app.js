import {
  AREAS, CATEGORIES, LISTINGS,
  advanceBooking, createBooking, filterListings, marketplaceStats,
  priceBreakdown, reviewAfterReceipt, trustScore, verifyReceipt,
} from "./core.js";

const $ = id => document.getElementById(id);
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const menuBtn = $("menuBtn"), menu = $("menu");
function setMenu(open) {
  menu.classList.toggle("open", open);
  menuBtn.classList.toggle("open", open);
  menuBtn.setAttribute("aria-expanded", String(open));
  menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
}
menuBtn.addEventListener("click", () => setMenu(!menu.classList.contains("open")));
menu.addEventListener("click", e => { if (e.target.closest("a")) setMenu(false); });
document.addEventListener("keydown", e => { if (e.key === "Escape") setMenu(false); });

const CAT_STYLE = {
  "Home repair": ["i-wrench", "linear-gradient(145deg,#ff7a59,#e64f2e)"],
  "Cleaning": ["i-sparkle", "linear-gradient(145deg,#0e9f8a,#0b7a68)"],
  "Tutoring": ["i-book", "linear-gradient(145deg,#7c4dff,#5b2ea6)"],
  "Beauty": ["i-scissors", "linear-gradient(145deg,#ec4899,#be185d)"],
  "Delivery": ["i-truck", "linear-gradient(145deg,#f5b301,#d99a00)"],
  "Tech help": ["i-cpu", "linear-gradient(145deg,#2563eb,#1d4ed8)"],
};

let listings = LISTINGS.map(l => ({ ...l, verified: { ...l.verified }, slots: [...l.slots] }));
let selectedId = "pm-01";
let booking = null;
let lastReceiptHash = "pm_genesis";
let reviewStars = 5;

const stats = marketplaceStats(listings);
$("heroStats").innerHTML =
  "<div class='stat'><strong>" + stats.listings + "</strong><span>sample services across " + stats.areas + " areas</span></div>" +
  "<div class='stat'><strong>" + stats.jobs.toLocaleString("en-US") + "</strong><span>sample completed jobs behind the scores</span></div>" +
  "<div class='stat'><strong>" + stats.avgTrust + "</strong><span>average trust score, maths shown</span></div>";

for (const c of CATEGORIES) {
  const o = document.createElement("option"); o.value = c; o.textContent = c;
  $("categorySel").appendChild(o);
}
for (const a of AREAS) {
  const o = document.createElement("option"); o.value = a; o.textContent = a;
  $("areaSel").appendChild(o);
}

function selected() { return listings.find(l => l.id === selectedId) || listings[0]; }

function renderCards() {
  const out = filterListings(listings, {
    query: $("q").value,
    category: $("categorySel").value,
    area: $("areaSel").value,
    sort: $("sortSel").value,
    minTrust: Number($("minTrust").value),
  });
  $("resultCount").textContent = out.length + " of " + listings.length + " services shown. Tap one to book it below.";
  $("cards").innerHTML = out.map(l => {
    const t = trustScore(l);
    const [icon, bg] = CAT_STYLE[l.category] || ["i-pin", "var(--purple)"];
    return "<button type='button' class='card" + (l.id === selectedId ? " selected" : "") + "' data-id='" + l.id + "' data-tilt>" +
      "<span class='card-top'><span class='cat-icon' style='background:" + bg + "'><svg><use href='#" + icon + "'/></svg></span>" +
      "<span class='trust-badge'><strong>" + t.score + "</strong><span>Trust · " + t.band + "</span></span></span>" +
      "<h3>" + esc(l.service) + "</h3><p class='provider'>" + esc(l.provider) + "</p>" +
      "<p class='blurb'>" + esc(l.blurb) + "</p>" +
      "<span class='meta'>" +
      "<span><svg><use href='#i-pin'/></svg>" + esc(l.area) + "</span>" +
      "<span><svg class='star-ic'><use href='#i-star'/></svg>" + l.rating.toFixed(1) + " (" + l.reviews + ")</span>" +
      "<span><svg><use href='#i-check'/></svg>" + l.jobs + " jobs</span>" +
      "<span><svg><use href='#i-clock'/></svg>" + l.responseMins + " min reply</span></span>" +
      "<span class='price-row'><span class='price'>" + l.pricePi + " Pi<small>simulated price</small></span>" +
      "<span class='slots'>" + esc(l.slots[0]) + "<br>next slot</span></span></button>";
  }).join("") || "<p class='muted'>Nothing matches those filters. Lower the trust bar or clear the search.</p>";

  for (const card of $("cards").querySelectorAll(".card")) {
    card.addEventListener("click", () => {
      selectedId = card.dataset.id;
      renderCards();
      renderBookingPanel();
      document.getElementById("booking").scrollIntoView({ behavior: "smooth" });
    });
  }
}

function renderBookingPanel() {
  const l = selected();
  const t = trustScore(l);
  $("bookingTitle").textContent = l.service + " · " + l.provider;
  $("bookingBlurb").textContent = l.blurb + " Area: " + l.area + ". Trust " + t.score + " (" + t.band + ").";
  $("trustBreakdown").innerHTML = "<div class='trust-parts'>" + t.parts.map(p =>
    "<div class='trust-part'><span><b>" + esc(p.label) + "</b></span><b>" + p.points + " / " + p.max + "</b>" +
    "<small>" + esc(p.detail) + "</small>" +
    "<span class='bar'><div style='width:" + Math.round((p.points / p.max) * 100) + "%'></div></span></div>"
  ).join("") + "</div>";
  $("slotSel").innerHTML = l.slots.map(s => "<option>" + esc(s) + "</option>").join("");
  const b = priceBreakdown(l.pricePi);
  $("breakdown").innerHTML =
    "<div><span>Customer pays</span><b>" + b.customerPaysPi + " Pi</b></div>" +
    "<div><span>Provider receives</span><b>" + b.providerReceivesPi + " Pi</b></div>" +
    "<div><span>Platform fee, 5%</span><b>" + b.platformFeePi + " Pi</b></div>" +
    "<span class='note'>" + esc(b.note) + "</span>";
}

function setState(msg, bad) {
  const el = $("bookingState");
  el.textContent = msg;
  el.classList.toggle("bad", Boolean(bad));
}

const ACTIONS = [
  ["accept", "Provider accepts", "primary"],
  ["start", "Job starts", "primary"],
  ["providerDone", "Provider marks done", "gold"],
  ["customerConfirm", "Customer confirms", "gold"],
  ["dispute", "Open dispute", "danger"],
  ["resolveRefund", "Resolve: refund", "ghost"],
  ["resolveRelease", "Resolve: release", "ghost"],
];
const VALID = {
  requested: ["accept"],
  accepted: ["start", "dispute"],
  "in-progress": ["providerDone", "dispute"],
  "awaiting-confirm": ["customerConfirm", "dispute"],
  disputed: ["resolveRefund", "resolveRelease"],
  confirmed: [], refunded: [],
};

function renderTimeline() {
  if (!booking) return;
  $("timeline").innerHTML = booking.timeline.map(t =>
    "<li><b>" + esc(t.label) + "</b><small>" + esc(t.detail) + "</small></li>"
  ).join("");
  const valid = VALID[booking.status] || [];
  $("actionRow").innerHTML = ACTIONS
    .filter(([a]) => valid.includes(a))
    .map(([a, label, style]) => "<button type='button' class='btn " + style + " small' data-action='" + a + "'>" + label + "</button>")
    .join("");
  for (const btn of $("actionRow").querySelectorAll("button")) {
    btn.addEventListener("click", () => step(btn.dataset.action));
  }
  renderReceipt();
}

function renderReceipt() {
  const box = $("receiptBox"), review = $("reviewBox");
  if (!booking || !booking.receipt) {
    box.innerHTML = booking && booking.status === "refunded"
      ? "<div class='receipt-box'><h4>Refunded path complete</h4><p class='muted'>No trust receipt is issued on a refund, and no review unlocks. That keeps praise tied to finished work.</p></div>"
      : "";
    review.innerHTML = "";
    return;
  }
  const r = booking.receipt;
  const v = verifyReceipt(r);
  box.innerHTML = "<div class='receipt-box'><h4><svg><use href='#i-receipt'/></svg> Trust receipt " + esc(r.bookingId) + "</h4>" +
    "<div class='rc-row'><span>Service</span><b>" + esc(r.service) + ", " + esc(r.area) + "</b></div>" +
    "<div class='rc-row'><span>Provider / customer</span><b>" + esc(r.provider) + " / " + esc(r.customer) + "</b></div>" +
    "<div class='rc-row'><span>Slot</span><b>" + esc(r.slot) + "</b></div>" +
    "<div class='rc-row'><span>Price</span><b>" + r.pricePi + " Pi simulated</b></div>" +
    "<div class='rc-row'><span>Receipt hash</span><code>" + esc(r.receiptHash.slice(0, 22)) + "...</code></div>" +
    "<div class='rc-row'><span>Previous receipt</span><code>" + esc(String(r.prevReceiptHash).slice(0, 22)) + "</code></div>" +
    "<ul class='verify-list'>" + v.checks.map(c =>
      "<li><svg class='" + (c.pass ? "pass" : "fail") + "'><use href='#i-" + (c.pass ? "check" : "shield") + "'/></svg>" +
      "<span><b>" + esc(c.label) + ": " + (c.pass ? "pass" : "fail") + "</b><small>" + esc(c.detail) + "</small></span></li>"
    ).join("") + "</ul></div>";

  if (booking.review) {
    review.innerHTML = "<div class='review-box'><h4>Review saved</h4><p>" +
      "&#9733;".repeat(booking.review.stars) + " " + esc(booking.review.text || "No comment.") +
      "</p><p class='muted'>Provider rating and job count updated in the marketplace above.</p></div>";
    return;
  }
  review.innerHTML = "<div class='review-box'><h4>Review unlocked by this receipt</h4>" +
    "<div class='stars-input' id='starsInput'>" +
    [1, 2, 3, 4, 5].map(n => "<button type='button' data-stars='" + n + "' aria-label='" + n + " stars'>&#9733;</button>").join("") +
    "</div><label>Comment<input id='reviewText' value='Arrived on time, price matched the quote.'></label>" +
    "<button type='button' id='reviewBtn' class='btn gold small'>Save review</button></div>";
  const paint = () => {
    for (const b of $("starsInput").children) b.classList.toggle("on", Number(b.dataset.stars) <= reviewStars);
  };
  for (const b of $("starsInput").children) {
    b.addEventListener("click", () => { reviewStars = Number(b.dataset.stars); paint(); });
  }
  paint();
  $("reviewBtn").addEventListener("click", () => {
    const idx = listings.findIndex(l => l.id === booking.listingId);
    const res = reviewAfterReceipt(listings[idx], booking, reviewStars, $("reviewText").value);
    if (res.error) { setState(res.error, true); return; }
    listings[idx] = res.listing;
    booking = res.booking;
    setState("Review saved. " + res.listing.provider + " now shows " + res.listing.rating.toFixed(1) +
      " from " + res.listing.reviews + " reviews and " + res.listing.jobs + " jobs.");
    renderCards();
    renderBookingPanel();
    renderTimeline();
  });
}

function step(action) {
  const res = advanceBooking(booking, action, lastReceiptHash);
  if (res.error) { setState(res.error, true); return; }
  booking = res.booking;
  if (booking.receipt) lastReceiptHash = booking.receipt.receiptHash;
  setState("Booking " + booking.id + " is now " + booking.status + ".");
  renderTimeline();
}

$("bookBtn").addEventListener("click", () => {
  try {
    booking = createBooking(selected(), {
      customer: $("customerName").value,
      slot: $("slotSel").value,
      note: $("bookingNote").value,
    });
    setState("Booking " + booking.id + " requested for " + booking.slot +
      ". Simulated hold only, no Pi is locked.");
    renderTimeline();
  } catch (err) {
    setState(err.message, true);
  }
});

for (const id of ["q", "categorySel", "areaSel", "sortSel"]) {
  $(id).addEventListener("input", renderCards);
  $(id).addEventListener("change", renderCards);
}
$("minTrust").addEventListener("input", () => {
  $("minTrustVal").textContent = $("minTrust").value;
  renderCards();
});

renderCards();
renderBookingPanel();

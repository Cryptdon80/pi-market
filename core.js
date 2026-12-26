// PiMarket core logic. Pure functions, no DOM, tested in tests/core.test.mjs.
// Local receipt engine. Pi Browser authentication and payment connect in the release flow.

export const CATEGORIES = ["All", "Home repair", "Cleaning", "Tutoring", "Beauty", "Delivery", "Tech help"];
export const AREAS = ["All areas", "Yaba", "Ikeja", "Lekki", "Surulere", "Ajah", "Ikorodu"];

export const LISTINGS = [
  { id: "pm-01", provider: "Bola Fixes", service: "Generator and inverter repair", category: "Home repair", area: "Yaba", pricePi: 18, jobs: 142, rating: 4.9, reviews: 118, responseMins: 12, repeatPct: 64, verified: { id: true, area: true, skill: true }, slots: ["Today 16:00", "Tomorrow 09:00", "Tomorrow 13:00"], blurb: "Fault finding first, quote before parts, old parts returned to you." },
  { id: "pm-02", provider: "CleanNest Crew", service: "Deep clean for 2 bed flat", category: "Cleaning", area: "Lekki", pricePi: 22, jobs: 210, rating: 4.8, reviews: 176, responseMins: 20, repeatPct: 58, verified: { id: true, area: true, skill: true }, slots: ["Tomorrow 08:00", "Sat 10:00"], blurb: "Kitchen, bathrooms and windows. Bring our own supplies, photo checklist at the end." },
  { id: "pm-03", provider: "Miss Ada Tutors", service: "Maths and physics, SS1 to SS3", category: "Tutoring", area: "Ikeja", pricePi: 9, jobs: 96, rating: 5.0, reviews: 84, responseMins: 35, repeatPct: 81, verified: { id: true, area: false, skill: true }, slots: ["Today 18:00", "Thu 17:00", "Sat 11:00"], blurb: "WAEC style drills with a short progress note after every session." },
  { id: "pm-04", provider: "Tayo Braids Studio", service: "Knotless braids, home service", category: "Beauty", area: "Surulere", pricePi: 14, jobs: 167, rating: 4.9, reviews: 149, responseMins: 15, repeatPct: 72, verified: { id: true, area: true, skill: false }, slots: ["Tomorrow 10:00", "Fri 09:00"], blurb: "Hair included options, finish time agreed before we start." },
  { id: "pm-05", provider: "SwiftErrand", service: "Same day document and parcel run", category: "Delivery", area: "Yaba", pricePi: 6, jobs: 320, rating: 4.7, reviews: 260, responseMins: 8, repeatPct: 49, verified: { id: true, area: true, skill: true }, slots: ["Today 15:30", "Today 17:30", "Tomorrow 09:30"], blurb: "Pickup photo, drop photo, receiver name confirmed in the receipt." },
  { id: "pm-06", provider: "PhoneDoctor NG", service: "Screen and battery replacement", category: "Tech help", area: "Ikeja", pricePi: 11, jobs: 188, rating: 4.8, reviews: 151, responseMins: 18, repeatPct: 55, verified: { id: true, area: true, skill: true }, slots: ["Today 16:30", "Tomorrow 11:00"], blurb: "Part grade stated before fitting, 30 day fitting warranty in writing." },
  { id: "pm-07", provider: "Kemi Plumbing", service: "Leak repair and tap fitting", category: "Home repair", area: "Ajah", pricePi: 13, jobs: 74, rating: 4.6, reviews: 61, responseMins: 42, repeatPct: 44, verified: { id: true, area: false, skill: true }, slots: ["Tomorrow 09:00", "Sat 09:00"], blurb: "Video of the leak first so the right fittings arrive with me." },
  { id: "pm-08", provider: "StudyCircle Junior", service: "Primary maths and reading club", category: "Tutoring", area: "Ikorodu", pricePi: 5, jobs: 58, rating: 4.9, reviews: 47, responseMins: 50, repeatPct: 76, verified: { id: false, area: true, skill: true }, slots: ["Sat 10:00", "Sun 14:00"], blurb: "Small groups of six, parent note every week." },
  { id: "pm-09", provider: "FreshPress Laundry", service: "Wash, press and return in 24 hours", category: "Cleaning", area: "Surulere", pricePi: 8, jobs: 240, rating: 4.7, reviews: 198, responseMins: 25, repeatPct: 67, verified: { id: true, area: true, skill: false }, slots: ["Today 18:00", "Tomorrow 08:30"], blurb: "Counted bag photo at pickup and return, missing item rule stated up front." },
];

function cyrb53(str, seed = 0) {
  let h1 = 0xdeadbeef ^ seed, h2 = 0x41c6ce57 ^ seed;
  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (h2 >>> 0).toString(16).padStart(8, "0") + (h1 >>> 0).toString(16).padStart(8, "0");
}

export function demoHash(text) {
  const s = String(text);
  return "pm_" + cyrb53(s, 17) + cyrb53(s, 271);
}

// Transparent trust score. Every point is explained, nothing is a black box.
export function trustScore(listing) {
  const ratingPts = Math.round((Math.min(5, Math.max(0, listing.rating)) / 5) * 30);
  const jobsPts = Math.round((Math.min(150, Math.max(0, listing.jobs)) / 150) * 25);
  const repeatPts = Math.round((Math.min(100, Math.max(0, listing.repeatPct)) / 100) * 20);
  const responsePts = Math.max(0, Math.round(15 - Math.max(0, listing.responseMins - 5) / 4));
  const verifiedCount = ["id", "area", "skill"].filter(k => listing.verified && listing.verified[k]).length;
  const verifiedPts = Math.round((verifiedCount / 3) * 10);
  const parts = [
    { label: "Rating", points: ratingPts, max: 30, detail: listing.rating.toFixed(1) + " from " + listing.reviews + " reviews" },
    { label: "Completed jobs", points: jobsPts, max: 25, detail: listing.jobs + " jobs, capped at 150 for scoring" },
    { label: "Repeat customers", points: repeatPts, max: 20, detail: listing.repeatPct + "% come back" },
    { label: "Response speed", points: responsePts, max: 15, detail: "Replies in about " + listing.responseMins + " minutes" },
    { label: "Checks passed", points: verifiedPts, max: 10, detail: verifiedCount + " of 3 checks on file: ID, area, skill" },
  ];
  const score = parts.reduce((s, p) => s + p.points, 0);
  const band = score >= 85 ? "Strong" : score >= 70 ? "Solid" : score >= 55 ? "Growing" : "New";
  return { score, band, parts };
}

export function filterListings(listings, opts = {}) {
  const q = String(opts.query || "").trim().toLowerCase();
  const category = opts.category || "All";
  const area = opts.area || "All areas";
  const maxPrice = opts.maxPrice == null ? Infinity : Number(opts.maxPrice);
  const minTrust = Number(opts.minTrust || 0);
  let out = listings.filter(l => {
    if (category !== "All" && l.category !== category) return false;
    if (area !== "All areas" && l.area !== area) return false;
    if (l.pricePi > maxPrice) return false;
    if (trustScore(l).score < minTrust) return false;
    if (q && !(l.provider + " " + l.service + " " + l.category + " " + l.area).toLowerCase().includes(q)) return false;
    return true;
  });
  const sort = opts.sort || "trust";
  if (sort === "price-low") out = [...out].sort((a, b) => a.pricePi - b.pricePi);
  else if (sort === "price-high") out = [...out].sort((a, b) => b.pricePi - a.pricePi);
  else if (sort === "jobs") out = [...out].sort((a, b) => b.jobs - a.jobs);
  else out = [...out].sort((a, b) => trustScore(b).score - trustScore(a).score);
  return out;
}

export function priceBreakdown(pricePi) {
  const price = Math.round((Number(pricePi) || 0) * 100) / 100;
  const fee = Math.round(price * 0.05 * 100) / 100;
  return {
    pricePi: price,
    platformFeePi: fee,
    providerReceivesPi: Math.round((price - fee) * 100) / 100,
    customerPaysPi: price,
    note: "Preview Pi amounts for the launch flow.",
  };
}

let bookingSeq = 1000;
export function createBooking(listing, opts = {}) {
  const customer = String(opts.customer || "").trim();
  if (!listing || !listing.id) throw new Error("Pick a service first.");
  if (customer.length < 2) throw new Error("Customer name needs at least 2 characters.");
  if (!listing.slots.includes(opts.slot)) throw new Error("Pick one of the listed time slots.");
  bookingSeq += 1;
  return {
    id: "BK-" + bookingSeq,
    listingId: listing.id,
    provider: listing.provider,
    service: listing.service,
    area: listing.area,
    customer,
    slot: opts.slot,
    note: String(opts.note || "").trim(),
    pricePi: listing.pricePi,
    status: "requested",
    timeline: [{ step: "requested", label: "Booking requested", detail: customer + " picked " + opts.slot + "." }],
    receipt: null,
    review: null,
  };
}

const FLOW = {
  accept: { from: ["requested"], to: "accepted", label: "Provider accepted", detail: "Slot held. Preview hold. Roadmap: Pi lock." },
  start: { from: ["accepted"], to: "in-progress", label: "Job started", detail: "Provider marked arrival and start." },
  providerDone: { from: ["in-progress"], to: "awaiting-confirm", label: "Provider marked done", detail: "Customer checks the work before any release." },
  customerConfirm: { from: ["awaiting-confirm"], to: "confirmed", label: "Customer confirmed", detail: "Trust receipt issued. Review unlocked." },
  dispute: { from: ["accepted", "in-progress", "awaiting-confirm"], to: "disputed", label: "Dispute opened", detail: "Preview hold stays frozen while both sides add notes." },
  resolveRefund: { from: ["disputed"], to: "refunded", label: "Dispute resolved, refund path", detail: "Preview refund path. Roadmap: Pi refund." },
  resolveRelease: { from: ["disputed"], to: "confirmed", label: "Dispute resolved, release path", detail: "Trust receipt issued after review of notes." },
};

export function advanceBooking(booking, action, prevReceiptHash = "pm_genesis") {
  const rule = FLOW[action];
  if (!rule) return { error: "Unknown action: " + action };
  if (!rule.from.includes(booking.status)) {
    return { error: "Cannot " + action + " while booking is " + booking.status + "." };
  }
  const next = {
    ...booking,
    status: rule.to,
    timeline: [...booking.timeline, { step: rule.to, label: rule.label, detail: rule.detail }],
  };
  if (rule.to === "confirmed") next.receipt = makeReceipt(next, prevReceiptHash);
  return { booking: next };
}

export function makeReceipt(booking, prevReceiptHash = "pm_genesis") {
  const body = {
    kind: "pimarket-trust-receipt",
    version: 1,
    releaseScope: "local-receipt",
    bookingId: booking.id,
    provider: booking.provider,
    customer: booking.customer,
    service: booking.service,
    area: booking.area,
    slot: booking.slot,
    pricePi: booking.pricePi,
    breakdown: priceBreakdown(booking.pricePi),
    steps: booking.timeline.map(t => t.step),
    prevReceiptHash,
    note: "Local trust receipt. Release flow: Pi Browser session, Pi payment and receipt anchoring.",
  };
  return { ...body, receiptHash: demoHash(JSON.stringify(body)) };
}

export function verifyReceipt(receipt) {
  if (!receipt || receipt.kind !== "pimarket-trust-receipt") {
    return { ok: false, checks: [{ label: "Receipt type", pass: false, detail: "Not a PiMarket trust receipt." }] };
  }
  const { receiptHash, ...body } = receipt;
  const recomputed = demoHash(JSON.stringify(body));
  const checks = [
    {
      label: "Receipt integrity hash",
      pass: recomputed === receiptHash,
      detail: recomputed === receiptHash ? "Receipt fields unchanged since issue." : "Receipt changed after issue. Treat as tampered.",
    },
    {
      label: "Both sides confirmed",
      pass: Array.isArray(receipt.steps) && receipt.steps.includes("confirmed"),
      detail: "Timeline ends in a confirmed step before review unlocks.",
    },
    {
      label: "Price breakdown adds up",
      pass: Math.abs(receipt.breakdown.providerReceivesPi + receipt.breakdown.platformFeePi - receipt.breakdown.customerPaysPi) < 0.001,
      detail: "Provider share plus platform fee equals customer total.",
    },
    {
      label: "Release scope label",
      pass: receipt.releaseScope === "local-receipt" && /Release flow: Pi Browser/.test(receipt.note || ""),
      detail: "Receipt states its scope and the Pi Browser release flow.",
    },
  ];
  return { ok: checks.every(c => c.pass), checks };
}

export function reviewAfterReceipt(listing, booking, stars, text = "") {
  if (!booking || booking.status !== "confirmed" || !booking.receipt) {
    return { error: "Reviews unlock only after a confirmed trust receipt." };
  }
  const s = Number(stars);
  if (!(s >= 1 && s <= 5)) return { error: "Stars must be 1 to 5." };
  if (booking.review) return { error: "This booking already has a review." };
  const reviews = listing.reviews + 1;
  const rating = Math.round(((listing.rating * listing.reviews + s) / reviews) * 10) / 10;
  return {
    listing: { ...listing, reviews, rating, jobs: listing.jobs + 1 },
    booking: { ...booking, review: { stars: s, text: String(text).trim() } },
  };
}

export function marketplaceStats(listings) {
  const scores = listings.map(l => trustScore(l).score);
  return {
    listings: listings.length,
    areas: new Set(listings.map(l => l.area)).size,
    jobs: listings.reduce((s, l) => s + l.jobs, 0),
    avgTrust: Math.round(scores.reduce((a, b) => a + b, 0) / Math.max(1, scores.length)),
  };
}


// Pi-Secured Reputation Receipt: one confirmed receipt, two matching halves,
// and reputation that only moves when that receipt exists. The seal on this
// page is the local hash chain. Pi Browser authentication, payment and
// receipt anchoring join in the release flow named in piReadiness().
// Customer and provider each hold a short code derived from the same receipt
// hash. Either side can read their code to the other and check the pair.
// Changing any receipt field breaks both codes, so a quiet edit shows at once.
function relayCode(receipt, side) {
  const raw = demoHash(receipt.receiptHash + "|" + side + "|" + receipt.bookingId).slice(3, 11).toUpperCase();
  return "PM-" + (side === "customer" ? "C" : "P") + "-" + raw.slice(0, 4) + "-" + raw.slice(4, 8);
}
export function relayCodes(receipt) {
  if (!receipt || !receipt.receiptHash) return null;
  return {
    customer: relayCode(receipt, "customer"),
    provider: relayCode(receipt, "provider"),
    seal: demoHash(receipt.receiptHash + "|relay-seal").slice(3, 13).toUpperCase(),
  };
}
export function verifyRelay(receipt, enteredCode) {
  const codes = relayCodes(receipt);
  if (!codes) return { ok: false, side: null, detail: "No confirmed receipt to relay yet." };
  const entered = String(enteredCode || "").trim().toUpperCase();
  const intact = verifyReceipt(receipt).ok;
  if (!intact) return { ok: false, side: null, detail: "Receipt fields changed after issue. Relay codes no longer match." };
  if (entered === codes.customer) return { ok: true, side: "customer", detail: "Customer half matches this receipt." };
  if (entered === codes.provider) return { ok: true, side: "provider", detail: "Provider half matches this receipt." };
  return { ok: false, side: null, detail: "That code belongs to a different receipt." };
}

// Pi Browser release readiness. Each lane names the exact SDK surface and the
// backend duty behind it, so the wiring order is inspectable before launch.
export function piReadiness() {
  return [
    { lane: "Authentication", sdk: "Pi.init then Pi.authenticate with username and payments scopes",
      backend: "Verify the access token against the Platform API /me endpoint. Client user data is display only.",
      placement: "Sign in from the booking panel. Provider identity joins the trust checks." },
    { lane: "Payments", sdk: "Pi.createPayment with an incomplete payment handler on authenticate",
      backend: "Server approval before the wallet prompt, server completion after the transaction. Server API Key stays on the backend.",
      placement: "Customer pays at accept. Release follows customer confirmation, refund follows the dispute path." },
    { lane: "Ads", sdk: "Pi.Ads interstitial, rewarded and banner placements",
      backend: "Rewarded ads verified on the server before any reward is granted.",
      placement: "Rewarded placement after a confirmed receipt, for example a trust boost review prompt. Never inside a dispute." },
  ];
}


// The signature in one object: receipt, relay halves, and the reputation
// movement the receipt earns. No receipt, no reputation movement.
export function reputationReceipt(listing, booking, stars = 5) {
  if (!booking || !booking.receipt) {
    return { ok: false, detail: "Reputation moves only after a confirmed receipt." };
  }
  const before = trustScore(listing);
  const reviewed = reviewAfterReceipt(listing, booking, stars, "");
  if (reviewed.error) return { ok: false, detail: reviewed.error };
  const after = trustScore(reviewed.listing);
  return {
    ok: true,
    name: "Pi-Secured Reputation Receipt",
    receiptHash: booking.receipt.receiptHash,
    relay: relayCodes(booking.receipt),
    provider: listing.provider,
    trustBefore: before.score,
    trustAfter: after.score,
    trustDelta: after.score - before.score,
    jobsBefore: listing.jobs,
    jobsAfter: reviewed.listing.jobs,
    ratingBefore: listing.rating,
    ratingAfter: reviewed.listing.rating,
    reviewsBefore: listing.reviews,
    reviewsAfter: reviewed.listing.reviews,
    partsDelta: after.parts.map((part, i) => ({ label: part.label, before: before.parts[i].points, after: part.points })),
    scope: "Local hash chained seal on this page. Pi Browser authentication, payment and receipt anchoring in the release flow.",
  };
}

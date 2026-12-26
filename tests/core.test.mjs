import assert from "node:assert/strict";
import {
  LISTINGS, advanceBooking, createBooking, filterListings, marketplaceStats,
  priceBreakdown, reviewAfterReceipt, trustScore, verifyReceipt, relayCodes, verifyRelay, piReadiness, reputationReceipt,
} from "../core.js";

let passed = 0;
const t = (name, fn) => { fn(); passed++; console.log("ok - " + name); };
const bola = LISTINGS[0];

function confirmedBooking() {
  let b = createBooking(bola, { customer: "DoN Demo", slot: bola.slots[0] });
  for (const a of ["accept", "start", "providerDone", "customerConfirm"]) {
    const r = advanceBooking(b, a);
    assert.equal(r.error, undefined);
    b = r.booking;
  }
  return b;
}

t("trust score parts add up to the total and cap at 100", () => {
  for (const l of LISTINGS) {
    const s = trustScore(l);
    assert.equal(s.parts.reduce((a, p) => a + p.points, 0), s.score);
    assert.ok(s.score <= 100 && s.score > 0);
    assert.equal(s.parts.length, 5);
  }
});

t("strong provider outscores a weaker one", () => {
  const weak = { ...bola, rating: 3.2, jobs: 4, repeatPct: 5, responseMins: 180, verified: { id: false, area: false, skill: false } };
  assert.ok(trustScore(bola).score > trustScore(weak).score + 30);
});

t("filters combine search, category, area and trust", () => {
  assert.ok(filterListings(LISTINGS, { query: "generator" }).some(l => l.id === "pm-01"));
  assert.ok(filterListings(LISTINGS, { category: "Tutoring" }).every(l => l.category === "Tutoring"));
  assert.ok(filterListings(LISTINGS, { area: "Yaba" }).every(l => l.area === "Yaba"));
  assert.ok(filterListings(LISTINGS, { minTrust: 90 }).every(l => trustScore(l).score >= 90));
  assert.equal(filterListings(LISTINGS, { query: "zzzz" }).length, 0);
});

t("sorting by price and trust works", () => {
  const byPrice = filterListings(LISTINGS, { sort: "price-low" });
  assert.ok(byPrice[0].pricePi <= byPrice[byPrice.length - 1].pricePi);
  const byTrust = filterListings(LISTINGS, { sort: "trust" });
  assert.ok(trustScore(byTrust[0]).score >= trustScore(byTrust[byTrust.length - 1]).score);
});

t("price breakdown adds up with a 5 percent fee", () => {
  const b = priceBreakdown(18);
  assert.equal(b.platformFeePi, 0.9);
  assert.equal(b.providerReceivesPi, 17.1);
  assert.equal(b.customerPaysPi, 18);
  assert.match(b.note, /Preview Pi amounts/);
});

t("booking validation rejects bad name and slot", () => {
  assert.throws(() => createBooking(bola, { customer: "x", slot: bola.slots[0] }), /at least 2/);
  assert.throws(() => createBooking(bola, { customer: "DoN", slot: "Midnight" }), /listed time slots/);
});

t("happy path reaches confirmed with a receipt", () => {
  const b = confirmedBooking();
  assert.equal(b.status, "confirmed");
  assert.ok(b.receipt);
  assert.equal(b.receipt.bookingId, b.id);
  assert.equal(b.timeline.length, 5);
});

t("invalid transitions are refused with a reason", () => {
  const b = createBooking(bola, { customer: "DoN Demo", slot: bola.slots[0] });
  assert.match(advanceBooking(b, "customerConfirm").error, /Cannot customerConfirm/);
  assert.match(advanceBooking(b, "fly").error, /Unknown action/);
});

t("dispute can end in refund with no receipt", () => {
  let b = createBooking(bola, { customer: "DoN Demo", slot: bola.slots[0] });
  b = advanceBooking(b, "accept").booking;
  b = advanceBooking(b, "dispute").booking;
  b = advanceBooking(b, "resolveRefund").booking;
  assert.equal(b.status, "refunded");
  assert.equal(b.receipt, null);
});

t("dispute can end in release with a receipt", () => {
  let b = createBooking(bola, { customer: "DoN Demo", slot: bola.slots[0] });
  b = advanceBooking(b, "accept").booking;
  b = advanceBooking(b, "start").booking;
  b = advanceBooking(b, "dispute").booking;
  b = advanceBooking(b, "resolveRelease").booking;
  assert.equal(b.status, "confirmed");
  assert.ok(b.receipt);
});

t("honest receipt verifies and tampered receipt fails", () => {
  const b = confirmedBooking();
  assert.equal(verifyReceipt(b.receipt).ok, true);
  const bad = { ...b.receipt, pricePi: 1 };
  assert.equal(verifyReceipt(bad).ok, false);
});

t("receipt chains to the previous receipt hash", () => {
  const first = confirmedBooking();
  let b = createBooking(bola, { customer: "Second Customer", slot: bola.slots[1] });
  for (const a of ["accept", "start", "providerDone"]) b = advanceBooking(b, a).booking;
  b = advanceBooking(b, "customerConfirm", first.receipt.receiptHash).booking;
  assert.equal(b.receipt.prevReceiptHash, first.receipt.receiptHash);
  assert.equal(verifyReceipt(b.receipt).ok, true);
});

t("review is locked before a confirmed receipt", () => {
  const b = createBooking(bola, { customer: "DoN Demo", slot: bola.slots[0] });
  assert.match(reviewAfterReceipt(bola, b, 5).error, /only after a confirmed/);
});

t("review after receipt updates rating, reviews and jobs once", () => {
  const b = confirmedBooking();
  const res = reviewAfterReceipt(bola, b, 5, "Great work");
  assert.equal(res.listing.reviews, bola.reviews + 1);
  assert.equal(res.listing.jobs, bola.jobs + 1);
  assert.match(reviewAfterReceipt(res.listing, res.booking, 5).error, /already has a review/);
  assert.match(reviewAfterReceipt(bola, b, 9).error, /1 to 5/);
});

t("marketplace stats summarise the sample", () => {
  const s = marketplaceStats(LISTINGS);
  assert.equal(s.listings, 9);
  assert.equal(s.areas, 6);
  assert.ok(s.jobs > 1000);
  assert.ok(s.avgTrust > 50);
});

t("receipt carries the release scope label", () => {
  const b = confirmedBooking();
  assert.equal(b.receipt.releaseScope, "local-receipt");
  assert.match(b.receipt.note, /Release flow: Pi Browser/);
});

t("receipt relay codes match both halves and reject strangers", () => {
  const b = confirmedBooking();
  const codes = relayCodes(b.receipt);
  assert.match(codes.customer, /^PM-C-[0-9A-F]{4}-[0-9A-F]{4}$/);
  assert.match(codes.provider, /^PM-P-[0-9A-F]{4}-[0-9A-F]{4}$/);
  assert.notEqual(codes.customer, codes.provider);
  assert.equal(verifyRelay(b.receipt, codes.customer).side, "customer");
  assert.equal(verifyRelay(b.receipt, codes.provider.toLowerCase()).side, "provider");
  assert.equal(verifyRelay(b.receipt, "PM-C-0000-0000").ok, false);
});

t("receipt relay breaks when a receipt field changes", () => {
  const b = confirmedBooking();
  const codes = relayCodes(b.receipt);
  const tampered = { ...b.receipt, pricePi: 1 };
  assert.equal(verifyRelay(tampered, codes.provider).ok, false);
});

t("pi readiness names auth payments and ads with backend duties", () => {
  const lanes = piReadiness();
  assert.deepEqual(lanes.map(l => l.lane), ["Authentication", "Payments", "Ads"]);
  assert.match(lanes[0].sdk, /Pi\.authenticate/);
  assert.match(lanes[1].backend, /Server API Key/);
  assert.match(lanes[2].backend, /verified on the server/);
});


t("pi-secured reputation receipt moves trust only with a receipt", () => {
  const b = confirmedBooking();
  const r = reputationReceipt(bola, b, 5);
  assert.equal(r.ok, true);
  assert.equal(r.name, "Pi-Secured Reputation Receipt");
  assert.equal(r.jobsAfter, r.jobsBefore + 1);
  assert.ok(r.trustAfter >= r.trustBefore);
  assert.match(r.relay.provider, /^PM-P-/);
  assert.match(r.scope, /Pi Browser authentication/);
  const open = createBooking(bola, { customer: "DoN Demo", slot: bola.slots[0] });
  assert.equal(reputationReceipt(bola, open, 5).ok, false);
});

console.log(passed + " tests passed");

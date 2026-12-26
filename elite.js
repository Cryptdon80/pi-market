
import { LISTINGS, advanceBooking, createBooking, relayCodes, verifyRelay, reputationReceipt } from "./core.js";
const $ = id => document.getElementById(id);
let relayReceipt = null, tampered = false;
const STAGES = ["requested","accepted","in-progress","awaiting-confirm","confirmed"];
function paintSteps(upto){
  document.querySelectorAll("#relaySteps span").forEach((el,i)=>el.classList.toggle("on", i<=upto));
}
function verdict(ok, text){
  const v = $("relayVerdict"); v.hidden = false;
  v.className = "relay-verdict" + (ok ? "" : " bad"); v.textContent = text;
}
function showCodes(){
  const codes = relayCodes(relayReceipt);
  $("relayCustomer").textContent = codes.customer;
  $("relayProvider").textContent = codes.provider;
  $("relaySeal").textContent = "Relay seal " + codes.seal + " · Receipt " + relayReceipt.bookingId +
    " · " + relayReceipt.service + " · " + relayReceipt.pricePi + " Pi preview";
  $("relayInput").value = codes.provider;
}
$("relayRun").addEventListener("click", () => {
  tampered = false;
  const listing = LISTINGS[0];
  let b = createBooking(listing, { customer: "DoN Demo", slot: listing.slots[0] });
  paintSteps(0); verdict(true, "Booking requested for " + listing.provider + ". Walking the job to confirmation.");
  const actions = ["accept","start","providerDone","customerConfirm"];
  actions.forEach((a,i)=> setTimeout(()=>{
    b = advanceBooking(b, a).booking; paintSteps(i+1);
    if (b.receipt){ relayReceipt = b.receipt; showCodes();
      const rep = reputationReceipt(listing, b, 5);
      if (rep.ok) $("relayReputation").textContent = rep.name + ": " + rep.provider +
        " jobs " + rep.jobsBefore + " to " + rep.jobsAfter + ", reviews " + rep.reviewsBefore + " to " + rep.reviewsAfter +
        ", rating held at " + rep.ratingAfter.toFixed(1) + " from a 5 star confirmed job, trust " + rep.trustBefore +
        " to " + rep.trustAfter + ". Reputation moved because the receipt exists, and only then.";
      verdict(true, "Receipt issued. Two halves, one seal. Check the provider code, then try the tamper test."); }
  }, 420*(i+1)));
});
$("relayCheck").addEventListener("click", () => {
  if (!relayReceipt) return verdict(false, "Run the relay first. A confirmed receipt issues the two codes.");
  const r = verifyRelay(relayReceipt, $("relayInput").value);
  verdict(r.ok, (r.ok ? "Match. " : "No match. ") + r.detail);
});
$("relayTamper").addEventListener("click", () => {
  if (!relayReceipt) return verdict(false, "Run the relay first, then tamper with the price.");
  tampered = !tampered;
  const shown = tampered ? { ...relayReceipt, pricePi: 1 } : relayReceipt;
  $("relaySeal").textContent = (tampered ? "Price edited to 1 Pi after issue. " : "Original receipt restored. ") +
    "Receipt " + shown.bookingId + " · " + shown.service + " · " + shown.pricePi + " Pi preview";
  const r = verifyRelay(shown, $("relayInput").value);
  verdict(r.ok, (r.ok ? "Match. " : "No match. ") + r.detail);
  $("relayTamper").textContent = tampered ? "Restore original receipt" : "Tamper test: edit the price";
});

/* Pause the prism off screen. Transform only, no layout work. */
const prism = document.getElementById("relayPrism");
if (prism && "IntersectionObserver" in window) {
  new IntersectionObserver(es => es.forEach(e => prism.classList.toggle("paused", !e.isIntersecting))).observe(prism);
}

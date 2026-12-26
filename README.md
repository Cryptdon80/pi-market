# PiMarket

Book local help. Both sides leave with a trust receipt.

PiMarket is a local services marketplace build for the Pi Next Hackathon. Customers browse nearby providers scored in the open, point by point. A booking walks through request, accept, start, done and confirm, with a dispute path built in. Confirmation issues a trust receipt both sides keep, chained to the previous receipt. Reviews unlock only after that receipt, so praise has to come from finished work.

## Status

Prices are preview Pi amounts. Providers, areas, ratings and checks are sample data for the Lagos launch areas. Pi Browser release: app registration in the Developer Portal, then authentication, payments and ads wired lane by lane.

## Event facts used

- Pi Next Hackathon, 200,000 USDT prize pool: 50,000 USDT in Judges Picks and 150,000 USDT in Community Engagement Awards.
- Final submissions due 5 Jan 2027 at 11:59 PM PST, which is 6 Jan 2027 at 07:59 UTC, with a public demo video of 3 minutes or less.
- Standard Pi apps register in the Developer Web Console under the Hackathon tab and run in Pi Browser. Every team member must register individually to be prize eligible. SoloHost apps for Pi Desktop are the other route.
- Sources checked 23 Dec 2026: Pi Network Pi Next page and Developer Web Console announcement. See RESEARCH.md.

## Run it

Open index.html through any static server, for example:

    python3 -m http.server 8080

Then visit http://localhost:8080. No build step, no dependencies, no keys.

## Test it

    node tests/core.test.mjs

19 tests cover trust scoring, filtering and sorting, price breakdown, booking validation, the happy path, invalid transitions, both dispute outcomes, receipt verification and chaining, Pi-Secured Reputation Receipt codes and tamper failure, Pi readiness lanes, review locking and updating, stats and the release scope label.

## How the demo flows

1. Search or filter the nine sample services by category, area and minimum trust.
2. Tap a card. The booking panel shows exactly where its trust points come from.
3. Request a booking, then step through accept, start, done and confirm.
4. Read the trust receipt and its verification checks. Save a review and watch the provider rating and job count update.
5. Run it again and open a dispute to see the refund and release paths.

## Files

- index.html, styles.css: page and design system, warm light marketplace theme, hamburger to X menu.
- core.js: pure marketplace and booking logic, no DOM.
- app.js: marketplace, booking flow, receipt and review UI.
- sleek-3d.css, sleek-3d.js: 3D rings, pointer tilt, floating depth.
- motion.css, motion.js: scroll reveal and hero motion, reduced motion safe.
- tests/core.test.mjs: automated tests.
- screenshots: laptop and mobile captures.
- RESEARCH.md, WRITEUP.md, DEMO-SCRIPT.md, IDEAS.md, LESSONS.md, CHANGELOG.md.

## Next step to a real entry

Create the Pi account, open Pi Browser, register in the Developer Web Console under the Hackathon tab, then wire Pi authentication and the Pi payment flow in place of the preview hold. Seed one area with real providers who agree to be listed, so early trust scores come from real jobs, and plan community launch early because engagement awards are the larger pool.

## 26 Dec elite update: Pi-Secured Reputation Receipt and Pi readiness

Pi-Secured Reputation Receipt is the signature mechanism. A confirmed receipt issues two short codes, a customer half and a provider half, from one seal. Either side can verify the other half on the page. Editing any receipt field after issue breaks both codes, and the page carries a tamper test that proves it in one tap. Engine functions relayCodes and verifyRelay, covered by tests. Total tests: 19.

Proof and roadmap now carry a Pi Browser build readiness section. Authentication: Pi.init then Pi.authenticate with username and payments scopes, backend token verification against the Platform API /me endpoint. Payments: Pi.createPayment with an incomplete payment handler, server approval before the wallet prompt and server completion after, Server API Key on the backend only. Ads: Pi.Ads interstitial, rewarded and banner placements, rewarded ads verified on the server, placed after a confirmed receipt and never inside a dispute. App network is chosen at registration and cannot change, so Testnet and Mainnet register as two apps.

Owner step: team registration and Pi KYC. Each team member registers individually for prize eligibility. The partner account completes Pi KYC in Pi Browser, then the app registers in the Developer Portal under the Hackathon tab. Step by step guide in OWNER-STEP.md.

Live: https://cryptdon80.github.io/pi-market/
Repository: https://github.com/Cryptdon80/pi-market

3D mechanism: the hero carries a solid rotating relay prism on the first mobile screen. Faces read Pi, PM-C, PM-P, Check, Seal and Relay, so the signature mechanism is visible before scrolling. Transform only animation, pauses off screen through IntersectionObserver, static angled fallback under prefers-reduced-motion. Editorial pills nav, light switch and dark mode preserved.

Signature name, exact: Pi-Secured Reputation Receipt. Demonstration on the page: run the booking to confirmation, read the customer and provider halves, verify a half, run the tamper test, and read the reputation line showing trust, jobs and rating movement earned by that receipt. Scope stated on the page: the seal here is the local hash chain, and Pi Browser authentication, payment and receipt anchoring join in the release flow. Brother partner KYC, then Developer Portal registration, then Auth, Payments and Ads wiring in that order. Guide in OWNER-STEP.md. Tests: 20.

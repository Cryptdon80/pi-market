# PiMarket

Book local help. Both sides leave with a trust receipt.

PiMarket is a local services marketplace prototype for the Pi Next Hackathon. Customers browse nearby providers scored in the open, point by point. A booking walks through request, accept, start, done and confirm, with a dispute path built in. Confirmation issues a trust receipt both sides keep, chained to the previous receipt. Reviews unlock only after that receipt, so praise has to come from finished work.

## Honest status

This is a local simulator. There is no Pi account, no Pi Browser session, no Pi payment and no escrow in this build. Prices are simulated Pi amounts. Providers, areas, ratings and checks are invented sample data. A real entry needs a Pi account and Pi Browser to register in the Developer Web Console. Registration and submission have not been done.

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

16 tests cover trust scoring, filtering and sorting, price breakdown, booking validation, the happy path, invalid transitions, both dispute outcomes, receipt verification and chaining, review locking and updating, stats and the honesty label.

## How the demo flows

1. Search or filter the nine sample services by category, area and minimum trust.
2. Tap a card. The booking panel shows exactly where its trust points come from.
3. Request a booking, then step through accept, start, done and confirm.
4. Read the trust receipt and its verification checks. Save a review and watch the provider rating and job count update.
5. Run it again and open a dispute to see the refund and release paths.

## Files

- index.html, styles.css: page and design system, warm light marketplace theme, hamburger to X menu.
- core.js: pure marketplace and booking logic, no DOM.
- app.js: marketplace, booking simulator, receipt and review UI.
- sleek-3d.css, sleek-3d.js: 3D rings, pointer tilt, floating depth.
- motion.css, motion.js: scroll reveal and hero motion, reduced motion safe.
- tests/core.test.mjs: automated tests.
- screenshots: laptop and mobile captures.
- RESEARCH.md, WRITEUP.md, DEMO-SCRIPT.md, IDEAS.md, LESSONS.md, CHANGELOG.md.

## Next step to a real entry

Create the Pi account, open Pi Browser, register in the Developer Web Console under the Hackathon tab, then wire Pi authentication and the Pi payment flow in place of the simulated hold. Seed one area with real providers who agree to be listed, so early trust scores come from real jobs, and plan community launch early because engagement awards are the larger pool.

# Writeup

## PiMarket: local services with a trust receipt for every job

Finding good local help still runs on vibes, screenshots and hope. Star ratings are easy to game and impossible to audit. PiMarket scores every provider in the open: rating, completed jobs, repeat customers, response speed and checks, each with points and reasons a customer can inspect.

Booking walks through request, accept, start, done and confirm, with a dispute path for when things go wrong. Confirmation issues a trust receipt both sides keep, hashed and chained to the previous receipt. Reviews unlock only after that receipt, so praise has to come from finished work, and provider history grows from verified jobs instead of claims.

Listings are sample Lagos data with preview Pi prices. The Pi Browser release registers the app in the Developer Portal, wires authentication, payments and ads, seeds one launch area with providers who agree to be listed, and launches with Pi-Secured Reputation Receipt sharing built in for community engagement.

Demo flow: filter services by trust, open a provider breakdown, book a slot, step the job to confirmation, read the verified receipt, leave the review it unlocked.

## 26 Dec update: Pi-Secured Reputation Receipt

PiMarket now carries Pi-Secured Reputation Receipt. Confirmation issues two codes from one receipt seal: a customer half and a provider half. Either side reads their code to the other and verifies the pair on the page. A tamper test edits the price after issue and the same code fails, so quiet edits surface at once. A provider can share a confirmed half in community channels as proof of finished work, and anyone can check it against the receipt.

Build readiness for the Pi Browser release is on the Proof page, lane by lane. Authentication through Pi.authenticate with backend verification against /me. Payments through Pi.createPayment with server approval and completion, Server API Key held on the backend. Ads through Pi.Ads with server verified rewarded placements after a confirmed receipt. Team registration and Pi KYC sit with the team accounts, then the app registers in the Developer Portal under the Hackathon tab. Engine covered by 19 tests.

Live: https://cryptdon80.github.io/pi-market/
Repository: https://github.com/Cryptdon80/pi-market

Signature, exact name: Pi-Secured Reputation Receipt. One confirmed job issues two relay halves from one seal and moves provider reputation, with trust, jobs and rating movement shown on the page. A tamper test edits the price after issue and the same code fails. Scope: local hash chained seal in this release, Pi Browser authentication, payment and receipt anchoring in the release flow, after partner KYC and Developer Portal registration. Auth, Payments and Ads lanes are named with their backend duties on the Proof page.

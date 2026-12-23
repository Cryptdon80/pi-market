# Writeup draft, not submitted

## PiMarket: local services with a trust receipt for every job

Finding good local help still runs on vibes, screenshots and hope. Star ratings are easy to game and impossible to audit. PiMarket scores every provider in the open: rating, completed jobs, repeat customers, response speed and checks, each with points and reasons a customer can inspect.

Booking walks through request, accept, start, done and confirm, with a dispute path for when things go wrong. Confirmation issues a trust receipt both sides keep, hashed and chained to the previous receipt. Reviews unlock only after that receipt, so praise has to come from finished work, and provider history grows from verified jobs instead of claims.

This prototype is a local simulator with sample Lagos listings and simulated Pi prices. No Pi account, Pi Browser session, payment or escrow is wired yet. The roadmap registers in the Developer Web Console, wires Pi authentication and payments, seeds one area with real providers, and launches with receipt sharing built in for community engagement.

Demo flow: filter services by trust, open a provider breakdown, book a slot, step the job to confirmation, read the verified receipt, leave the review it unlocked.

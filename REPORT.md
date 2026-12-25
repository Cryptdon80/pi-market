# PiMarket fullscreen editorial nav, 25 Dec 2026

DoN banned the sidebar nav, then sent the fullscreen editorial reference
and said use this one for Pi. This supersedes the capsule version in
`pimarket-nav-fix-2026-12-25` and `pimarket-nav-capsule.zip`. Do not deploy
the capsule or sidebar versions after this.

## New nav, reference mechanism only
Following top bar: ( Menu ) left, centred PiMarket serif brand with pi mark,
( Browse* ) right with live arrow icon. Header follows deep scroll.
Fullscreen overlay in sage cream with PiMarket purple and gold light:
( Close ) left, brand centre, ( Browse* ) right, huge serif uppercase links
Marketplace, Booking, Trust, Proof, Roadmap with modern live icons,
active and hover word turns white heavy sans with ( You are here ) markers
on desktop, staggered rise in, small parenthetical bottom row
( Market ) ( Receipt ) ( Trust ) ( Pi ). Scroll spy updates the active word.
Escape closes, link tap closes and lands, aria-expanded and aria-hidden sync,
body scroll locks while open, reduced motion respected.
Hero, colours, fintech layout, 3D trust receipt card, rings, chips and
features preserved. Admission copy cleaned to proof and roadmap wording,
no false Pi claim, no em dash.

## Verified locally, Playwright
Mobile 390x844 and desktop 1440x950, screenshots pi-editorial-mobile.png,
pi-editorial-mobile-open.png, pi-editorial-desktop.png,
pi-editorial-desktop-open.png.
Overlay is true fullscreen, 390x844 and 1440x950. 5 links, 5 icons,
0 missing anchors, no sidebar code, no horizontal overflow, no page errors.
Header top stays 0 after scrolling 1800px on both sizes, overlay opens on
the current screen at deep scroll. Every link click closes the overlay and
lands below the header. Escape closes. npm test 16 passed.

## Deploy, parent browser action
Zip: `~/workspace/hackathon-bot/pimarket-editorial.zip` (index.html at root).
Target repo Cryptdon80/pi-market, live https://cryptdon80.github.io/pi-market/
Upload zip with the extract workflow like the nav15 batches, and delete old
nav15.css, nav15.js, pi-nav.css and pi-nav.js from the repo if present so
no sidebar or capsule code remains.
Verify live mobile: ( Menu ) top left, centred brand, ( Browse* ) right,
fullscreen editorial overlay, huge links, white active word, every link
lands and closes, header follows deep scroll, 3D receipt first screen.
Then email stillj046@gmail.com with the live link and note sidebar banned,
PiMarket now fullscreen editorial per his reference.

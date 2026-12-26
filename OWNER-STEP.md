# PiMarket owner step: partner registration and Pi KYC

This is the one step that belongs to the team accounts. Everything else in this zip is ready to deploy.

## Why it matters

Pi Next prize eligibility needs every team member registered individually. The partner account route runs through Pi KYC on the partner account, then app registration in the Developer Portal. Deadline: 5 Jan 2027, 11:59 PM PST, with a public demo video of 3 minutes or less.

## Partner steps, in order

1. Open the Pi app on the partner phone and sign in to the partner Pi account.
2. Complete Pi KYC from the profile or KYC section of the Pi app. Use the partner legal name and ID exactly as printed. Submit and wait for the KYC result inside the app.
3. Install Pi Browser and sign in with the same partner account. Tap Allow when Pi Browser asks to connect.
4. In Pi Browser, open the Developer Portal: tap Develop on the Pi Browser home screen, or go to pi://develop.pinet.com.
5. Open the Hackathon tab and register for Pi Next as a team member. Accept the event terms.
6. Register the app: New App, name PiMarket, short description of the local services marketplace with trust receipts. Choose the app network carefully. App network cannot change after registration, so register Testnet first for wiring checks and Mainnet for the release.
7. From the app dashboard, generate the Server API Key and create the app wallet. Keep both private. The Server API Key goes to the backend only, never into client code or chat. Store the wallet seed offline.
8. Send back only these confirmations: KYC approved, Hackathon tab registration done, app registered, network chosen. No keys, no seed, no password in chat.

## After the owner step

1. Wire Pi.init and Pi.authenticate with username and payments scopes. Backend verifies the token against /me.
2. Wire Pi.createPayment with the incomplete payment handler, server approval and server completion. Test on Testnet first.
3. Add Pi.Ads rewarded placement after a confirmed receipt, verified on the server.
4. Record the PC demo video from DEMO-SCRIPT.md, submit project details in the console before the deadline.

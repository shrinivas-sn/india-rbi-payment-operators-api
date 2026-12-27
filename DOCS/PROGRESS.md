# Progress

## 1. Data (27/12/2026)

Done: `ingest/build-data.mjs`, `data/*.json`, `test/data.test.js`.

- `npm run ingest`: exit 0. 224 operators (165 authorised, 6 revoked, 11 ceased, 31 surrendered, 7 cancelled, 4 in process), 154 applications (18 in-principle, 11 under process, 117 returned, 8 refused).
- `node --test test/data.test.js`: pass 5, fail 0.
- Every row compared with the saved HTML by a second parser written separately (Python `html.parser`): 224 of 224 and 154 of 154 equal, no numbered row missed. 38 numbered rows belong to sections II and III, which are not covered.
- Second sources agree with five facts: Paytm Payments Services 26/11/2025 (stock exchange filing, reported by Outlook Business), PhonePe 19/09/2025 (company press release), Razorpay Payments and Cashfree December 2023 (YourStory), Zomato Payments voluntary surrender in 2024 (Business Standard), GI Technology revoked 20/10/2022 (RBI press release).
- Found: Paytm's offline and cross-border authorisation was reported on 17/12/2025, but RBI prints one date (26.11.2025) for all three systems. Added as a caveat.

Next: step 2, `backend/src/service.js` and `app.js`.

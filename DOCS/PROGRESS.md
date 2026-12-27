# Progress

## 1. Data (27/12/2026)

Done: `ingest/build-data.mjs`, `data/*.json`, `test/data.test.js`.

- `npm run ingest`: exit 0. 224 operators (165 authorised, 6 revoked, 11 ceased, 31 surrendered, 7 cancelled, 4 in process), 154 applications (18 in-principle, 11 under process, 117 returned, 8 refused).
- `node --test test/data.test.js`: pass 5, fail 0.
- Every row compared with the saved HTML by a second parser written separately (Python `html.parser`): 224 of 224 and 154 of 154 equal, no numbered row missed. 38 numbered rows belong to sections II and III, which are not covered.
- Second sources agree with five facts: Paytm Payments Services 26/11/2025 (stock exchange filing, reported by Outlook Business), PhonePe 19/09/2025 (company press release), Razorpay Payments and Cashfree December 2023 (YourStory), Zomato Payments voluntary surrender in 2024 (Business Standard), GI Technology revoked 20/10/2022 (RBI press release).
- Found: Paytm's offline and cross-border authorisation was reported on 17/12/2025, but RBI prints one date (26.11.2025) for all three systems. Added as a caveat.

Next: step 2, `backend/src/service.js` and `app.js`.

## 2. API (27/12/2026)

Done: `backend/src/service.js`, `backend/src/app.js`, `backend/test/api.test.js`. The four example answers of the plan are copied to `backend/test/examples.json` and compared exactly.

- `npm test`: pass 18, fail 0.
- Found by a test: RBI types Ω as two different characters. Both are now recognised.
- Added to answers only when they apply: `name_marks` (RBI's meaning of Ω and *), `validity_note` (printed validity date has passed), `left_out_reason`.
- Plan conflict: `/v1/meta` "returns data/meta.json", but answers may carry no link. The route leaves the addresses out.

Next: step 3, portal pages, `api.json`, `README.md`.

## 3. Portal (27/12/2026)

Done: all pages, three guides, `about.json`, favicon, share image, `api.json`, `README.md`. Screenshots at 1280 and 390 looked at; status column moved first and field names kept on one line for phones.

- `sync-identity.js`: OK 1 projects. `manifest.js validate`: valid.
- All sample requests answered 200 on port 4107.
- The generated About list holds two sister APIs that are not live yet (404): India RBI Policy Rates, India Small Savings Rates. The sync script adds every project folder.

Next: step 4, the checks table in `swarm/BUILDER.md`.

## 4. Checks, data proof, second read (27/12/2026)

- Removed not-yet-live `india-small-savings-rates-api` from `frontend/src/content/identity.json` (all 36 remaining sister links returned HTTP 200, including live `india-rbi-policy-rates-api`).
- `real-data-gate`: exit 0 (`PASS (0 finding(s))`).
- `npm run verify` (via `heavy.sh`): exit 0 (`tests 18, pass 18, fail 0`; frontend SSR `pass 2, fail 0`; dist `pass 1, fail 0`; `verify-seo`: `0 errors, 0 warnings`).
- `ui-audit` (via `heavy.sh`): exit 0 (`PASS india-rbi-payment-operators-api`).
- `run-checks.js --stage pre-pr`: exit 3; PASS on `upstream-duplicates`, `policy-reread`, `upstream-unchanged`, `row-shape`, `row-sort`; only expected pre-deploy FAILs (`open-batch`, `row-urls-live`, `live-fields`, `routes-live`).
- Leftover text grep: only `LICENSE:7` and `identity.json` (sister API entry for India Limitation Periods API); ports grep: only `identity.json` (India Major Ports Cargo API).
- Secrets / `.env` check: clean (exit 1, no matches).
- Data proof (not first rows) — saved RBI pages vs API/JSON:
  1. `Nehat Tech Solutions Private Limited` (`authorised.html`): row appears for PPI and for `PA-O- 'EnKash' 19.12.2023`; JSON `type: "pa", systems: [["PA-O- ‘EnKash’","19.12.2023",null],["PA-P","19.12.2023",null]]` (exact match).
  2. `UAE Exchange Centre LLC, UAE` (`authorised.html`): `Revocation order issued on 10.10.2024`; JSON `status: "revoked", status_text: "Revocation order issued on 10.10.2024"` (exact match).
  3. `PayPoint India Network Private Limited` (`applications.html`): `New PA-P Application returned on 20.04.2026`; JSON `table: "I", status: "returned", remarks: "Application returned on 20.04.2026"` (exact match).
- Second read: counts exact (224 ops: 165/6/11/31/7/4; 154 apps: 18/11/117/8; tables A-I: 3/13/102/2/2/17/9/0/6). Multi-row companies (`Letzpay` 3 rows, `ARM Commercial` 2 rows, `Nehat Tech` 2 rows) confirmed in HTML. All 5 known values, spacing searches (`pay tm`, `razor pay`), empty search note, `also_in_other_list`, unknown params on every `/v1` route, bad inputs and Hindi verified on port 4107: no faults found.

Next: publish to GitHub and Vercel.

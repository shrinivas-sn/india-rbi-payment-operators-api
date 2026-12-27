# RBI authorised payment operators API - research (26/12/2026)

**Question answered:** is this payment company authorised by RBI, for which payment system, since when; or where does its aggregator application stand?

## Sources (fetched with plain curl 26/12/2026, HTTP 200, no login or CAPTCHA)
- Authorised operators: https://www.rbi.org.in/Scripts/PublicationsView.aspx?id=12043 - page dated Dec 21, 2026. 224 numbered rows including revoked/ceased/cancelled tables; about 160 current (estimate, count by section before publishing). PPI about 52, payment aggregators about 71.
- Application status: https://www.rbi.org.in/Scripts/bs_viewcontent.aspx?Id=4236 - "As on 16.12.2026". Six tables of 3, 13, 102, 2, 2 and 17 rows (first three: existing PA-O, new PA-O pending/in-principle, returned/withdrawn/refused; read the headings of the other three when parsing).

## Reuse
https://rbi.org.in/Scripts/Disclaimer.aspx: "may be reproduced accurately and without modification, subject to appropriate acknowledgement of the RBI as the source." Publish RBI's fields unchanged, with source and date (same judgement as rbi-lender-check.md).

## Rivals
- No free hosted keyless API found (one web search, `gh search repos/code`). So there was no API to call. Not an exhaustive search.
- https://github.com/Harshit-sehgal/fintech-atlas - scrapes both pages (scripts/fetch-rbi-coa.ts, fetch-rbi-pa.ts); 0 stars, pushed 25/12/2026, no homepage, no clear licence.
- projects/rbi-lender-check-api holds lenders, alerts and penalties, not this list.

## Demand (projects using the data; no public request for an API found)
- https://github.com/Harshit-sehgal/fintech-atlas (scripts and dated snapshots of the PA list)
- https://github.com/PDGamerSG/niyam (docs/MARKET.md links the RBI page; content not reviewed)

## Known values (authorised page)
| Row (section no.) | System | Date as shown |
|---|---|---|
| Clearing Corporation of India, FMI 1 | securities segment | 11.02.2009 |
| NPCI, Retail Payments Organisation 1 | UPI | 24.08.2016 |
| Razorpay Technologies, PPI 41 | prepaid instruments | 25.10.2021 |
| Razorpay Payments, PA 55 | PA-O | 19.12.2023 |
| Paytm Payments Services, PA 48 | PA-O | 26.11.2025 |

## Routes
`/operators?q=&type=&status=`, `/operators/{slug}`, `/applications?q=&status=`, `/types`, `/meta`.

## Updates
Weekly re-fetch of both pages; fail the run if headings change or row counts drop sharply.

## Scorecard
1 licence pass; 2 duplication pass; 3 cadence pass (dated 16 and 21 December); 4 scope pass (two HTML pages; multi-row entities and merged cells make parsing the work); 5 awesome-list fit unconfirmed.

## Cannot answer
Whether a company is safe or solvent; validity end dates where RBI shows none (not checked how many rows carry a bracketed validity); merchants of an aggregator; banks' UPI apps and third-party app providers (NPCI's list, not this one). Absence from the list is not proof of illegality (banks need no PA authorisation).

## Biggest risk
Messy HTML (one entity spans several rows, section headings are table rows); a wrong "not authorised" answer is harmful. Demand is weak.

READY TO BUILD: yes

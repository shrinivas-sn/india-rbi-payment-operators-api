# India RBI Payment Operators API

Free, keyless REST API for what two Reserve Bank of India lists say about a payment company: whether it is on the list of authorised payment systems, for which system and since when, and where its payment aggregator application stands. An independent project, not run by RBI.

```bash
curl "https://india-rbi-payment-operators-api.vercel.app/v1/operators?q=one97"
curl "https://india-rbi-payment-operators-api.vercel.app/v1/operators/paytm-payments-services-limited"
curl "https://india-rbi-payment-operators-api.vercel.app/v1/applications?q=mpurse"
```

| Route | Returns |
|---|---|
| `GET /v1/operators` | Companies on the authorised list, including revoked, ceased, surrendered and cancelled ones; `q`, `type`, `status`, `limit`, `offset` |
| `GET /v1/operators/{slug}` | Every row with this slug |
| `GET /v1/applications` | Payment aggregator applications; `q`, `status`, `limit`, `offset` |
| `GET /v1/types` | The 14 kinds of payment system |
| `GET /v1/meta` | Source, dates, counts, caveats |

No key. CORS `*`. 100 requests per 15 minutes per IP on each server instance.

**Not being listed does not prove a company is unauthorised, and being listed does not prove it is safe.** An application, even with in-principle approval, is not a final authorisation.

## Source and licence

Reserve Bank of India: list of authorised payment systems (dated 21/12/2026) and status of applications from payment aggregators (as on 16/12/2026), read on 26/12/2026. RBI material, reproduced accurately with acknowledgement under the RBI website disclaimer. The fields `slug`, `status` and `type` are ours. Code is under `LICENSE`.

## Not provided

Applications for prepaid instruments and "other" applications, RBI's footnotes (except the meaning of Ω and * beside names), office addresses, search by brand name, banks, UPI apps, and any view on whether a company is safe.

## Run

```bash
npm install && npm test && npm start
```

<!-- identity:start -->
## Built by

Built and maintained by [Shrinivas Nemagoudar](https://www.shrinivasn.com/) ([GitHub](https://github.com/shrinivas-sn)). Why this API exists, and how to report a bug, a data error or a feature request: [About page](https://india-rbi-payment-operators-api.vercel.app/about).
More free India data APIs by Shrinivas Nemagoudar: [37 more on the About page](https://india-rbi-payment-operators-api.vercel.app/about#more-apis).
<!-- identity:end -->

# Decisions

| Date | Decision | Reason |
|---|---|---|
| 27/12/2026 | `status` of an application comes from RBI's remark only. Names keep RBI's Ω, and answers with an Ω row explain it | The plan sets the mapping. RBI's remark says "returned" and its footnote says "withdrawn", so both are shown |
| 27/12/2026 | `/v1/meta` leaves out the source addresses kept in `data/meta.json` | RBI's disclaimer prohibits links; the plan says answers name the table and date, not a link |
| 27/12/2026 | `systems[].note` exists on one row (RXIL) | RBI prints a note there that is not a validity date |
| 27/12/2026 | Search treats "Pvt" as "Private" and "Ltd" as "Limited" | RBI writes both, sometimes for the same company (Hitachi Payment Services) |
| 27/12/2026 | A row whose printed validity date has passed gets a `validity_note` in the answer | RBI still lists Ola Financial Services as authorised with "Valid upto 31.10.2026" |
| 27/12/2026 | Saved RBI pages stay out of git | RBI's disclaimer prohibits caching the site; file hashes are in `data/meta.json` |

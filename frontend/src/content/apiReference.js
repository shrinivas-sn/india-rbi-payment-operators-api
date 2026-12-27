export const API_ENDPOINTS = [
  {
    id: 'operators',
    method: 'GET',
    path: '/v1/operators',
    summary:
      'Search the companies on RBI\'s list of authorised payment systems, including those whose authorisation was revoked, cancelled or surrendered, or whose operations ceased. The answer also counts matches in the applications list.',
    query:
      'q (2 to 100 characters of the company name, not a brand name), type (a value from /v1/types), status (authorised, revoked, ceased, surrendered, cancelled or cancellation_in_process), limit (1 to 300, default 50), offset (0 to 1000)',
    params: ['q', 'type', 'status', 'limit', 'offset'],
    example: '/v1/operators?q=one97',
  },
  {
    id: 'operator',
    method: 'GET',
    path: '/v1/operators/{slug}',
    summary: 'Every row with this slug. A company has one row for each kind of system, so this can return more than one.',
    query: 'slug in the path, as given by /v1/operators',
    params: ['slug'],
    example: '/v1/operators/paytm-payments-services-limited',
  },
  {
    id: 'applications',
    method: 'GET',
    path: '/v1/applications',
    summary:
      'Search payment aggregator applications. An application, even with in-principle approval, is not a final authorisation.',
    query:
      'q (as above), status (in_principle, under_process, returned or refused), limit (1 to 300, default 50), offset (0 to 1000)',
    params: ['q', 'status', 'limit', 'offset'],
    example: '/v1/applications?q=mpurse',
  },
  {
    id: 'types',
    method: 'GET',
    path: '/v1/types',
    summary: 'The 14 kinds of payment system, in RBI\'s words, with the number of authorised rows in each.',
    query: 'none',
    params: [],
    example: '/v1/types',
  },
  {
    id: 'meta',
    method: 'GET',
    path: '/v1/meta',
    summary: 'Source names and dates, file hashes, counts, caveats, and the heading of each application table.',
    query: 'none',
    params: [],
    example: '/v1/meta',
  },
];

export const ERROR_CODES = [
  ['400', 'INVALID_PARAM', 'Unknown, empty, repeated, too long or malformed parameter, or invalid URL encoding.'],
  ['404', 'NOT_FOUND', 'Unknown type, status, slug or endpoint. Unknown types and statuses list the valid ones.'],
  ['429', 'RATE_LIMITED', 'More than 100 requests per 15 minutes from one IP on a server instance.'],
];

// Our fields, and the RBI wording they stand for.
export const FIELD_NOTES = [
  ['status', 'Ours. For operators it follows the RBI table the row is in. For applications it follows RBI\'s remark.'],
  ['type', 'Ours, for authorised rows only. RBI does not group the other rows by system.'],
  ['systems', 'RBI\'s text and date. RBI often prints one date for several systems; it is repeated on each. A null date means RBI prints none.'],
  ['status_label', 'The heading of RBI\'s own column, such as "Cancelled on". Null for authorised rows.'],
  ['status_text', 'What RBI writes in that column, usually a date.'],
  ['also_in_other_list', 'How many rows of the other list match the same q.'],
  ['left_out', 'With type: how many matching rows have no type because they are not authorised.'],
  ['name_marks', 'RBI\'s meaning of Ω or * beside a name. Present only when a returned name has one.'],
  ['validity_note', 'Present only when a validity date printed by RBI has passed.'],
];

export const SHORT_FORMS = [
  ['PA-O', 'Payment Aggregator- Online'],
  ['PA-P', 'Payment Aggregator- Physical'],
  ['PA-CB- I', 'Payment Aggregator- Cross Border facilitating Inward transaction'],
  ['PA-CB- O', 'Payment Aggregator- Cross Border facilitating Outward transaction'],
  ['PA- CB- I & O', 'Payment Aggregator- Cross Border facilitating Inward & Outward transaction'],
];

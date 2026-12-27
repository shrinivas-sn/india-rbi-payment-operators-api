'use strict';

const fs = require('node:fs');
const path = require('node:path');

const DATA_DIR = path.resolve(__dirname, '..', '..', 'data');

const NOTE =
  'Prepaid and "other" applications are not included. Banks need no aggregator authorisation. UPI apps are on a separate NPCI list. Not being listed here does not prove a company is unauthorised, and being listed does not prove it is safe.';
const APPLICATION_NOTE =
  'An application, including one with in-principle approval, is not a final authorisation. Returned, refused or withdrawn applications are not authorisations.';

class ApiError extends Error {
  constructor(status, code, message, extra = {}) {
    super(message);
    this.status = status;
    this.code = code;
    this.extra = extra;
  }
}

const bad = (message, extra) => new ApiError(400, 'INVALID_PARAM', message, extra);

// One trimmed value or undefined. A repeated, empty or oversized parameter is refused.
function one(query, name, max = 100) {
  const value = query[name];
  if (value === undefined) return undefined;
  if (typeof value !== 'string') throw bad(`Parameter "${name}" must be given once.`);
  if (value.length > max) throw bad(`Parameter "${name}" is too long (maximum ${max} characters).`);
  if (!value.trim()) throw bad(`Parameter "${name}" is empty. Give a value or leave it out.`);
  return value.trim();
}

function integer(query, name, fallback, min, max) {
  const value = one(query, name);
  if (value === undefined) return fallback;
  if (!/^\d+$/.test(value) || Number(value) < min || Number(value) > max) {
    throw bad(`Parameter "${name}" must be a whole number from ${min} to ${max}.`);
  }
  return Number(value);
}

function choice(query, name, valid, extra) {
  const value = one(query, name)?.toLowerCase();
  if (value !== undefined && !valid.includes(value)) {
    throw new ApiError(404, 'NOT_FOUND', `Unknown ${name}. Use one of: ${valid.join(', ')}.`, { valid_values: valid, ...extra });
  }
  return value;
}

// RBI writes both "Pvt. Ltd." and "Private Limited", so both sides are written out in full.
const wordsOf = (text) =>
  text.toLowerCase().split(/[^\p{L}\p{M}\p{N}]+/u).filter(Boolean).map((w) => ({ pvt: 'private', ltd: 'limited' })[w] ?? w);

// Every word is in the name, or the whole query is once spaces are removed ("Pay tm" finds Paytm).
function matcher(q) {
  if (q === undefined) return () => true;
  const words = wordsOf(q);
  return ({ name }) => {
    const nameWords = wordsOf(name);
    const spaced = nameWords.join(' ');
    return words.length > 0 && (words.every((w) => spaced.includes(w)) || nameWords.join('').includes(words.join('')));
  };
}

function createPaymentOperatorsService(options = {}) {
  const dataDir = options.dataDir ?? DATA_DIR;
  const today = options.today ?? (() => new Date().toISOString().slice(0, 10));
  const read = (name) => JSON.parse(fs.readFileSync(path.join(dataDir, name), 'utf8'));
  const meta = read('meta.json');
  // Loaded on first use so that / and /health read only meta.json.
  const cache = {};
  const operators = () => (cache.operators ??= read('operators.json'));
  const applications = () => (cache.applications ??= read('applications.json'));

  function searchTerm(query) {
    const q = one(query, 'q');
    if (q !== undefined && q.length < 2) throw bad('Parameter "q" must have 2 to 100 characters, for example ?q=razorpay');
    return q;
  }

  // RBI's own meaning of the marks beside the names on this page of results.
  // RBI types Ω as two different characters; NFC makes them one.
  function nameMarks(rows) {
    const used = Object.entries(meta.name_marks).filter(([mark]) => rows.some((r) => r.name.normalize('NFC').includes(mark)));
    return used.length ? { name_marks: Object.fromEntries(used) } : {};
  }

  function validityNote(rows) {
    const expired = rows.filter((r) =>
      r.systems.some((s) => {
        const m = /(\d\d)\.(\d\d)\.(\d{4})$/.exec(s.validity ?? '');
        return m && `${m[3]}-${m[2]}-${m[1]}` < today();
      }),
    );
    if (!expired.length) return {};
    const names = expired.map((r) => r.name).join('; ');
    return { validity_note: `The validity date RBI printed has passed for: ${names}. This copy of the list still shows them as authorised. Check with RBI.` };
  }

  function page(query, rows) {
    const limit = integer(query, 'limit', 50, 1, 300);
    const offset = integer(query, 'offset', 0, 0, 1000);
    const data = rows.slice(offset, offset + limit);
    return { data, meta: { count: data.length, total: rows.length, limit, offset } };
  }

  function listOperators(query) {
    const q = searchTerm(query);
    const type = choice(query, 'type', [...new Set(operators().map((o) => o.type).filter(Boolean))]);
    const status = choice(query, 'status', Object.keys(meta.counts.operators_by_status));
    const matches = matcher(q);
    const found = operators().filter((o) => matches(o) && (!status || o.status === status));
    const { data, meta: paging } = page(query, type ? found.filter((o) => o.type === type) : found);
    const leftOut = type ? found.filter((o) => !o.type).length : 0;
    return {
      data,
      meta: {
        ...paging,
        ...(type && { left_out: leftOut }),
        ...(leftOut && {
          left_out_reason: 'These rows match but are not authorised, and RBI lists such rows without a system type. Leave "type" out to see them.',
        }),
        also_in_other_list: q === undefined ? 0 : applications().filter(matches).length,
        ...nameMarks(data),
        ...validityNote(data),
        note: NOTE,
      },
    };
  }

  function getOperator(raw) {
    const slug = raw.trim().toLowerCase();
    const data = operators().filter((o) => o.slug === slug);
    if (!data.length) {
      const firstWord = slug.split('-')[0];
      const near = firstWord ? operators().filter((o) => o.slug.split('-')[0] === firstWord).map((o) => o.slug) : [];
      throw new ApiError(404, 'NOT_FOUND', 'No row in the operators list has this slug. Find the slug with /v1/operators?q=, and look in /v1/applications?q= too.', {
        closest_values: [...new Set(near)].slice(0, 5),
        note: NOTE,
      });
    }
    return { data, meta: { count: data.length, ...nameMarks(data), ...validityNote(data), note: NOTE } };
  }

  function listApplications(query) {
    const q = searchTerm(query);
    const status = choice(query, 'status', Object.keys(meta.counts.applications_by_status), {
      note: 'RBI marks withdrawn applications with Ω in the name and writes "returned" in the remarks, so they have the status "returned".',
    });
    const matches = matcher(q);
    const { data, meta: paging } = page(query, applications().filter((a) => matches(a) && (!status || a.status === status)));
    return {
      data,
      meta: {
        ...paging,
        also_in_other_list: q === undefined ? 0 : operators().filter(matches).length,
        ...nameMarks(data),
        note: `${APPLICATION_NOTE} ${NOTE}`,
      },
    };
  }

  function listTypes() {
    const types = new Map();
    for (const { type, category } of operators()) {
      if (type) types.set(type, { type, category, count: (types.get(type)?.count ?? 0) + 1 });
    }
    return { data: [...types.values()], meta: { count: types.size } };
  }

  // The source addresses stay in data/meta.json: RBI's disclaimer does not allow links to its site.
  function getMeta() {
    const { source_url: _url, sources, ...rest } = meta;
    return { data: { ...rest, sources: sources.map(({ url: _link, ...s }) => s) }, meta: { count: 1 } };
  }

  return { meta, listOperators, getOperator, listApplications, listTypes, getMeta };
}

module.exports = { ApiError, bad, createPaymentOperatorsService };

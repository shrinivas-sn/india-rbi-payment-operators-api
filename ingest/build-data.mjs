// Turns the rows parsed from two saved RBI pages into data/*.json. Run: npm run ingest
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const source = (name) => path.join(root, 'ingest', 'source', name);
const rows = (name) => JSON.parse(readFileSync(source(name), 'utf8'));

const RETRIEVED = '2026-12-26';
const OPERATORS_URL = 'https://www.rbi.org.in/Scripts/PublicationsView.aspx?id=12043';
const APPLICATIONS_URL = 'https://www.rbi.org.in/Scripts/bs_viewcontent.aspx?Id=4236';

const STATUS_BY_SECTION = { B: 'revoked', C: 'ceased', D: 'surrendered', E: 'cancelled', F: 'cancellation_in_process' };
const TYPE_BY_CATEGORY = {
  'Financial Market Infrastructure': 'fmi',
  'Central Counter Parties': 'ccp',
  'Retail Payments Organisation': 'retail',
  'Interoperable Mobile and Net Banking': 'mobile-net-banking',
  'Bharat Bill Payment Central Unit (BBPCU)': 'bbpcu',
  'Bharat Bill Payment Operating Units (BBPOUs)': 'bbpou',
  'Cards Payment Networks': 'cards',
  'Cross border Money Transfer – in-bound only': 'cross-border',
  'ATM Networks': 'atm',
  'Prepaid Payment Instruments': 'ppi',
  'Payment Aggregators (PA-O, PA-P & PA-CB)': 'pa',
  'White Label ATM Operators': 'white-label-atm',
  'Instant Money Transfer': 'imt',
  'Trade Receivables Discounting System (TReDS)': 'treds',
};
const APPLICATION_STATUS = [
  ['in-principle', 'in_principle'],
  ['under process', 'under_process'],
  ['refused', 'refused'],
  ['withdrawn', 'withdrawn'],
  ['returned', 'returned'],
];

const slugOf = (name) => name.replace(/[Ω*#]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function known(map, key, what) {
  if (!map[key]) throw new Error(`No mapping for ${what} "${key}"`);
  return map[key];
}

const operators = rows('operators.json').map((r) => ({
  slug: slugOf(r.name),
  name: r.name,
  status: r.section ? known(STATUS_BY_SECTION, r.section, 'section') : 'authorised',
  type: r.section ? null : known(TYPE_BY_CATEGORY, r.category, 'category'),
  category: r.category,
  number: r.number,
  systems: r.systems,
  status_label: r.statusColumn ?? null,
  status_text: r.statusText ?? null,
  remarks: r.remarks ?? null,
}));

const tables = {};
const applications = rows('applications.json').map((r) => {
  const heading = r.list.slice(r.list.indexOf('Table '));
  const table = heading.match(/^Table ([A-I]):/)[1];
  tables[table] = heading;
  const remarks = r.remarks.toLowerCase();
  return {
    slug: slugOf(r.name),
    name: r.name,
    table,
    status: APPLICATION_STATUS.find(([words]) => remarks.includes(words))?.[1] ?? 'other',
    remarks: r.remarks,
    applicant_type: r.applicantType ?? null,
    number: r.number,
  };
});

const countBy = (list, key) => list.reduce((acc, r) => ({ ...acc, [r[key]]: (acc[r[key]] ?? 0) + 1 }), {});
const fileRecord = (file, url, asOn, note) => ({
  file, url, date: RETRIEVED, as_on: asOn, sha256: createHash('sha256').update(readFileSync(source(file))).digest('hex'), ...(note && { note }),
});

const meta = {
  attribution: 'Reserve Bank of India, list of authorised payment systems (21/12/2026) and status of aggregator applications (16/12/2026)',
  source_name: 'Reserve Bank of India: Certificates of Authorisation under the Payment and Settlement Systems Act, 2007, and Status of Applications from Payment Aggregators',
  source_url: OPERATORS_URL,
  license: 'RBI material, reproduced accurately with acknowledgement under the RBI website disclaimer',
  latest_fetched_at: RETRIEVED,
  caveats: [
    'This is a dated copy. RBI may have changed either list since then.',
    'Not being listed here does not prove a company is unauthorised, and being listed does not prove it is safe.',
    'An application, including one with in-principle approval, is not a final authorisation.',
    'Banks need no aggregator authorisation. UPI apps are on a separate NPCI list.',
    'Prepaid and "other" applications are not included.',
    'The fields slug, status and type are ours. Names, systems, dates and remarks are as RBI wrote them.',
    'An application marked Ω was withdrawn by the entity. Its status is still "returned", because that is what RBI writes in the remarks.',
    'RBI often prints one date for several systems of a company. That date is repeated on each system here, and a system added later may have been authorised after it.',
    'One operator, Ola Financial Services Pvt. Ltd., has a printed validity date (31.10.2026) earlier than the list itself. RBI still lists it as authorised.',
  ],
  counts: {
    operators: operators.length,
    applications: applications.length,
    operators_by_status: countBy(operators, 'status'),
    applications_by_status: countBy(applications, 'status'),
  },
  application_tables: tables,
  name_marks: {
    Ω: 'Application was withdrawn by this entity.',
    '*': 'All approvals related to international activities given to NPCI have been transferred to NPCI International Payments Limited (NIPL), a wholly owned subsidiary of NPCI, with effect from August 10, 2020',
  },
  sources: [
    fileRecord('authorised.html', OPERATORS_URL, '2026-12-21'),
    fileRecord('applications.html', APPLICATIONS_URL, '2026-12-16'),
    fileRecord('operators.json', OPERATORS_URL, '2026-12-21', 'rows read from authorised.html'),
    fileRecord('applications.json', APPLICATIONS_URL, '2026-12-16', 'rows read from applications.html, section I only'),
  ],
};

mkdirSync(path.join(root, 'data'), { recursive: true });
for (const [name, value] of Object.entries({ operators, applications, meta })) {
  writeFileSync(path.join(root, 'data', `${name}.json`), `${JSON.stringify(value, null, 2)}\n`);
}
console.log(JSON.stringify(meta.counts, null, 1));

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const OUT_DIR = join(ROOT, 'frontend', 'src', 'generated');

const read = (name) => JSON.parse(readFileSync(join(ROOT, 'data', name), 'utf8'));

const meta = read('meta.json');
const operators = read('operators.json');
const applications = read('applications.json');

const types = [];
for (const { type, category } of operators) {
  const known = types.find((t) => t.type === type);
  if (known) known.count += 1;
  else if (type) types.push({ type, category, count: 1 });
}
const tables = Object.entries(meta.application_tables).map(([table, heading]) => ({
  table,
  heading: heading.replace(/^Table [A-I]: /, ''),
  count: applications.filter((a) => a.table === table).length,
}));

const snapshot = {
  counts: meta.counts,
  fetched: meta.latest_fetched_at,
  caveats: meta.caveats,
  marks: meta.name_marks,
  types,
  tables,
};

mkdirSync(OUT_DIR, { recursive: true });
writeFileSync(join(OUT_DIR, 'snapshot.json'), `${JSON.stringify(snapshot, null, 2)}\n`, 'utf8');
console.log(`[snapshot] wrote ${types.length} types and ${tables.length} application tables`);

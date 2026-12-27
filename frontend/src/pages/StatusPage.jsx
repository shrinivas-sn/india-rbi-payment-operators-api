import snapshot from '../generated/snapshot.json';

const words = (status) => status.replaceAll('_', ' ');

function CountTable({ label, head, rows }) {
  return (
    <div className="table-scroll" role="region" aria-label={label} tabIndex={0}>
      <table className="data-table">
        <thead>
          <tr>
            {head.map((h, i) => <th key={h} scope="col" className={i === head.length - 1 ? 'num' : undefined}>{h}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row[0]}>
              {row.map((cell, i) => <td key={head[i]} className={i === row.length - 1 ? 'num' : undefined}>{cell}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function StatusPage() {
  const { counts, fetched, tables, marks, caveats } = snapshot;
  return (
    <div className="wrap section">
      <div>
        <h1>Status &amp; coverage</h1>
        <p>
          Both lists were read from the Reserve Bank of India website on <strong>{fetched}</strong>. The operators list is
          dated 2026-12-21 and the applications list 2026-12-16.
        </p>
      </div>
      <section>
        <h2>Operators: {counts.operators} rows</h2>
        <CountTable
          label="Operators by status"
          head={['Status', 'Rows']}
          rows={Object.entries(counts.operators_by_status).map(([s, n]) => [words(s), n])}
        />
        <h2>Aggregator applications: {counts.applications} rows</h2>
        <CountTable
          label="Applications by status"
          head={['Status', 'Rows']}
          rows={Object.entries(counts.applications_by_status).map(([s, n]) => [words(s), n])}
        />
        <h2>What each application table is</h2>
        <CountTable
          label="Application tables"
          head={['Table', "RBI's heading", 'Rows']}
          rows={tables.map((t) => [t.table, t.heading, t.count])}
        />
        <h2>Marks beside names</h2>
        <ul className="plain">
          {Object.entries(marks).map(([mark, meaning]) => <li key={mark}>{mark} {meaning}</li>)}
        </ul>
        <h2>Known gaps</h2>
        <ul className="plain">
          {caveats.map((c) => <li key={c}>{c}</li>)}
        </ul>
      </section>
    </div>
  );
}

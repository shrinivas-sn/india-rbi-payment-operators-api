import { useState } from 'react';
import { Link } from 'react-router-dom';
import CodeSnippet from '../components/CodeSnippet';
import snapshot from '../generated/snapshot.json';

const words = (status) => status.replaceAll('_', ' ');

async function fetchList(list, q) {
  const res = await fetch(`/v1/${list}?${new URLSearchParams({ q })}`, { headers: { Accept: 'application/json' } });
  const body = await res.json();
  if (!res.ok) throw new Error(body.error.message);
  return body;
}

function OperatorDetails({ row }) {
  return (
    <>
      {row.systems.map((s) => (
        <div key={s.system}>
          {s.system}
          {s.authorisationDate && ` (${s.authorisationDate})`}
          {s.validity && ` ${s.validity}`}
        </div>
      ))}
      {row.status_text && <div>{row.status_label}: {row.status_text}</div>}
      {row.remarks && row.remarks !== 'Nil' && <div>{row.remarks}</div>}
    </>
  );
}

function ResultTable({ title, body, details }) {
  const { data, meta } = body;
  return (
    <>
      <h3>{title}: {meta.total}</h3>
      {data.length > 0 && (
        <div className="table-scroll table-scroll--wide" role="region" aria-label={title} tabIndex={0}>
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Status</th>
                <th scope="col">Company</th>
                <th scope="col">What RBI lists</th>
              </tr>
            </thead>
            <tbody>
              {data.map((row) => (
                <tr key={`${row.category ?? row.table}${row.number}`}>
                  <td className="nowrap">{words(row.status)}</td>
                  <td>{row.name}</td>
                  <td>{details(row)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {meta.total > meta.count && <p>Showing the first {meta.count}. Type more of the name to narrow it.</p>}
      {Object.entries(meta.name_marks ?? {}).map(([mark, meaning]) => <p key={mark}>{mark} {meaning}</p>)}
      {meta.validity_note && <p>{meta.validity_note}</p>}
    </>
  );
}

export default function HomePage({ origin }) {
  const { types } = snapshot;
  const [q, setQ] = useState('Razorpay');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  async function search(event) {
    event.preventDefault();
    setError('');
    setResult(null);
    try {
      const [operators, applications] = await Promise.all([fetchList('operators', q), fetchList('applications', q)]);
      setResult({ operators, applications });
    } catch (err) {
      setError(err instanceof TypeError ? 'The request did not reach the server. Try again.' : err.message);
    }
  }

  return (
    <>
      <section className="section">
        <div className="wrap">
          <h1>Payment companies on RBI&apos;s lists</h1>
          <p>
            Which payment companies the Reserve Bank of India has authorised, for which systems and since when, and where
            payment aggregator applications stand. Free JSON, no key. RBI lists dated 21 and 16 December 2026.
          </p>

          <form className="block" onSubmit={search}>
            <h2>Look up a company</h2>
            <div className="form-row">
              <label className="field field--wide" htmlFor="home-q">
                <span>Legal company name, or part of it</span>
                <input id="home-q" value={q} onChange={(e) => setQ(e.target.value)} />
              </label>
              <button type="submit" className="button">Search</button>
            </div>
            <div aria-live="polite">
              {error && <p className="notice notice--error">{error}</p>}
              {result && (
                <>
                  <ResultTable title="On the operators list" body={result.operators} details={(row) => <OperatorDetails row={row} />} />
                  <ResultTable title="Aggregator applications" body={result.applications} details={(row) => row.remarks} />
                  <p className="notice">{result.applications.meta.note}</p>
                </>
              )}
            </div>
          </form>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <h2>Authorised rows by type of system</h2>
          <div className="table-scroll" role="region" aria-label="Types of payment system" tabIndex={0}>
            <table className="data-table">
              <thead>
                <tr>
                  <th scope="col">RBI&apos;s heading</th>
                  <th scope="col">type</th>
                  <th scope="col" className="num">Rows</th>
                </tr>
              </thead>
              <tbody>
                {types.map((t) => (
                  <tr key={t.type}>
                    <td>{t.category}</td>
                    <td className="nowrap"><code>{t.type}</code></td>
                    <td className="num">{t.count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <h2>Quick start</h2>
          <CodeSnippet label="Find a company" text={`curl "${origin}/v1/operators?q=razorpay"`} />
          <CodeSnippet label="Find its aggregator application" text={`curl "${origin}/v1/applications?q=mpurse"`} />
          <p>
            Every parameter is in the <Link to="/docs">API docs</Link>. Read how to check a company in the{' '}
            <Link to="/guides">Guides</Link>.
          </p>
        </div>
      </section>
    </>
  );
}

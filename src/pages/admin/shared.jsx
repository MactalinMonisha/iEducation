import { counsellors } from '../../data/content';
import { countryById } from '../../data/international';

export const counsellorName = (id) => counsellors.find((c) => c.id === id)?.name || 'Unassigned';
export const countryName = (id) => (id ? countryById[id]?.name || id : '');
export const regionLabel = (r) => ({ domestic: 'Domestic', international: 'International', undecided: 'Not sure yet' }[r] || r);
export const todayISO = () => new Date().toISOString().slice(0, 10);

export function countBy(items, keyFn) {
  const m = new Map();
  items.forEach((it) => {
    const k = keyFn(it);
    if (!k) return;
    m.set(k, (m.get(k) || 0) + 1);
  });
  return [...m.entries()].sort((a, b) => b[1] - a[1]);
}

export function BarList({ title, data, limit = 8 }) {
  const max = Math.max(1, ...data.map(([, v]) => v));
  return (
    <div className="card chart">
      <h3>{title}</h3>
      {data.length === 0 ? <p className="muted small">No data yet.</p> : (
        <ul className="bars">
          {data.slice(0, limit).map(([k, v]) => (
            <li key={k}>
              <span className="bars__label" title={k}>{k}</span>
              <span className="bars__track"><span className="bars__fill" style={{ width: `${(v / max) * 100}%` }} /></span>
              <span className="bars__value">{v}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function downloadCSV(filename, rows) {
  if (!rows.length) return;
  const cols = Object.keys(rows[0]);
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const csv = [cols.join(','), ...rows.map((r) => cols.map((c) => esc(r[c])).join(','))].join('\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
  a.download = filename;
  a.click();
  URL.revokeObjectURL(a.href);
}

export function Kpi({ label, value, hint }) {
  return <div className="kpi"><span className="kpi__label">{label}</span><b className="kpi__value">{value}</b>{hint && <span className="kpi__hint">{hint}</span>}</div>;
}

import { useState } from 'react';
import { Link } from 'react-router-dom';
import useSEO from '../hooks/useSEO';
import { PageHero, Monogram } from '../components/Common';
import useCompare from '../hooks/useCompare';
import { allUniversities, uniById, feeRange } from '../data';
import { inr } from '../utils';

const ROWS = [
  ['Location', (u) => u.location],
  ['Ranking / accreditation', (u) => u.ranking],
  ['Type', (u) => u.type],
  ['Tuition range / year', (u) => { const [a, b] = feeRange(u); return a === b ? inr(a) : `${inr(a)} – ${inr(b)}`; }],
  ['Living costs / year', (u) => (u.living ? inr(u.living) : 'Varies by city (₹1–2.5 L typical)')],
  ['Minimum academic score', (u) => `${u.minPercent}%`],
  ['Admission via', (u) => (u.entrance || []).join(', ')],
  ['Application window', (u) => u.deadline],
  ['Programmes', (u) => u.programs.map((p) => p.name).join(' · ')],
  ['Scholarships', (u) => u.scholarships.join(' · ')],
];

export default function Compare() {
  useSEO('Compare Colleges & Universities', 'Compare universities in India and abroad side by side – fees, rankings, eligibility, deadlines and scholarships.');
  const { ids, toggle, clear } = useCompare();
  const [pick, setPick] = useState('');
  const unis = ids.map((id) => uniById[id]).filter(Boolean);

  return (
    <>
      <PageHero eyebrow="Compare" title="Compare colleges side by side" intro="Select up to three universities from India or abroad to compare fees, rankings, eligibility and scholarships." />
      <section className="section">
        <div className="container">
          <div className="compare-picker card">
            <select value={pick} onChange={(e) => setPick(e.target.value)} aria-label="Choose a university">
              <option value="">Add a university…</option>
              <optgroup label="India">{allUniversities.filter((u) => u.region === 'domestic' && !ids.includes(u.id)).map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}</optgroup>
              <optgroup label="Abroad">{allUniversities.filter((u) => u.region === 'international' && !ids.includes(u.id)).map((u) => <option key={u.id} value={u.id}>{u.name} ({u.countryName})</option>)}</optgroup>
            </select>
            <button className="btn btn--navy btn--sm" disabled={!pick || ids.length >= 3} onClick={() => { toggle(pick); setPick(''); }}>Add</button>
            {ids.length > 0 && <button className="linklike" onClick={clear}>Clear all</button>}
            {ids.length >= 3 && <span className="muted small">Maximum of 3 — remove one to add another.</span>}
          </div>

          {unis.length === 0 ? (
            <p className="empty">No universities selected yet. Use “+ Compare” on any university, or add one above.</p>
          ) : (
            <div className="table-wrap">
              <table className="table compare-table">
                <thead>
                  <tr>
                    <th />
                    {unis.map((u) => (
                      <th key={u.id}>
                        <Monogram name={u.name} size={44} />
                        <Link to={u.path} className="compare-name">{u.name}</Link>
                        <button className="linklike small" onClick={() => toggle(u.id)}>Remove</button>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {ROWS.map(([label, fn]) => (
                    <tr key={label}><th scope="row">{label}</th>{unis.map((u) => <td key={u.id}>{fn(u)}</td>)}</tr>
                  ))}
                  <tr><th scope="row" />{unis.map((u) => <td key={u.id}><Link to={u.path + '#apply'} className="btn btn--gold btn--sm">Apply</Link></td>)}</tr>
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </>
  );
}

import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import useSEO from '../hooks/useSEO';
import { PageHero } from '../components/Common';
import { CompareBar } from '../components/UniCard';
import useCompare from '../hooks/useCompare';
import { allPrograms, allDisciplines } from '../data';
import { countries } from '../data/international';
import { inr } from '../utils';

const BUDGETS = [['', 'Any budget'], ['100000', 'Up to ₹1 L / yr'], ['300000', 'Up to ₹3 L / yr'], ['1000000', 'Up to ₹10 L / yr'], ['3000000', 'Up to ₹30 L / yr']];

export default function CourseFinder() {
  useSEO('Course Finder & University Search', 'Search undergraduate and postgraduate courses across universities in India and abroad by discipline, level, country and budget.');
  const [params, setParams] = useSearchParams();
  const get = (k) => params.get(k) || '';
  const set = (k, v) => { const p = new URLSearchParams(params); v ? p.set(k, v) : p.delete(k); setParams(p, { replace: true }); };
  const { has, toggle } = useCompare();

  const results = useMemo(() => {
    const q = get('q').toLowerCase();
    return allPrograms
      .filter((p) => !get('region') || p.uni.region === get('region'))
      .filter((p) => !get('level') || p.level === get('level'))
      .filter((p) => !get('discipline') || p.discipline === get('discipline'))
      .filter((p) => !get('country') || (get('country') === 'india' ? p.uni.region === 'domestic' : p.uni.country === get('country')))
      .filter((p) => !get('budget') || p.fee <= Number(get('budget')))
      .filter((p) => !q || `${p.name} ${p.uni.name} ${p.uni.location} ${(p.specialisations || []).join(' ')}`.toLowerCase().includes(q))
      .sort((a, b) => (get('sort') === 'fee' ? a.fee - b.fee : b.uni.rankScore - a.uni.rankScore));
  }, [params]); // eslint-disable-line

  return (
    <>
      <PageHero eyebrow="Course finder" title="Find the programme that fits you" intro="Search every programme in our database across India and abroad. Filter by level, discipline, destination and budget.">
        <div className="hero-search">
          <input type="search" value={get('q')} onChange={(e) => set('q', e.target.value)} placeholder="Try “Data Science”, “MBA”, “B.Tech CSE”…" aria-label="Search courses" />
        </div>
      </PageHero>

      <section className="section">
        <div className="container finder">
          <aside className="finder__filters card">
            <h3>Filters</h3>
            <label>Region<select value={get('region')} onChange={(e) => set('region', e.target.value)}><option value="">India & abroad</option><option value="domestic">India</option><option value="international">Abroad</option></select></label>
            <label>Level<select value={get('level')} onChange={(e) => set('level', e.target.value)}><option value="">All levels</option><option value="UG">Undergraduate</option><option value="PG">Postgraduate</option></select></label>
            <label>Discipline<select value={get('discipline')} onChange={(e) => set('discipline', e.target.value)}><option value="">All disciplines</option>{allDisciplines.map((d) => <option key={d}>{d}</option>)}</select></label>
            <label>Country<select value={get('country')} onChange={(e) => set('country', e.target.value)}><option value="">All countries</option><option value="india">India</option>{countries.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
            <label>Budget (tuition)<select value={get('budget')} onChange={(e) => set('budget', e.target.value)}>{BUDGETS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
            <label>Sort by<select value={get('sort')} onChange={(e) => set('sort', e.target.value)}><option value="">Reputation</option><option value="fee">Lowest fee</option></select></label>
            <button className="linklike" onClick={() => setParams({}, { replace: true })}>Reset all</button>
          </aside>

          <div>
            <p className="muted result-count">{results.length} programmes found</p>
            <div className="course-list">
              {results.map((p) => (
                <article key={p.key} className="course">
                  <div>
                    <span className={`tag tag--${p.uni.region}`}>{p.uni.region === 'domestic' ? 'India' : `${p.uni.flag} ${p.uni.countryName}`}</span>
                    <h3>{p.name}</h3>
                    <p><Link to={p.uni.path}>{p.uni.name}</Link> <span className="muted">· {p.uni.location}</span></p>
                    <div className="pill-row">
                      <span className="pill pill--ghost">{p.level === 'UG' ? 'Undergraduate' : 'Postgraduate'}</span>
                      <span className="pill pill--ghost">{p.discipline}</span>
                      <span className="pill pill--ghost">{p.duration}</span>
                    </div>
                  </div>
                  <div className="course__side">
                    <span className="course__fee">{inr(p.fee)}<small> / yr</small></span>
                    <Link to={p.uni.path} className="btn btn--navy btn--sm">Details</Link>
                    <button className="linklike small" onClick={() => toggle(p.uni.id)}>{has(p.uni.id) ? '✓ Comparing' : '+ Compare university'}</button>
                  </div>
                </article>
              ))}
              {!results.length && <p className="empty">No programmes match. Try widening your filters or <Link to="/counselling">ask a counsellor</Link>.</p>}
            </div>
          </div>
        </div>
      </section>
      <CompareBar />
    </>
  );
}

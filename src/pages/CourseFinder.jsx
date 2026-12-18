import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import useSEO from '../hooks/useSEO';
import { PageHero, Monogram } from '../components/Common';
import { CompareBar } from '../components/UniCard';
import useCompare from '../hooks/useCompare';
import { allPrograms, allUniversities, streams, feeRange } from '../data';
import { domesticStates } from '../data/domestic';
import { countries } from '../data/international';
import { inr } from '../utils';

const BUDGETS = [['', 'Any fee'], ['100000', 'Up to ₹1 lakh / yr'], ['300000', 'Up to ₹3 lakh / yr'], ['1000000', 'Up to ₹10 lakh / yr'], ['3000000', 'Up to ₹30 lakh / yr']];

export default function CourseFinder() {
  const [params, setParams] = useSearchParams();
  const get = (k) => params.get(k) || '';
  const view = get('view') === 'universities' ? 'universities' : 'courses';
  useSEO(view === 'courses' ? 'Course Finder' : 'University Finder', 'Search courses and universities in India and abroad by course, level, country or state, university, fees and eligibility.');
  const set = (k, v) => { const p = new URLSearchParams(params); v ? p.set(k, v) : p.delete(k); if (k === 'region') { p.delete('place'); } setParams(p, { replace: true }); };
  const { has, toggle } = useCompare();
  const region = get('region');
  const marks = Number(get('marks')) || 0;

  const placeOk = (u) => {
    const place = get('place');
    if (!place) return true;
    if (place.startsWith('state:')) return u.region === 'domestic' && u.state === place.slice(6);
    return u.country === place.slice(8);
  };

  const courses = useMemo(() => {
    const q = get('q').toLowerCase();
    return allPrograms
      .filter((p) => !region || p.uni.region === region)
      .filter((p) => !get('level') || p.level === get('level'))
      .filter((p) => !get('stream') || p.stream === get('stream'))
      .filter((p) => placeOk(p.uni))
      .filter((p) => !get('uni') || p.uni.id === get('uni'))
      .filter((p) => !get('budget') || p.fee <= Number(get('budget')))
      .filter((p) => !marks || p.uni.minPercent <= marks)
      .filter((p) => !q || `${p.name} ${p.discipline} ${p.uni.name} ${p.uni.location} ${(p.specialisations || []).join(' ')}`.toLowerCase().includes(q))
      .sort((a, b) => (get('sort') === 'fee' ? a.fee - b.fee : b.uni.rankScore - a.uni.rankScore));
  }, [params]); // eslint-disable-line

  const unis = useMemo(() => {
    const q = get('q').toLowerCase();
    return allUniversities
      .filter((u) => !region || u.region === region)
      .filter((u) => placeOk(u))
      .filter((u) => !get('uni') || u.id === get('uni'))
      .filter((u) => !get('level') || u.programs.some((p) => p.level === get('level')))
      .filter((u) => !get('stream') || courses.some((p) => p.uni.id === u.id))
      .filter((u) => !get('budget') || feeRange(u)[0] <= Number(get('budget')))
      .filter((u) => !marks || u.minPercent <= marks)
      .filter((u) => !q || `${u.name} ${u.short || ''} ${u.location} ${u.programs.map((p) => p.name).join(' ')}`.toLowerCase().includes(q))
      .sort((a, b) => (get('sort') === 'fee' ? feeRange(a)[0] - feeRange(b)[0] : b.rankScore - a.rankScore));
  }, [params, courses]); // eslint-disable-line

  const uniOptions = allUniversities.filter((u) => !region || u.region === region);

  return (
    <>
      <PageHero eyebrow="Course & University Finder" title="Find your course and university" intro="Search programmes and institutions in India and abroad. Every result has its own page with an enquiry option.">
        <div className="hero-search">
          <div className="seg seg--sm seg--on-dark" role="tablist">
            <button role="tab" aria-selected={view === 'courses'} className={view === 'courses' ? 'is-active' : ''} onClick={() => set('view', 'courses')}>Courses</button>
            <button role="tab" aria-selected={view === 'universities'} className={view === 'universities' ? 'is-active' : ''} onClick={() => set('view', 'universities')}>Universities</button>
          </div>
          <input type="search" value={get('q')} onChange={(e) => set('q', e.target.value)} placeholder={view === 'courses' ? 'Try “Data Science”, “MBBS”, “B.Tech CSE”…' : 'Search a university, college or city…'} aria-label="Search" />
        </div>
      </PageHero>

      <section className="section">
        <div className="container finder">
          <aside className="finder__filters card">
            <h3>Filters</h3>
            <label>India or abroad<select value={region} onChange={(e) => set('region', e.target.value)}><option value="">Both</option><option value="domestic">India</option><option value="international">Abroad</option></select></label>
            <label>Education level<select value={get('level')} onChange={(e) => set('level', e.target.value)}><option value="">All levels</option><option value="UG">Undergraduate</option><option value="PG">Postgraduate</option></select></label>
            <label>Stream<select value={get('stream')} onChange={(e) => set('stream', e.target.value)}><option value="">All streams</option>{streams.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
            <label>{region === 'domestic' ? 'State' : region === 'international' ? 'Country' : 'Country or state'}
              <select value={get('place')} onChange={(e) => set('place', e.target.value)}>
                <option value="">Anywhere</option>
                {region !== 'international' && <optgroup label="India – states">{domesticStates.map((s) => <option key={s} value={`state:${s}`}>{s}</option>)}</optgroup>}
                {region !== 'domestic' && <optgroup label="Countries">{countries.map((c) => <option key={c.id} value={`country:${c.id}`}>{c.name}</option>)}</optgroup>}
              </select>
            </label>
            <label>University<select value={get('uni')} onChange={(e) => set('uni', e.target.value)}><option value="">Any university</option>{uniOptions.map((u) => <option key={u.id} value={u.id}>{u.short || u.name}</option>)}</select></label>
            <label>Fee range (tuition)<select value={get('budget')} onChange={(e) => set('budget', e.target.value)}>{BUDGETS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
            <label>Eligibility: my marks (%)<input type="number" min="0" max="100" value={get('marks')} onChange={(e) => set('marks', e.target.value)} placeholder="e.g. 75" /></label>
            <label>Sort by<select value={get('sort')} onChange={(e) => set('sort', e.target.value)}><option value="">Reputation</option><option value="fee">Lowest fee</option></select></label>
            <button className="linklike" onClick={() => setParams(view === 'universities' ? { view } : {}, { replace: true })}>Reset all</button>
          </aside>

          <div>
            <p className="muted result-count">{view === 'courses' ? `${courses.length} courses` : `${unis.length} universities`}{marks ? ` matching ${marks}%` : ''} · fees are indicative</p>
            {view === 'courses' ? (
              <div className="course-list">
                {courses.map((p) => (
                  <article key={p.key} className="course">
                    <div>
                      <span className={`tag tag--${p.uni.region}`}>{p.uni.region === 'domestic' ? 'India' : `${p.uni.flag} ${p.uni.countryName}`}</span>
                      <h3><Link to={p.path}>{p.name}</Link></h3>
                      <p><Link to={p.uni.path}>{p.uni.name}</Link> <span className="muted">· {p.uni.location}</span></p>
                      <div className="pill-row">
                        <span className="pill pill--ghost">{p.level === 'UG' ? 'Undergraduate' : 'Postgraduate'}</span>
                        <span className="pill pill--ghost">{p.discipline}</span>
                        <span className="pill pill--ghost">{p.duration}</span>
                        <span className="pill pill--ghost">Min. {p.uni.minPercent}%</span>
                      </div>
                    </div>
                    <div className="course__side">
                      <span className="course__fee">{inr(p.fee)}<small> / yr</small></span>
                      <Link to={p.path} className="btn btn--navy btn--sm">View & enquire</Link>
                    </div>
                  </article>
                ))}
                {!courses.length && <p className="empty">No courses match. Widen your filters or <Link to="/career-guidance">ask a counsellor</Link>.</p>}
              </div>
            ) : (
              <div className="course-list">
                {unis.map((u) => {
                  const [lo, hi] = feeRange(u);
                  return (
                    <article key={u.id} className="course">
                      <div className="course__uni">
                        <Monogram name={u.name} size={52} />
                        <div>
                          <span className={`tag tag--${u.region}`}>{u.region === 'domestic' ? 'India' : `${u.flag} ${u.countryName}`}</span>
                          <h3><Link to={u.path}>{u.name}</Link></h3>
                          <p className="muted">{u.location} · {u.ranking} · {u.programs.length} programmes</p>
                        </div>
                      </div>
                      <div className="course__side">
                        <span className="course__fee">{inr(lo)}{hi !== lo && <small> – {inr(hi)}</small>}<small> / yr</small></span>
                        <Link to={u.path} className="btn btn--navy btn--sm">View & enquire</Link>
                        <button className="linklike small" onClick={() => toggle(u.id)}>{has(u.id) ? '✓ Comparing' : '+ Compare'}</button>
                      </div>
                    </article>
                  );
                })}
                {!unis.length && <p className="empty">No universities match. Widen your filters or <Link to="/career-guidance">ask a counsellor</Link>.</p>}
              </div>
            )}
          </div>
        </div>
      </section>
      <CompareBar />
    </>
  );
}

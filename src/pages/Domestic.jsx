import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import useSEO from '../hooks/useSEO';
import { PageHero, SectionHead, EnquiryForm } from '../components/Common';
import UniCard, { CompareBar } from '../components/UniCard';
import { allUniversities } from '../data';
import { domesticDisciplines, domesticStates } from '../data/domestic';
import { scholarships } from '../data/content';

const entranceExams = [
  ['JEE Main / Advanced', 'Engineering at IITs, NITs, IIITs and many private universities'],
  ['NEET-UG', 'MBBS, BDS, AYUSH and allied medical programmes'],
  ['CUET-UG / PG', 'Central universities including Delhi University'],
  ['TNEA', 'Tamil Nadu engineering admissions (merit-based)'],
  ['CAT / XAT / SNAP', 'MBA and PGDM programmes'],
  ['CLAT / SLAT', 'Integrated and LL.B law programmes'],
];

export default function Domestic() {
  useSEO('Domestic Admissions in India', 'Admission guidance for top universities and colleges in India – engineering, medicine, management, law and sciences. Courses, eligibility, fees, scholarships and deadlines.');
  const [q, setQ] = useState('');
  const [state, setState] = useState('');
  const [discipline, setDiscipline] = useState('');
  const [level, setLevel] = useState('');
  const [sort, setSort] = useState('rank');

  const list = useMemo(() => {
    const term = q.trim().toLowerCase();
    return allUniversities
      .filter((u) => u.region === 'domestic')
      .filter((u) => !state || u.state === state)
      .filter((u) => !discipline || u.programs.some((p) => p.discipline === discipline))
      .filter((u) => !level || u.programs.some((p) => p.level === level))
      .filter((u) => !term || [u.name, u.short, u.city, ...u.programs.map((p) => p.name)].join(' ').toLowerCase().includes(term))
      .sort((a, b) => (sort === 'rank' ? b.rankScore - a.rankScore : sort === 'fee' ? Math.min(...a.programs.map((p) => p.fee)) - Math.min(...b.programs.map((p) => p.fee)) : a.name.localeCompare(b.name)));
  }, [q, state, discipline, level, sort]);

  return (
    <>
      <PageHero eyebrow="Domestic admissions" title="Study at India’s leading universities" intro="Undergraduate and postgraduate admissions across engineering, medicine, management, law, liberal arts and sciences — with expert counselling for every entrance exam and state process." />

      <section className="section">
        <div className="container">
          <div className="filters card">
            <input type="search" placeholder="Search university, city or course…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search" />
            <select value={state} onChange={(e) => setState(e.target.value)} aria-label="State"><option value="">All states</option>{domesticStates.map((s) => <option key={s}>{s}</option>)}</select>
            <select value={discipline} onChange={(e) => setDiscipline(e.target.value)} aria-label="Discipline"><option value="">All disciplines</option>{domesticDisciplines.map((s) => <option key={s}>{s}</option>)}</select>
            <select value={level} onChange={(e) => setLevel(e.target.value)} aria-label="Level"><option value="">UG & PG</option><option value="UG">Undergraduate</option><option value="PG">Postgraduate</option></select>
            <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort"><option value="rank">Sort: Reputation</option><option value="fee">Sort: Lowest fee</option><option value="name">Sort: A–Z</option></select>
          </div>
          <p className="muted result-count">{list.length} universities</p>
          <div className="uni-list">
            {list.map((u) => <UniCard key={u.id} u={u} />)}
            {!list.length && <p className="empty">No universities match your filters. <button className="linklike" onClick={() => { setQ(''); setState(''); setDiscipline(''); setLevel(''); }}>Reset filters</button></p>}
          </div>
        </div>
      </section>

      <section className="section section--cream">
        <div className="container">
          <SectionHead eyebrow="Entrance exams" title="Know your admission route" intro="Most Indian programmes admit through a national or state entrance exam. We help you prepare, register and navigate counselling." />
          <div className="exam-grid">
            {entranceExams.map(([t, d]) => <div key={t} className="exam"><h3>{t}</h3><p>{d}</p></div>)}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container two-col">
          <div>
            <SectionHead eyebrow="Financial support" title="Scholarships in India" />
            <ul className="sch-list">
              {scholarships.filter((s) => s.region === 'domestic').map((s) => (
                <li key={s.name}><h3>{s.name}</h3><p className="muted">{s.provider} · <b>{s.amount}</b></p><p>{s.eligibility}</p></li>
              ))}
            </ul>
            <Link to="/scholarships?region=domestic" className="link-arrow">All scholarships →</Link>
          </div>
          <EnquiryForm title="Need help with Indian admissions?" defaults={{ region: 'domestic' }} />
        </div>
      </section>
      <CompareBar />
    </>
  );
}

import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import useSEO from '../hooks/useSEO';
import { PageHero, SectionHead } from '../components/Common';
import { EnquiryForm } from '../components/EnquiryForm';
import UniCard, { CompareBar } from '../components/UniCard';
import { allUniversities } from '../data';
import { countries, intlDisciplines, predeparture } from '../data/international';

export default function International() {
  useSEO('Study Abroad – International Admissions', 'Study abroad consultants for UK, USA, Canada, Australia, Germany, Ireland, New Zealand and Singapore. University rankings, tuition, living costs, scholarships and visa guidance.');
  const [country, setCountry] = useState('');
  const [discipline, setDiscipline] = useState('');
  const [level, setLevel] = useState('');
  const [q, setQ] = useState('');

  const list = useMemo(() => {
    const term = q.trim().toLowerCase();
    return allUniversities
      .filter((u) => u.region === 'international')
      .filter((u) => !country || u.country === country)
      .filter((u) => !discipline || u.programs.some((p) => p.discipline === discipline))
      .filter((u) => !level || u.programs.some((p) => p.level === level))
      .filter((u) => !term || [u.name, u.city, u.countryName, ...u.programs.map((p) => p.name)].join(' ').toLowerCase().includes(term))
      .sort((a, b) => b.rankScore - a.rankScore);
  }, [country, discipline, level, q]);

  return (
    <>
      <PageHero eyebrow="International admissions" title="The world is your campus" intro="Country-wise guidance on universities, programmes, costs, scholarships and visas — with a dedicated counsellor from shortlist to departure." />

      <section className="section">
        <div className="container">
          <SectionHead eyebrow="Destinations" title="Popular study destinations" intro="Select a country for detailed costs, intakes, work rights and visa steps." />
          <div className="dest-grid">
            {countries.map((c) => (
              <Link key={c.id} to={`/international/${c.id}`} className="dest">
                <span className="dest__flag" aria-hidden>{c.flag}</span>
                <h3>{c.name}</h3>
                <p>{c.tagline}</p>
                <span className="dest__meta">Tuition: {c.tuition}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--cream">
        <div className="container">
          <SectionHead eyebrow="At a glance" title="Compare destinations" />
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Country</th><th>Tuition (indicative)</th><th>Living costs</th><th>Work rights</th><th>Intakes</th></tr></thead>
              <tbody>
                {countries.map((c) => (
                  <tr key={c.id}><td><Link to={`/international/${c.id}`}><b>{c.flag} {c.name}</b></Link></td><td>{c.tuition}</td><td>{c.living}</td><td>{c.workRights}</td><td>{c.intakes.join(', ')}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="section" id="universities">
        <div className="container">
          <SectionHead eyebrow="Universities" title="University listings & rankings" />
          <div className="filters card">
            <input type="search" placeholder="Search university or course…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search" />
            <select value={country} onChange={(e) => setCountry(e.target.value)} aria-label="Country"><option value="">All countries</option>{countries.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
            <select value={discipline} onChange={(e) => setDiscipline(e.target.value)} aria-label="Discipline"><option value="">All disciplines</option>{intlDisciplines.map((d) => <option key={d}>{d}</option>)}</select>
            <select value={level} onChange={(e) => setLevel(e.target.value)} aria-label="Level"><option value="">UG & PG</option><option value="UG">Undergraduate</option><option value="PG">Postgraduate</option></select>
          </div>
          <p className="muted result-count">{list.length} universities</p>
          <div className="uni-list">{list.map((u) => <UniCard key={u.id} u={u} />)}</div>
        </div>
      </section>

      <section className="section section--navy" id="visa">
        <div className="container">
          <SectionHead eyebrow="Visa guidance" title="Visa support, end to end" intro="Documentation checklists, financial proof planning, SOP and GS statements, mock interviews and filing support for every destination." />
          <div className="visa-grid">
            {countries.slice(0, 4).map((c) => (
              <div key={c.id} className="visa-card">
                <h3>{c.flag} {c.visa.name}</h3>
                <ol>{c.visa.steps.map((s) => <li key={s}>{s}</li>)}</ol>
                <Link to={`/international/${c.id}`} className="link-arrow">{c.name} guide →</Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section" id="pre-departure">
        <div className="container two-col">
          <div>
            <SectionHead eyebrow="Pre-departure" title="Ready for take-off" intro="Every iEducation student attends a pre-departure orientation covering:" />
            <div className="pd-grid">
              {predeparture.map((p) => <div key={p.title} className="pd"><h3>{p.title}</h3><p>{p.text}</p></div>)}
            </div>
          </div>
          <EnquiryForm title="Plan your study abroad journey" defaults={{ region: 'international' }} />
        </div>
      </section>
      <CompareBar />
    </>
  );
}

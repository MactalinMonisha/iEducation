import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import useSEO from '../hooks/useSEO';
import { uniById, slugify } from '../data';
import { Monogram } from '../components/Common';
import { EnquiryForm } from '../components/EnquiryForm';
import { CompareBar } from '../components/UniCard';
import useCompare from '../hooks/useCompare';
import { useAuth } from '../context/AuthContext';
import { trackInterest } from '../services/api';
import { inr } from '../utils';
import NotFound from './NotFound';

export function ProgrammeTable({ programs, uniId, showSpecs = true, onApply }) {
  return (
    <div className="table-wrap">
      <table className="table">
        <thead><tr><th>Programme</th><th>Level</th><th>Duration</th><th>Tuition / year*</th>{showSpecs && <th>Specialisations</th>}<th /></tr></thead>
        <tbody>
          {programs.map((p) => (
            <tr key={p.name}>
              <td><Link to={`/course/${uniId}--${slugify(p.name)}`}><b>{p.name}</b></Link><span className="muted small block">{p.discipline}</span></td>
              <td>{p.level}</td>
              <td>{p.duration}</td>
              <td>{inr(p.fee)}</td>
              {showSpecs && <td>{p.specialisations?.join(', ')}</td>}
              <td><button className="btn btn--ghost btn--sm" onClick={() => onApply(p)}>Apply</button></td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="fine">*Indicative annual tuition. Hostel, exam and other fees extra. Verify with the institution.</p>
    </div>
  );
}

export default function DomesticDetail() {
  const { id } = useParams();
  const u = uniById[id];
  const { student } = useAuth();
  const { has, toggle } = useCompare();
  const [applyFor, setApplyFor] = useState(null);
  useSEO(u ? `${u.name} – Admission, Courses & Fees` : 'University', u ? `${u.name} admission ${new Date().getFullYear() + 1}: courses, eligibility, fees, scholarships and deadlines. Get free counselling from iEducation.` : '');

  useEffect(() => {
    if (u) trackInterest(student?.id, { kind: 'view', region: u.region, university: u.name, country: u.region === 'domestic' ? 'India' : u.countryName });
  }, [id]); // eslint-disable-line

  if (!u || u.region !== 'domestic') return <NotFound />;

  const apply = (p) => {
    setApplyFor(p);
    trackInterest(student?.id, { kind: 'apply-click', region: 'domestic', university: u.name, course: p.name, country: 'India' });
    setTimeout(() => document.getElementById('apply')?.scrollIntoView({ behavior: 'smooth' }), 30);
  };

  return (
    <>
      <section className="profile-hero">
        <div className="container">
          <nav className="crumbs"><Link to="/domestic">Domestic</Link> / <span>{u.short}</span></nav>
          <div className="profile-hero__row">
            <Monogram name={u.name} size={88} />
            <div>
              <h1>{u.name}</h1>
              <p>{u.city}, {u.state} · Est. {u.established} · {u.type}</p>
              <div className="pill-row"><span className="pill">{u.ranking}</span>{u.entrance.map((e) => <span key={e} className="pill pill--ghost">{e}</span>)}</div>
            </div>
            <div className="profile-hero__actions">
              <button className="btn btn--gold" onClick={() => apply(u.programs[0])}>Apply with iEducation</button>
              <button className="btn btn--outline-light" onClick={() => toggle(u.id)}>{has(u.id) ? '✓ In compare' : '+ Compare'}</button>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container profile-grid">
          <div className="profile-main">
            <h2>Overview</h2>
            <p className="lead">{u.about}</p>
            <ul className="checklist">{u.highlights.map((h) => <li key={h}>{h}</li>)}</ul>

            <h2>Programmes, duration & fees</h2>
            <ProgrammeTable programs={u.programs} uniId={u.id} onApply={apply} />

            <h2>Eligibility criteria</h2>
            <div className="grid-2 gap">
              <div className="card info"><h3>Undergraduate</h3><p>{u.eligibility.UG}</p></div>
              <div className="card info"><h3>Postgraduate</h3><p>{u.eligibility.PG}</p></div>
            </div>

            <h2>Admission procedure</h2>
            <ol className="timeline">{u.admission.map((s) => <li key={s}>{s}</li>)}</ol>

            <h2>Scholarships & financial assistance</h2>
            <ul className="checklist">{u.scholarships.map((s) => <li key={s}>{s}</li>)}</ul>
          </div>

          <aside className="profile-side">
            <div className="card key-facts">
              <h3>Key facts</h3>
              <dl>
                <div><dt>Application window</dt><dd>{u.deadline}</dd></div>
                <div><dt>Minimum marks (UG)</dt><dd>{u.minPercent}% in 10+2</dd></div>
                <div><dt>Entrance</dt><dd>{u.entrance.join(', ')}</dd></div>
                <div><dt>Official website</dt><dd><a href={u.website} target="_blank" rel="noreferrer">{u.website.replace(/^https?:\/\//, '')}</a></dd></div>
              </dl>
            </div>
            <div id="apply">
              <EnquiryForm
                key={applyFor?.name || 'enq'}
                type={applyFor ? 'application' : 'enquiry'}
                title={applyFor ? `Apply: ${applyFor.name}` : `Enquire about ${u.short}`}
                submitLabel={applyFor ? 'Start my application' : 'Request a call back'}
                defaults={{ region: 'domestic', university: u.name, course: applyFor?.name || '' }}
              />
            </div>
          </aside>
        </div>
      </section>
      <CompareBar />
    </>
  );
}

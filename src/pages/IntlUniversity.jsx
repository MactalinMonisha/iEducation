import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import useSEO from '../hooks/useSEO';
import { uniById } from '../data';
import { countryById } from '../data/international';
import { Monogram } from '../components/Common';
import { EnquiryForm } from '../components/EnquiryForm';
import { CompareBar } from '../components/UniCard';
import { ProgrammeTable } from './DomesticDetail';
import useCompare from '../hooks/useCompare';
import { useAuth } from '../context/AuthContext';
import { trackInterest } from '../services/api';
import { inr } from '../utils';
import NotFound from './NotFound';

export default function IntlUniversity() {
  const { id } = useParams();
  const u = uniById[id];
  const c = u && countryById[u.country];
  const { student } = useAuth();
  const { has, toggle } = useCompare();
  const [applyFor, setApplyFor] = useState(null);
  useSEO(u ? `${u.name} – Courses, Fees & Admission` : 'University', u ? `Study at ${u.name}, ${u.countryName}: ranking, programmes, tuition, living costs, scholarships and application deadlines.` : '');
  useEffect(() => { if (u) trackInterest(student?.id, { kind: 'view', region: 'international', university: u.name, country: u.countryName }); }, [id]); // eslint-disable-line
  if (!u || u.region !== 'international') return <NotFound />;

  const apply = (p) => {
    setApplyFor(p);
    trackInterest(student?.id, { kind: 'apply-click', region: 'international', university: u.name, course: p.name, country: u.countryName });
    setTimeout(() => document.getElementById('apply')?.scrollIntoView({ behavior: 'smooth' }), 30);
  };
  const minFee = Math.min(...u.programs.map((p) => p.fee));

  return (
    <>
      <section className="profile-hero">
        <div className="container">
          <nav className="crumbs"><Link to="/international">International</Link> / <Link to={`/international/${c.id}`}>{c.name}</Link> / <span>{u.name}</span></nav>
          <div className="profile-hero__row">
            <Monogram name={u.name} size={88} />
            <div>
              <h1>{u.name}</h1>
              <p>{u.city}, {c.flag} {c.name}</p>
              <div className="pill-row"><span className="pill">{u.ranking}</span><span className="pill pill--ghost">{u.tests}</span></div>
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
            <h2>University profile</h2>
            <p className="lead">{u.about}</p>

            <div className="fact-tiles fact-tiles--3">
              <div><span>Tuition from</span><b>{inr(minFee)} / yr</b></div>
              <div><span>Est. living expenses</span><b>{inr(u.living)} / yr</b></div>
              <div><span>Est. total first year</span><b>{inr(minFee + u.living)}</b></div>
            </div>

            <h2>Courses & programmes</h2>
            <ProgrammeTable programs={u.programs} uniId={u.id} showSpecs={false} onApply={apply} />

            <h2>Eligibility requirements</h2>
            <ul className="checklist">
              <li>Academic: typically {u.minPercent}%+ in Class 12 (UG) or bachelor’s degree (PG)</li>
              <li>English proficiency: {u.tests}</li>
              <li>Statement of purpose, letters of recommendation and CV/résumé</li>
              <li>Work experience for MBA and some professional master’s programmes</li>
            </ul>

            <h2>Application procedure & deadlines</h2>
            <ol className="timeline">
              <li>Profile evaluation and course shortlisting with iEducation</li>
              <li>Prepare SOP, LORs, CV and test scores</li>
              <li>Submit application — <b>{u.deadline}</b></li>
              <li>Receive offer, accept and pay deposit</li>
              <li>Visa filing: {c.visa.name}</li>
              <li>Pre-departure orientation and travel</li>
            </ol>

            <h2>Scholarships</h2>
            <ul className="checklist">{u.scholarships.map((s) => <li key={s}>{s}</li>)}</ul>
          </div>
          <aside className="profile-side">
            <div className="card key-facts">
              <h3>Visa & living in {c.name}</h3>
              <dl>
                <div><dt>Visa</dt><dd>{c.visa.name}</dd></div>
                <div><dt>Work rights</dt><dd>{c.workRights}</dd></div>
                <div><dt>Intakes</dt><dd>{c.intakes.join(', ')}</dd></div>
              </dl>
              <Link to={`/international/${c.id}`} className="link-arrow">Full {c.name} guide →</Link>
            </div>
            <div id="apply">
              <EnquiryForm
                key={applyFor?.name || 'enq'}
                type={applyFor ? 'application' : 'enquiry'}
                title={applyFor ? `Apply: ${applyFor.name}` : `Enquire about ${u.name}`}
                submitLabel={applyFor ? 'Start my application' : 'Request a call back'}
                defaults={{ region: 'international', country: c.id, university: u.name, course: applyFor?.name || '' }}
              />
            </div>
          </aside>
        </div>
      </section>
      <CompareBar />
    </>
  );
}

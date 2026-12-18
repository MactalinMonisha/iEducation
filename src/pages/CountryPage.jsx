import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import useSEO from '../hooks/useSEO';
import { countryById, predeparture } from '../data/international';
import { allUniversities, allPrograms } from '../data';
import { scholarships } from '../data/content';
import { SectionHead } from '../components/Common';
import { EnquiryForm } from '../components/EnquiryForm';
import { inr } from '../utils';
import UniCard, { CompareBar } from '../components/UniCard';
import { useAuth } from '../context/AuthContext';
import { trackInterest } from '../services/api';
import NotFound from './NotFound';

export default function CountryPage() {
  const { countryId } = useParams();
  const c = countryById[countryId];
  const { student } = useAuth();
  useSEO(c ? `Study in ${c.name} – Universities, Costs & Visa` : 'Destination', c ? `Study in ${c.name} from India: top universities, tuition (${c.tuition}), living costs, scholarships, ${c.visa.name} process and intakes.` : '');
  useEffect(() => { if (c) trackInterest(student?.id, { kind: 'view', region: 'international', country: c.name }); }, [countryId]); // eslint-disable-line
  if (!c) return <NotFound />;

  const unis = allUniversities.filter((u) => u.country === c.id);
  const sch = scholarships.filter((s) => s.country === c.id);
  const courses = allPrograms.filter((p) => p.uni.country === c.id);

  return (
    <>
      <section className="profile-hero">
        <div className="container">
          <nav className="crumbs"><Link to="/international">International</Link> / <span>{c.name}</span></nav>
          <div className="profile-hero__row">
            <span className="big-flag" aria-hidden>{c.flag}</span>
            <div>
              <h1>Study in {c.name}</h1>
              <p>{c.tagline}</p>
              <div className="pill-row">{c.highlights.map((h) => <span key={h} className="pill">{h}</span>)}</div>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="fact-tiles">
            <div><span>Tuition</span><b>{c.tuition}</b></div>
            <div><span>Living expenses</span><b>{c.living}</b></div>
            <div><span>Work rights</span><b>{c.workRights}</b></div>
            <div><span>Intakes</span><b>{c.intakes.join(' · ')}</b></div>
            <div><span>English / entrance tests</span><b>{c.tests.join(' · ')}</b></div>
          </div>
        </div>
      </section>

      <section className="section section--cream">
        <div className="container">
          <SectionHead eyebrow="Universities" title={`Top universities in ${c.name}`} />
          <div className="uni-list">{unis.length ? unis.map((u) => <UniCard key={u.id} u={u} />) : <p className="empty">Our counsellors work with many more institutions in {c.name}. Enquire below for a personalised shortlist.</p>}</div>
        </div>
      </section>

      <section className="section">
        <div className="container profile-grid">
          <div className="profile-main">
            <h2>Popular courses</h2>
            {courses.length ? (
              <ul className="course-mini">
                {courses.map((p) => <li key={p.key}><Link to={p.path}><b>{p.name}</b></Link><span className="muted small">{p.uni.name} · {p.level} · {inr(p.fee)}/yr*</span></li>)}
              </ul>
            ) : <p>Ask a counsellor for current programmes in {c.name}.</p>}
            <p className="fine">*Indicative tuition, converted to rupees.</p>

            <h2>Eligibility requirements</h2>
            <ul className="checklist">
              <li>Undergraduate: Class 12 with strong marks (most universities ask for 60–85%, depending on the course)</li>
              <li>Postgraduate: a relevant bachelor’s degree; some courses need work experience</li>
              <li>English: {c.tests.join(', ')}</li>
              <li>Statement of purpose, recommendation letters and a CV</li>
            </ul>

            <h2>Application procedure</h2>
            <ol className="timeline">
              <li>Free profile evaluation and course shortlist with iEducation</li>
              <li>Take English and any entrance tests (for example GRE, GMAT or SAT)</li>
              <li>Apply for the {c.intakes.join(' or ')} intake, ideally 8–12 months ahead</li>
              <li>Receive and accept your offer; pay the deposit</li>
              <li>Arrange funds, scholarships or an education loan</li>
              <li>Apply for the {c.visa.name}</li>
            </ol>

            <h2>{c.visa.name}: step by step</h2>
            <ol className="timeline">{c.visa.steps.map((s) => <li key={s}>{s}</li>)}</ol>
            <h2>Scholarships for Indian students</h2>
            {sch.length ? (
              <ul className="sch-list">{sch.map((s) => <li key={s.name}><h3>{s.name}</h3><p className="muted">{s.provider} · <b>{s.amount}</b></p><p>{s.eligibility}</p><p className="small">Apply: {s.apply}</p></li>)}</ul>
            ) : <p>Many universities offer merit-based scholarships. Your counsellor will check which current awards fit your profile.</p>}
            <h2>Pre-departure assistance</h2>
            <ul className="checklist">{predeparture.map((p) => <li key={p.title}><b>{p.title}:</b> {p.text}</li>)}</ul>
          </div>
          <aside className="profile-side">
            <EnquiryForm title={`Talk to a ${c.name} expert`} defaults={{ region: 'international', country: c.id }} />
          </aside>
        </div>
      </section>
      <CompareBar />
    </>
  );
}

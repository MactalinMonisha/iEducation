import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import useSEO from '../hooks/useSEO';
import { programByKey, allPrograms, streamById } from '../data';
import { countryById } from '../data/international';
import { EnquiryForm } from '../components/EnquiryForm';
import { useAuth } from '../context/AuthContext';
import { trackInterest } from '../services/api';
import { inr } from '../utils';
import NotFound from './NotFound';

export default function CoursePage() {
  const { key } = useParams();
  const p = programByKey[key];
  const { student } = useAuth();
  useSEO(p ? `${p.name} at ${p.uni.name}` : 'Course', p ? `${p.name} at ${p.uni.name}, ${p.uni.location}: duration ${p.duration}, indicative fees, eligibility and admission process. Free guidance from iEducation.` : '');
  useEffect(() => { if (p) trackInterest(student?.id, { kind: 'course-view', region: p.uni.region, university: p.uni.name, course: p.name, country: p.uni.countryName }); }, [key]); // eslint-disable-line
  if (!p) return <NotFound />;

  const u = p.uni;
  const intl = u.region === 'international';
  const country = intl ? countryById[u.country] : null;
  const eligibility = intl
    ? [p.level === 'UG' ? `Class 12 with typically ${u.minPercent}% or above` : `A relevant bachelor’s degree with a strong academic record (typically ${u.minPercent}%+)`, `English: ${u.tests}`, 'Statement of purpose, recommendation letters and CV']
    : [u.eligibility?.[p.level] || `Minimum ${u.minPercent}% in the qualifying exam`, `Admission through: ${(u.entrance || []).join(', ')}`];
  const steps = intl
    ? ['Profile evaluation and shortlist with iEducation', 'Prepare test scores, SOP and recommendation letters', `Apply — ${u.deadline}`, 'Accept your offer and pay the deposit', `Visa: ${country.visa.name}`, 'Pre-departure briefing and travel']
    : u.admission;
  const related = allPrograms.filter((x) => x.key !== p.key && x.discipline === p.discipline && x.level === p.level).slice(0, 4);
  const stream = streamById[p.stream];
  const total = p.fee * (parseFloat(p.duration) || 1);

  return (
    <>
      <section className="profile-hero">
        <div className="container">
          <nav className="crumbs">
            {intl ? <><Link to="/international">International</Link> / <Link to={`/international/${country.id}`}>{country.name}</Link></> : <><Link to="/domestic">Domestic</Link> / <Link to={`/domestic?stream=${stream.id}`}>{stream.name}</Link></>}
            {' / '}<Link to={u.path}>{u.short || u.name}</Link>
          </nav>
          <h1>{p.name}</h1>
          <p>{u.name} · {u.location}</p>
          <div className="pill-row">
            <span className="pill">{p.level === 'UG' ? 'Undergraduate' : 'Postgraduate'}</span>
            <span className="pill pill--ghost">{p.discipline}</span>
            <span className="pill pill--ghost">{p.duration}</span>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container profile-grid">
          <div className="profile-main">
            <div className="fact-tiles fact-tiles--3">
              <div><span>Tuition per year*</span><b>{inr(p.fee)}</b></div>
              <div><span>Duration</span><b>{p.duration}</b></div>
              <div><span>{intl ? 'Est. living per year*' : 'Est. tuition, full course*'}</span><b>{intl ? inr(u.living) : inr(total)}</b></div>
            </div>
            <p className="fine">*Indicative figures, being verified. Confirm current fees with the institution or your counsellor. Use the <Link to="/scholarships#cost-calculator">cost calculator</Link> to plan your budget.</p>

            {p.specialisations?.length > 0 && (<><h2>Specialisations</h2><div className="pill-row pill-row--light">{p.specialisations.map((s) => <span key={s} className="pill pill--ghost">{s}</span>)}</div></>)}

            <h2>Eligibility</h2>
            <ul className="checklist">{eligibility.map((e) => <li key={e}>{e}</li>)}</ul>
            <p><Link to="/eligibility">Check your eligibility for similar courses →</Link></p>

            <h2>Admission procedure</h2>
            <ol className="timeline">{steps.map((s) => <li key={s}>{s}</li>)}</ol>

            <h2>Scholarships</h2>
            <ul className="checklist">{u.scholarships.map((s) => <li key={s}>{s}</li>)}</ul>

            <h2>About {u.name}</h2>
            <p>{u.about}</p>
            <Link to={u.path} className="link-arrow">Full university profile →</Link>

            {related.length > 0 && (
              <>
                <h2>Similar courses</h2>
                <ul className="course-mini">
                  {related.map((r) => <li key={r.key}><Link to={r.path}><b>{r.name}</b></Link><span className="muted small">{r.uni.name} · {r.uni.countryName} · {inr(r.fee)}/yr*</span></li>)}
                </ul>
              </>
            )}
          </div>
          <aside className="profile-side">
            <EnquiryForm
              title="Enquire about this course"
              type="course-enquiry"
              defaults={{ region: u.region, country: u.country || '', university: u.name, course: p.name }}
            />
          </aside>
        </div>
      </section>
    </>
  );
}

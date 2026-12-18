import { useState } from 'react';
import { Link } from 'react-router-dom';
import useSEO from '../hooks/useSEO';
import { PageHero } from '../components/Common';
import { Consent, Honeypot, PREFERENCES, validateBasics, EnquirySuccess } from '../components/EnquiryForm';
import { useAuth } from '../context/AuthContext';
import { createLead, sendToIEducation } from '../services/api';
import { trackLead } from '../services/analytics';
import { EDUCATION_LEVELS, streams } from '../data';
import { countries } from '../data/international';
import { CONTACT } from '../data/content';

const CALL_TIMES = ['Morning (9:30 – 12:00)', 'Afternoon (12:00 – 4:00)', 'Evening (4:00 – 7:00)', 'Any time'];

const whatYouGet = [
  ['Understand your options', 'We look at your interests, strengths, marks and budget, and explain the courses and careers that fit.'],
  ['India or abroad', 'Honest comparison of studying in India and abroad: costs, entrance exams, timelines and outcomes.'],
  ['A clear next step', 'You leave with a shortlist of courses and the exams or applications to prepare for next.'],
];

export default function CareerGuidance() {
  useSEO('Free Career Guidance', 'Request free career guidance from iEducation. Share your academic details and course interests and a counsellor will call you back.');
  const { student } = useAuth();
  const [f, setF] = useState({
    name: student?.name || '', phone: student?.phone || '', email: student?.email || '',
    educationLevel: student?.educationLevel || '', board: '', marks: '', subjects: '',
    interests: [], course: student?.course || '', region: student?.region || 'undecided', countries: [],
    callTime: CALL_TIMES[3], mode: 'Phone call', message: '',
  });
  const [consent, setConsent] = useState({ contact: false, whatsapp: true, email: true });
  const [hp, setHp] = useState('');
  const [err, setErr] = useState('');
  const [done, setDone] = useState(null);
  const set = (k) => (e) => setF({ ...f, [k]: k === 'phone' ? e.target.value.replace(/\D/g, '').slice(0, 10) : e.target.value });
  const toggleIn = (k, v) => setF({ ...f, [k]: f[k].includes(v) ? f[k].filter((x) => x !== v) : [...f[k], v] });

  const submit = (e) => {
    e.preventDefault();
    if (hp) return;
    const v = validateBasics(f, consent) || (!f.educationLevel && 'Please select your current education level.');
    if (v) return setErr(v);
    setErr('');
    const details = {
      'School board / university': f.board,
      'Marks (%)': f.marks,
      'Subjects / stream': f.subjects,
      'Streams of interest': f.interests.map((id) => streams.find((s) => s.id === id)?.name).join(', '),
      'Countries of interest': f.countries.map((id) => countries.find((c) => c.id === id)?.name).join(', '),
      'Callback time': f.callTime,
      'Session mode': f.mode,
    };
    const lead = createLead({
      name: f.name, phone: f.phone, email: f.email, educationLevel: f.educationLevel, course: f.course,
      region: f.region, country: f.countries[0] || '', message: f.message, details, consent,
      type: 'career-guidance', studentId: student?.id,
    });
    trackLead({ region: f.region, form: 'career-guidance' });
    sendToIEducation(lead);
    setDone(lead);
  };

  return (
    <>
      <PageHero eyebrow="Free career guidance" title="Find the course and career that fit you" intro="Talk to an iEducation counsellor at no cost. Share your academic details and interests, and we will call you back with clear options in India and abroad." />

      <section className="section">
        <div className="container profile-grid">
          <div className="profile-main">
            <h2>What you get</h2>
            <div className="why-grid why-grid--1">
              {whatYouGet.map(([t, d]) => <div key={t} className="why"><h3>{t}</h3><p>{d}</p></div>)}
            </div>
            <h2>How it works</h2>
            <ol className="timeline">
              <li>Fill in the form with your academic details and interests</li>
              <li>A counsellor calls you back at your preferred time</li>
              <li>A one-on-one session by phone, video or at our office</li>
              <li>You get a shortlist of courses and the next steps — free, with no obligation</li>
            </ol>
            <p>Prefer to pick an exact time? <Link to="/counselling">Book a counselling slot</Link>. Or call us on <a href={`tel:${CONTACT.phone.replace(/\s/g, '')}`}>{CONTACT.phone}</a>.</p>
            <p className="fine">Guidance is advisory. Admission, scholarship and visa decisions are made by institutions and authorities; we never promise guaranteed outcomes.</p>
          </div>

          <aside className="profile-side" id="request">
            {done ? <EnquirySuccess lead={done} /> : (
              <form className="card form-card" onSubmit={submit} noValidate>
                <h3>Request free guidance</h3>
                <label>Student name<input value={f.name} onChange={set('name')} autoComplete="name" /></label>
                <div className="grid-2">
                  <label>Mobile<input value={f.phone} onChange={set('phone')} inputMode="numeric" autoComplete="tel-national" placeholder="10 digits" /></label>
                  <label>Email<input type="email" value={f.email} onChange={set('email')} autoComplete="email" /></label>
                </div>

                <fieldset className="fieldset">
                  <legend>Academic details</legend>
                  <label>Current education level
                    <select value={f.educationLevel} onChange={set('educationLevel')}><option value="">Select</option>{EDUCATION_LEVELS.map((l) => <option key={l}>{l}</option>)}</select>
                  </label>
                  <div className="grid-2">
                    <label>Board / university<input value={f.board} onChange={set('board')} placeholder="e.g. CBSE, State Board" /></label>
                    <label>Latest marks (%)<input type="number" min="0" max="100" value={f.marks} onChange={set('marks')} /></label>
                  </div>
                  <label>Subjects or stream<input value={f.subjects} onChange={set('subjects')} placeholder="e.g. PCM, Commerce, B.Sc Physics" /></label>
                </fieldset>

                <fieldset className="fieldset">
                  <legend>Interests</legend>
                  <div className="chips chips--pick">
                    {streams.map((s) => <button type="button" key={s.id} className={`chip ${f.interests.includes(s.id) ? 'is-active' : ''}`} aria-pressed={f.interests.includes(s.id)} onClick={() => toggleIn('interests', s.id)}>{s.name}</button>)}
                  </div>
                  <label>Course in mind (optional)<input value={f.course} onChange={set('course')} placeholder="e.g. B.Tech AI, MBBS, MS in Canada" /></label>
                  <label>Admission guidance for
                    <select value={f.region} onChange={set('region')}>{PREFERENCES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
                  </label>
                  {f.region === 'international' && (
                    <div className="chips chips--pick">
                      {countries.map((c) => <button type="button" key={c.id} className={`chip ${f.countries.includes(c.id) ? 'is-active' : ''}`} aria-pressed={f.countries.includes(c.id)} onClick={() => toggleIn('countries', c.id)}>{c.flag} {c.name}</button>)}
                    </div>
                  )}
                </fieldset>

                <fieldset className="fieldset">
                  <legend>Callback</legend>
                  <div className="grid-2">
                    <label>Best time to call<select value={f.callTime} onChange={set('callTime')}>{CALL_TIMES.map((t) => <option key={t}>{t}</option>)}</select></label>
                    <label>Session by<select value={f.mode} onChange={set('mode')}>{['Phone call', 'Video call', 'In person'].map((m) => <option key={m}>{m}</option>)}</select></label>
                  </div>
                  <label>Questions (optional)<textarea rows={2} value={f.message} onChange={set('message')} /></label>
                </fieldset>

                <Honeypot value={hp} onChange={setHp} />
                <Consent value={consent} onChange={setConsent} />
                {err && <p className="form-error" role="alert">{err}</p>}
                <button className="btn btn--gold btn--block">Request my free callback</button>
              </form>
            )}
          </aside>
        </div>
      </section>
    </>
  );
}

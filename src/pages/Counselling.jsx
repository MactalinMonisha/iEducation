import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import useSEO from '../hooks/useSEO';
import useDB from '../hooks/useDB';
import { PageHero } from '../components/Common';
import { useAuth } from '../context/AuthContext';
import { bookAppointment, sendToIEducation } from '../services/api';
import { Consent, Honeypot, validateBasics } from '../components/EnquiryForm';
import { trackSchedule } from '../services/analytics';
import { countries } from '../data/international';
import { CONTACT } from '../data/content';

const SLOTS = ['10:00 AM', '11:00 AM', '12:00 PM', '2:00 PM', '3:00 PM', '4:00 PM', '5:00 PM', '6:00 PM'];

function nextDays(n) {
  const out = [];
  const d = new Date();
  while (out.length < n) {
    d.setDate(d.getDate() + 1);
    if (d.getDay() !== 0) out.push(new Date(d)); // closed on Sundays
  }
  return out;
}
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export default function Counselling() {
  useSEO('Book a Free Counselling Slot', 'Book a free one-on-one counselling session with iEducation – video, phone or in person.');
  const { student } = useAuth();
  const db = useDB();
  const days = useMemo(() => nextDays(10), []);
  const [date, setDate] = useState(iso(days[0]));
  const [slot, setSlot] = useState('');
  const [mode, setMode] = useState('Video call');
  const [region, setRegion] = useState('international');
  const [country, setCountry] = useState('');
  const [topic, setTopic] = useState('');
  const [done, setDone] = useState(null);
  const [c, setC] = useState({ name: student?.name || '', phone: student?.phone || '', email: student?.email || '' });
  const [consent, setConsent] = useState({ contact: false, whatsapp: true, email: true });
  const [hp, setHp] = useState('');
  const [err, setErr] = useState('');
  const taken = db.appointments.filter((a) => a.date === date && a.status !== 'Cancelled').map((a) => a.slot);

  const book = (e) => {
    e.preventDefault();
    if (!slot || hp) return;
    const v = validateBasics(c, consent);
    if (v) return setErr(v);
    setErr('');
    const a = bookAppointment({
      studentId: student?.id, name: c.name, email: c.email, phone: c.phone, date, slot, mode, topic,
      lead: { studentId: student?.id, name: c.name, email: c.email, phone: c.phone, region, country, consent },
    });
    trackSchedule({ mode, region });
    sendToIEducation({ ...a, type: 'counselling booking', region, country, consent, message: `Requested slot: ${date} ${slot} (${mode}). ${topic}` });
    setDone(a);
  };

  if (done) {
    return (
      <>
        <PageHero eyebrow="Counselling" title="Your session is booked" />
        <section className="section"><div className="container narrow">
          <div className="card success">
            <span className="success__icon">✓</span>
            <h3>{new Date(done.date).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })} at {done.slot}</h3>
            <p>{done.mode} · Your counsellor will confirm by phone or WhatsApp. {done.mode === 'In-person' ? `Venue: ${CONTACT.address}.` : 'Your counsellor will share the joining details before the session.'}</p>
            <div className="btn-row"><Link to="/" className="btn btn--navy btn--sm">Back to home</Link><button className="btn btn--ghost btn--sm" onClick={() => { setDone(null); setSlot(''); }}>Book another</button></div>
          </div>
        </div></section>
      </>
    );
  }

  return (
    <>
      <PageHero eyebrow="Free counselling" title="Book a one-on-one session" intro="45 minutes with an experienced admission counsellor — profile evaluation, course & university shortlist, scholarship options and a personalised timeline." />
      <section className="section">
        <form className="container booking" onSubmit={book}>
          <div className="card">
            <h3>1. Choose a date</h3>
            <div className="date-row">
              {days.map((d) => (
                <button type="button" key={iso(d)} className={`date-chip ${date === iso(d) ? 'is-active' : ''}`} onClick={() => { setDate(iso(d)); setSlot(''); }}>
                  <span>{d.toLocaleDateString('en-IN', { weekday: 'short' })}</span><b>{d.getDate()}</b><span>{d.toLocaleDateString('en-IN', { month: 'short' })}</span>
                </button>
              ))}
            </div>
            <h3>2. Pick a time</h3>
            <div className="slot-grid">
              {SLOTS.map((s) => (
                <button type="button" key={s} disabled={taken.includes(s)} className={`slot ${slot === s ? 'is-active' : ''}`} onClick={() => setSlot(s)}>{taken.includes(s) ? `${s} · booked` : s}</button>
              ))}
            </div>
          </div>
          <div className="card">
            <h3>3. Session details</h3>
            <label>Mode<div className="seg seg--sm">{['Video call', 'Phone call', 'In-person'].map((m) => <button type="button" key={m} className={mode === m ? 'is-active' : ''} onClick={() => setMode(m)}>{m}</button>)}</div></label>
            <label>I’m interested in<select value={region} onChange={(e) => setRegion(e.target.value)}><option value="domestic">Admissions in India</option><option value="international">Study abroad</option></select></label>
            {region === 'international' && <label>Preferred country<select value={country} onChange={(e) => setCountry(e.target.value)}><option value="">Not decided</option>{countries.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>}
            <label>What would you like to discuss?<textarea rows={3} value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="e.g. MS in Data Science in Canada with 7.8 CGPA" /></label>
            <label>Student name<input value={c.name} onChange={(e) => setC({ ...c, name: e.target.value })} autoComplete="name" /></label>
            <div className="grid-2">
              <label>Mobile<input value={c.phone} onChange={(e) => setC({ ...c, phone: e.target.value.replace(/\D/g, '').slice(0, 10) })} inputMode="numeric" autoComplete="tel-national" /></label>
              <label>Email<input type="email" value={c.email} onChange={(e) => setC({ ...c, email: e.target.value })} autoComplete="email" /></label>
            </div>
            <Honeypot value={hp} onChange={setHp} />
            <Consent value={consent} onChange={setConsent} />
            {err && <p className="form-error" role="alert">{err}</p>}
            <button className="btn btn--gold btn--block" disabled={!slot}>{slot ? `Confirm ${slot}` : 'Select a time slot'}</button>
          </div>
        </form>
      </section>
    </>
  );
}

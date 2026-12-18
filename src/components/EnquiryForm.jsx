import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { createLead, sendToIEducation, enquiryWhatsAppLink } from '../services/api';
import { trackLead } from '../services/analytics';
import { countries } from '../data/international';
import { EDUCATION_LEVELS } from '../data';
import { CONTACT } from '../data/content';
import { isMobile } from '../utils';

export const PREFERENCES = [
  ['domestic', 'Admission in India'],
  ['international', 'Study abroad'],
  ['undecided', 'Not sure yet – guide me'],
];

// Consent tick-boxes (DPDP Act 2023): contact consent is required; updates are optional.
export function Consent({ value, onChange }) {
  return (
    <fieldset className="consent">
      <label className="check"><input type="checkbox" checked={value.contact} onChange={(e) => onChange({ ...value, contact: e.target.checked })} /> I agree that iEducation may contact me about this enquiry by phone, WhatsApp or email.*</label>
      <label className="check"><input type="checkbox" checked={value.whatsapp} onChange={(e) => onChange({ ...value, whatsapp: e.target.checked })} /> Send me a confirmation and admission updates on WhatsApp.</label>
      <label className="check"><input type="checkbox" checked={value.email} onChange={(e) => onChange({ ...value, email: e.target.checked })} /> Send me a confirmation and admission updates by email.</label>
    </fieldset>
  );
}

// Hidden field that people never see; bots that fill every input are rejected.
export function Honeypot({ value, onChange }) {
  return (
    <label className="hp" aria-hidden="true">Website<input tabIndex={-1} autoComplete="off" value={value} onChange={(e) => onChange(e.target.value)} /></label>
  );
}

// Validates the shared fields; returns an error message or ''.
export function validateBasics(f, consent) {
  if (f.name.trim().length < 2) return 'Please enter the student’s full name.';
  if (!isMobile(f.phone)) return 'Please enter a valid 10-digit Indian mobile number.';
  if (!/^\S+@\S+\.\S+$/.test(f.email.trim())) return 'Please enter a valid email address.';
  if (!consent.contact) return 'Please tick the box to let us contact you about your enquiry.';
  return '';
}

export function EnquirySuccess({ lead, compact }) {
  const { student } = useAuth();
  return (
    <div className={`card form-card ${compact ? 'form-card--compact' : ''}`}>
      <div className="success">
        <span className="success__icon">✓</span>
        <h3>Thank you, {lead.name.split(' ')[0]}!</h3>
        <p>Your reference is <b>{lead.id.toUpperCase()}</b>. WhatsApp has opened with your details — please press <b>Send</b> so a counsellor receives them. We usually reply within one working day.</p>
        <div className="btn-row center">
          <a className="btn btn--wa btn--sm" href={enquiryWhatsAppLink(lead)} target="_blank" rel="noreferrer">Open WhatsApp again</a>
          <a className="btn btn--ghost btn--sm" href={`tel:${CONTACT.phone.replace(/\s/g, '')}`}>Call {CONTACT.phone}</a>
        </div>
        {student && <p className="small"><Link to="/my-applications">View my enquiries</Link></p>}
      </div>
    </div>
  );
}

// Enquiry form used across the site: the six registration fields + consent.
export function EnquiryForm({ title = 'Get free admission guidance', defaults = {}, type = 'enquiry', submitLabel = 'Request a free callback', compact = false, onDone }) {
  const { student } = useAuth();
  const [f, setF] = useState({
    name: student?.name || '',
    phone: student?.phone || '',
    email: student?.email || '',
    educationLevel: student?.educationLevel || '',
    course: defaults.course || student?.course || '',
    region: defaults.region || student?.region || 'undecided',
    country: defaults.country || '',
    university: defaults.university || '',
    message: '',
  });
  const [consent, setConsent] = useState({ contact: false, whatsapp: true, email: true });
  const [hp, setHp] = useState('');
  const [err, setErr] = useState('');
  const [done, setDone] = useState(null);
  const set = (k) => (e) => setF({ ...f, [k]: k === 'phone' ? e.target.value.replace(/\D/g, '').slice(0, 10) : e.target.value });

  const submit = (e) => {
    e.preventDefault();
    if (hp) return; // spam bot
    const v = validateBasics(f, consent);
    if (v) return setErr(v);
    setErr('');
    const lead = createLead({ ...f, type, consent, studentId: student?.id });
    trackLead({ region: f.region, country: f.country, form: type });
    sendToIEducation(lead);
    setDone(lead);
    onDone?.(lead);
  };

  if (done) return <EnquirySuccess lead={done} compact={compact} />;

  return (
    <form className={`card form-card ${compact ? 'form-card--compact' : ''}`} onSubmit={submit} noValidate>
      {title && <h3>{title}</h3>}
      <div className="grid-2">
        <label>Student name<input value={f.name} onChange={set('name')} autoComplete="name" placeholder="Full name" /></label>
        <label>Mobile number<input value={f.phone} onChange={set('phone')} inputMode="numeric" autoComplete="tel-national" placeholder="10-digit mobile" /></label>
      </div>
      <label>Email address<input type="email" value={f.email} onChange={set('email')} autoComplete="email" placeholder="name@gmail.com" /></label>
      <div className="grid-2">
        <label>Current education level
          <select value={f.educationLevel} onChange={set('educationLevel')}>
            <option value="">Select</option>
            {EDUCATION_LEVELS.map((l) => <option key={l}>{l}</option>)}
          </select>
        </label>
        <label>Interested course<input value={f.course} onChange={set('course')} placeholder="e.g. B.Tech CSE, MBBS, MS in Data Science" /></label>
      </div>
      <div className="grid-2">
        <label>Admission preference
          <select value={f.region} onChange={set('region')}>
            {PREFERENCES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </label>
        {f.region === 'international' && (
          <label>Preferred country
            <select value={f.country} onChange={set('country')}>
              <option value="">Not decided</option>
              {countries.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              <option value="other">Other</option>
            </select>
          </label>
        )}
      </div>
      {!compact && <label>Anything else? (optional)<textarea rows={2} value={f.message} onChange={set('message')} placeholder="Marks, entrance scores, budget or questions" /></label>}
      <Honeypot value={hp} onChange={setHp} />
      <Consent value={consent} onChange={setConsent} />
      {err && <p className="form-error" role="alert">{err}</p>}
      <button className="btn btn--gold btn--block">{submitLabel}</button>
      <p className="fine">Free, with no obligation. We never sell your details.</p>
    </form>
  );
}

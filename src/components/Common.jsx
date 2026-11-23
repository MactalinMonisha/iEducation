import { useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { createLead } from '../services/api';
import { trackLead } from '../services/analytics';
import { countries } from '../data/international';
import { allUniversities } from '../data';
import { isMobile } from '../utils';

export function RequireStudent({ children }) {
  const { student } = useAuth();
  const loc = useLocation();
  if (!student) return <Navigate to="/login" replace state={{ from: loc.pathname + loc.search + loc.hash }} />;
  return children;
}

export function RequireAdmin({ children }) {
  const { admin } = useAuth();
  if (!admin) return <Navigate to="/admin/login" replace />;
  return children;
}

export function PageHero({ eyebrow, title, intro, children, tone = 'navy' }) {
  return (
    <section className={`page-hero page-hero--${tone}`}>
      <div className="container">
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h1>{title}</h1>
        {intro && <p className="page-hero__intro">{intro}</p>}
        {children}
      </div>
    </section>
  );
}

export function Monogram({ name, size = 56 }) {
  // Prefer a known acronym (IIT, VIT, BITS, NUS…), otherwise initials of significant words.
  const short = allUniversities.find((u) => u.name === name)?.short || '';
  const acronym = short.split(/\s+/).find((w) => /^[A-Z]{2,5}$/.test(w));
  const letters = acronym || name.replace(/^(The\s+)?(University of\s+)?/i, '').replace(/\b(of|and|the|for)\b/gi, '').split(/\s+/).filter((w) => /^[A-Z]/.test(w)).slice(0, 2).map((w) => w[0]).join('');
  return <span className="monogram" style={{ width: size, height: size, fontSize: size * (letters.length > 3 ? 0.28 : 0.38) }}>{letters}</span>;
}

export function Accordion({ items }) {
  const [open, setOpen] = useState(0);
  return (
    <div className="accordion">
      {items.map((it, i) => (
        <div key={it.q} className={`acc-item ${open === i ? 'is-open' : ''}`}>
          <button className="acc-q" aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}>
            <span>{it.q}</span><span className="acc-icon" aria-hidden>{open === i ? '−' : '+'}</span>
          </button>
          {open === i && <div className="acc-a">{it.a}</div>}
        </div>
      ))}
    </div>
  );
}

// Lead capture / enquiry form used across the site and landing pages.
export function EnquiryForm({ title = 'Get expert admission guidance', defaults = {}, type = 'enquiry', submitLabel = 'Request a call back', compact = false, onDone }) {
  const { student } = useAuth();
  const [f, setF] = useState({
    name: student?.name || '',
    email: student?.email || '',
    phone: student?.phone || '',
    region: defaults.region || 'international',
    country: defaults.country || '',
    university: defaults.university || '',
    course: defaults.course || '',
    message: '',
  });
  const [err, setErr] = useState('');
  const [done, setDone] = useState(null);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = (e) => {
    e.preventDefault();
    if (!f.name.trim()) return setErr('Please enter your name.');
    if (!/\S+@\S+\.\S+/.test(f.email)) return setErr('Please enter a valid email.');
    if (!isMobile(f.phone)) return setErr('Please enter a valid 10-digit Indian mobile number.');
    setErr('');
    const lead = createLead({ ...f, type, studentId: student?.id });
    trackLead({ region: f.region, country: f.country, form: type });
    setDone(lead);
    onDone?.(lead);
  };

  if (done) {
    return (
      <div className={`card form-card ${compact ? 'form-card--compact' : ''}`}>
        <div className="success">
          <span className="success__icon">✓</span>
          <h3>Thank you, {done.name.split(' ')[0]}!</h3>
          <p>Your {type === 'application' ? 'application' : 'enquiry'} reference is <b>{done.id.toUpperCase()}</b>. An iEducation counsellor will contact you within one working day.</p>
          {student && <Link to="/my-applications" className="btn btn--navy btn--sm">Track status</Link>}
        </div>
      </div>
    );
  }

  return (
    <form className={`card form-card ${compact ? 'form-card--compact' : ''}`} onSubmit={submit} noValidate>
      {title && <h3>{title}</h3>}
      <div className="grid-2">
        <label>Full name<input value={f.name} onChange={set('name')} placeholder="Student’s full name" /></label>
        <label>Mobile number<input value={f.phone} onChange={set('phone')} inputMode="numeric" maxLength={10} placeholder="10-digit mobile" /></label>
      </div>
      <label>Email<input type="email" value={f.email} onChange={set('email')} placeholder="you@gmail.com" /></label>
      <div className="grid-2">
        <label>Interested in
          <select value={f.region} onChange={set('region')}>
            <option value="domestic">Study in India</option>
            <option value="international">Study abroad</option>
          </select>
        </label>
        {f.region === 'international' ? (
          <label>Preferred country
            <select value={f.country} onChange={set('country')}>
              <option value="">Not decided</option>
              {countries.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </label>
        ) : (
          <label>Preferred course<input value={f.course} onChange={set('course')} placeholder="e.g. B.Tech CSE, MBA" /></label>
        )}
      </div>
      {!compact && <label>Message (optional)<textarea rows={3} value={f.message} onChange={set('message')} placeholder="Tell us about your goals, scores or questions" /></label>}
      {err && <p className="form-error" role="alert">{err}</p>}
      <button className="btn btn--gold btn--block">{submitLabel}</button>
      <p className="fine">By submitting, you agree to be contacted by iEducation via call, email or WhatsApp.</p>
    </form>
  );
}

export function SectionHead({ eyebrow, title, intro, align = 'left', action }) {
  return (
    <div className={`section-head section-head--${align}`}>
      <div>
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h2>{title}</h2>
        {intro && <p>{intro}</p>}
      </div>
      {action}
    </div>
  );
}

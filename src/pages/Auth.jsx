import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { sendOtp, verifyOtp, findStudent, createLead, sendToIEducation } from '../services/api';
import { trackLead } from '../services/analytics';
import { isMobile } from '../utils';
import { EDUCATION_LEVELS } from '../data';
import useSEO from '../hooks/useSEO';
import { FullLogo } from '../components/Brand';
import { Consent, Honeypot, PREFERENCES, validateBasics, EnquirySuccess } from '../components/EnquiryForm';

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;

function decodeJwt(token) {
  const part = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
  return JSON.parse(decodeURIComponent(escape(atob(part))));
}

export default function Auth({ initialMode = 'register' }) {
  const [mode, setMode] = useState(initialMode);
  useEffect(() => { setMode(initialMode); }, [initialMode]);
  useSEO(mode === 'register' ? 'Register for Free Guidance' : 'Student Login', 'Register with iEducation in under a minute to get free career guidance and admission support in India and abroad.');
  const loc = useLocation();

  return (
    <section className="auth">
      <div className="auth__panel">
        <div className="auth__panel-inner">
          <img src={`${import.meta.env.BASE_URL}images/kamaraj-poster.jpg`} alt="" className="auth__poster" />
          <div className="auth__panel-copy">
            <h2>Your Future. Our Guidance.</h2>
            <ul className="checklist checklist--light">
              <li>Free career guidance from a counsellor</li>
              <li>Admission support in India and abroad</li>
              <li>Scholarship and education-loan guidance</li>
            </ul>
          </div>
        </div>
      </div>

      <div className="auth__form-wrap">
        <div className="auth__card">
          <FullLogo className="auth__logo" />
          <div className="tabs" role="tablist">
            <button role="tab" aria-selected={mode === 'register'} className={mode === 'register' ? 'is-active' : ''} onClick={() => setMode('register')}>Register</button>
            <button role="tab" aria-selected={mode === 'login'} className={mode === 'login' ? 'is-active' : ''} onClick={() => setMode('login')}>Student login</button>
          </div>
          {loc.state?.from && <p className="notice">Please log in to view your enquiries.</p>}
          {mode === 'register' ? <RegisterForm /> : <LoginForm dest={loc.state?.from || '/my-applications'} />}
        </div>
      </div>
    </section>
  );
}

function RegisterForm() {
  const { loginStudent } = useAuth();
  const [f, setF] = useState({ name: '', phone: '', email: '', educationLevel: '', course: '', region: 'undecided' });
  const [consent, setConsent] = useState({ contact: false, whatsapp: true, email: true });
  const [hp, setHp] = useState('');
  const [err, setErr] = useState('');
  const [done, setDone] = useState(null);
  const googleBtn = useRef(null);
  const set = (k) => (e) => setF({ ...f, [k]: k === 'phone' ? e.target.value.replace(/\D/g, '').slice(0, 10) : e.target.value });

  // Optional: "Continue with Google" fills name and email when a Google client ID is configured.
  useEffect(() => {
    if (!GOOGLE_CLIENT_ID) return;
    const render = () => {
      window.google?.accounts.id.initialize({ client_id: GOOGLE_CLIENT_ID, callback: (res) => { const p = decodeJwt(res.credential); setF((x) => ({ ...x, name: x.name || p.name || '', email: p.email })); } });
      if (googleBtn.current) window.google?.accounts.id.renderButton(googleBtn.current, { theme: 'outline', size: 'large', width: 340, text: 'continue_with' });
    };
    if (window.google?.accounts) return render();
    const s = document.createElement('script');
    s.src = 'https://accounts.google.com/gsi/client';
    s.async = true;
    s.onload = render;
    document.head.appendChild(s);
  }, []);

  const submit = (e) => {
    e.preventDefault();
    if (hp) return;
    const v = validateBasics(f, consent) || (!f.educationLevel && 'Please select your current education level.') || (!f.course.trim() && 'Please tell us which course interests you.');
    if (v) return setErr(v);
    setErr('');
    const isNew = !findStudent({ email: f.email, phone: f.phone });
    const s = loginStudent({ ...f, email: f.email.trim().toLowerCase(), consent }, { isNew, method: 'form' });
    const lead = createLead({ ...f, type: 'registration', consent, studentId: s.id });
    trackLead({ region: f.region, form: 'registration' });
    sendToIEducation(lead);
    setDone(lead);
  };

  if (done) {
    return (
      <>
        <EnquirySuccess lead={done} />
        <div className="btn-row center mt-sm">
          <Link to="/course-finder" className="btn btn--navy btn--sm">Explore courses</Link>
          <Link to="/my-applications" className="btn btn--ghost btn--sm">Add academic details</Link>
        </div>
      </>
    );
  }

  return (
    <form onSubmit={submit} noValidate>
      <p className="muted small">Takes under a minute. No password needed.</p>
      <label>Student name<input value={f.name} onChange={set('name')} autoComplete="name" /></label>
      <div className="grid-2">
        <label>Mobile number<input value={f.phone} onChange={set('phone')} inputMode="numeric" autoComplete="tel-national" placeholder="10 digits" /></label>
        <label>Email address<input type="email" value={f.email} onChange={set('email')} autoComplete="email" /></label>
      </div>
      <label>Current education level
        <select value={f.educationLevel} onChange={set('educationLevel')}>
          <option value="">Select</option>
          {EDUCATION_LEVELS.map((l) => <option key={l}>{l}</option>)}
        </select>
      </label>
      <label>Interested course<input value={f.course} onChange={set('course')} placeholder="e.g. B.Tech, MBBS, MBA, MS abroad" /></label>
      <label>Admission preference
        <select value={f.region} onChange={set('region')}>{PREFERENCES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
      </label>
      <Honeypot value={hp} onChange={setHp} />
      <Consent value={consent} onChange={setConsent} />
      {err && <p className="form-error" role="alert">{err}</p>}
      <button className="btn btn--navy btn--block">Register for free</button>
      {GOOGLE_CLIENT_ID && <><div className="divider"><span>or fill name and email with</span></div><div ref={googleBtn} className="google-slot" /></>}
    </form>
  );
}

function LoginForm({ dest }) {
  const { loginStudent } = useAuth();
  const nav = useNavigate();
  const [phone, setPhone] = useState('');
  const [step, setStep] = useState('phone');
  const [otp, setOtp] = useState('');
  const [demoCode, setDemoCode] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const request = async (e) => {
    e?.preventDefault();
    setError('');
    if (!isMobile(phone)) return setError('Please enter your registered 10-digit mobile number.');
    if (!findStudent({ phone })) return setError('No registration found for this number. Please register first.');
    setBusy(true);
    try { const r = await sendOtp(phone); setDemoCode(r.demoCode); setStep('otp'); } catch (er) { setError(er.message); } finally { setBusy(false); }
  };
  const confirm = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await verifyOtp(phone, otp);
      loginStudent({ ...findStudent({ phone }), phoneVerified: true }, { isNew: false, method: 'otp' });
      nav(dest, { replace: true });
    } catch (er) { setError(er.message); } finally { setBusy(false); }
  };

  return step === 'phone' ? (
    <form onSubmit={request} noValidate>
      <p className="muted small">Log in to see your enquiries and add academic details.</p>
      <label>Registered mobile number
        <div className="input-prefix"><span>+91</span><input value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))} inputMode="numeric" autoComplete="tel-national" /></div>
      </label>
      {error && <p className="form-error" role="alert">{error}</p>}
      <button className="btn btn--navy btn--block" disabled={busy}>{busy ? 'Sending…' : 'Send OTP'}</button>
    </form>
  ) : (
    <form onSubmit={confirm} noValidate>
      <p className="muted">Enter the 6-digit code sent to <b>+91 {phone}</b>. <button type="button" className="linklike" onClick={() => setStep('phone')}>Change</button></p>
      {demoCode && <p className="notice">Preview mode – SMS is not connected yet. Your code is <b>{demoCode}</b></p>}
      <input className="otp-input" value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))} inputMode="numeric" autoComplete="one-time-code" aria-label="One-time password" autoFocus />
      {error && <p className="form-error" role="alert">{error}</p>}
      <button className="btn btn--navy btn--block" disabled={busy}>Verify & log in</button>
    </form>
  );
}

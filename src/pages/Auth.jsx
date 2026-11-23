import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { sendOtp, verifyOtp, findStudent } from '../services/api';
import { isGmail, isMobile } from '../utils';
import useSEO from '../hooks/useSEO';
import { FullLogo } from '../components/Brand';

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;

function decodeJwt(token) {
  const part = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
  return JSON.parse(decodeURIComponent(escape(atob(part))));
}

export default function Auth({ initialMode = 'login' }) {
  const [mode, setMode] = useState(initialMode);
  useSEO(mode === 'register' ? 'Register' : 'Student Login', 'Register or log in to iEducation to explore universities, courses, fees and scholarships in India and abroad.');
  const { loginStudent, student } = useAuth();
  const nav = useNavigate();
  const loc = useLocation();
  const dest = loc.state?.from || '/';

  const [form, setForm] = useState({ name: '', email: '', phone: '' });
  const [step, setStep] = useState('form'); // form | otp | google
  const [otp, setOtp] = useState('');
  const [demoCode, setDemoCode] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [googleProfile, setGoogleProfile] = useState(null);
  const googleBtn = useRef(null);

  useEffect(() => { setMode(initialMode); }, [initialMode]);
  useEffect(() => { if (student) nav(dest, { replace: true }); }, [student]); // eslint-disable-line
  useEffect(() => {
    if (!cooldown) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  // Real Google Identity Services button when a client ID is configured
  useEffect(() => {
    if (!GOOGLE_CLIENT_ID || step !== 'form') return;
    const render = () => {
      window.google?.accounts.id.initialize({ client_id: GOOGLE_CLIENT_ID, callback: (res) => onGoogle(decodeJwt(res.credential)) });
      if (googleBtn.current) window.google?.accounts.id.renderButton(googleBtn.current, { theme: 'outline', size: 'large', width: 340, text: 'continue_with' });
    };
    if (window.google?.accounts) return render();
    const s = document.createElement('script');
    s.src = 'https://accounts.google.com/gsi/client';
    s.async = true;
    s.onload = render;
    document.head.appendChild(s);
  }, [step, mode]); // eslint-disable-line

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  function onGoogle(profile) {
    const existing = findStudent({ email: profile.email });
    if (existing) {
      loginStudent({ ...existing, provider: 'google' }, { isNew: false, method: 'google' });
      return;
    }
    // New Google user: collect & verify mobile number to complete registration
    setGoogleProfile(profile);
    setForm({ name: profile.name || '', email: profile.email, phone: '' });
    setMode('register');
    setStep('form');
    setError('');
  }

  async function requestOtp(e) {
    e?.preventDefault();
    setError('');
    if (mode === 'register') {
      if (form.name.trim().length < 3) return setError('Please enter the student’s full name.');
      if (!isGmail(form.email)) return setError('Please enter a valid Gmail address (e.g. name@gmail.com).');
      if (!isMobile(form.phone)) return setError('Please enter a valid 10-digit Indian mobile number.');
      if (findStudent({ phone: form.phone }) && !googleProfile) return setError('This mobile number is already registered. Please log in instead.');
    } else {
      if (!isMobile(form.phone)) return setError('Please enter your registered 10-digit mobile number.');
      if (!findStudent({ phone: form.phone })) return setError('No account found with this number. Please register first.');
    }
    setBusy(true);
    try {
      const r = await sendOtp(form.phone);
      setDemoCode(r.demoCode);
      setStep('otp');
      setOtp('');
      setCooldown(30);
    } catch (err) { setError(err.message); } finally { setBusy(false); }
  }

  async function confirmOtp(e) {
    e.preventDefault();
    setError('');
    if (!/^\d{6}$/.test(otp)) return setError('Enter the 6-digit OTP.');
    setBusy(true);
    try {
      await verifyOtp(form.phone, otp);
      if (mode === 'register') {
        loginStudent({ name: form.name.trim(), email: form.email.trim().toLowerCase(), phone: form.phone, provider: googleProfile ? 'google' : 'otp', phoneVerified: true, picture: googleProfile?.picture }, { isNew: true, method: googleProfile ? 'google' : 'otp' });
      } else {
        loginStudent({ ...findStudent({ phone: form.phone }) }, { isNew: false, method: 'otp' });
      }
    } catch (err) { setError(err.message); } finally { setBusy(false); }
  }

  const switchMode = (m) => { setMode(m); setStep('form'); setError(''); setGoogleProfile(null); };

  return (
    <section className="auth">
      <div className="auth__panel">
        <div className="auth__panel-inner">
          <img src={`${import.meta.env.BASE_URL}images/kamaraj-poster.jpg`} alt="" className="auth__poster" />
          <div className="auth__panel-copy">
            <h2>Begin your journey to the right university.</h2>
            <ul className="checklist checklist--light">
              <li>Full university profiles, fees & deadlines</li>
              <li>Course finder, comparison & eligibility tools</li>
              <li>Track applications with your counsellor</li>
            </ul>
          </div>
        </div>
      </div>

      <div className="auth__form-wrap">
        <div className="auth__card">
          <FullLogo className="auth__logo" />
          <div className="tabs" role="tablist">
            <button role="tab" aria-selected={mode === 'register'} className={mode === 'register' ? 'is-active' : ''} onClick={() => switchMode('register')}>Register</button>
            <button role="tab" aria-selected={mode === 'login'} className={mode === 'login' ? 'is-active' : ''} onClick={() => switchMode('login')}>Log in</button>
          </div>

          {loc.state?.from && step === 'form' && <p className="notice">Please register or log in to continue exploring.</p>}

          {step === 'form' && (
            <form onSubmit={requestOtp} noValidate>
              {googleProfile && <p className="notice notice--ok">Signed in with Google as <b>{googleProfile.email}</b>. Verify your mobile number to finish registration.</p>}
              {mode === 'register' && (
                <>
                  <label>Student’s full name<input value={form.name} onChange={set('name')} autoComplete="name" placeholder="As per school records" /></label>
                  <label>Email address (Gmail)<input type="email" value={form.email} onChange={set('email')} autoComplete="email" placeholder="name@gmail.com" disabled={!!googleProfile} /></label>
                </>
              )}
              <label>Mobile number
                <div className="input-prefix"><span>+91</span><input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value.replace(/\D/g, '').slice(0, 10) })} inputMode="numeric" autoComplete="tel-national" placeholder="10-digit mobile number" /></div>
              </label>
              {error && <p className="form-error" role="alert">{error}</p>}
              <button className="btn btn--navy btn--block" disabled={busy}>{busy ? 'Sending…' : 'Send OTP'}</button>
            </form>
          )}

          {step === 'otp' && (
            <form onSubmit={confirmOtp} noValidate>
              <p className="muted">Enter the 6-digit code sent to <b>+91 {form.phone}</b>. <button type="button" className="linklike" onClick={() => setStep('form')}>Change</button></p>
              {demoCode && <p className="notice">Demo mode (no SMS gateway configured): your OTP is <b>{demoCode}</b></p>}
              <input className="otp-input" value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))} inputMode="numeric" autoComplete="one-time-code" placeholder="••••••" aria-label="One-time password" autoFocus />
              {error && <p className="form-error" role="alert">{error}</p>}
              <button className="btn btn--navy btn--block" disabled={busy}>{busy ? 'Verifying…' : mode === 'register' ? 'Verify & create account' : 'Verify & log in'}</button>
              <button type="button" className="linklike center" disabled={cooldown > 0} onClick={requestOtp}>{cooldown ? `Resend OTP in ${cooldown}s` : 'Resend OTP'}</button>
            </form>
          )}

          {step === 'google' && <DemoGoogle onDone={onGoogle} onCancel={() => setStep('form')} />}

          {step === 'form' && !googleProfile && (
            <>
              <div className="divider"><span>or</span></div>
              {GOOGLE_CLIENT_ID ? <div ref={googleBtn} className="google-slot" /> : (
                <button className="btn btn--google btn--block" onClick={() => setStep('google')}>
                  <GoogleIcon /> Continue with Google
                </button>
              )}
            </>
          )}

          <p className="fine center">By continuing you agree to our terms and to be contacted about admissions. <Link to="/faq">Why register?</Link></p>
        </div>
      </div>
    </section>
  );
}

function DemoGoogle({ onDone, onCancel }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [err, setErr] = useState('');
  return (
    <form onSubmit={(e) => { e.preventDefault(); if (!isGmail(email)) return setErr('Enter a valid Gmail address.'); onDone({ name: name || email.split('@')[0], email: email.toLowerCase() }); }}>
      <p className="notice">Demo Google Sign-In. Set <code>VITE_GOOGLE_CLIENT_ID</code> in <code>.env</code> to enable the real Google account chooser.</p>
      <label>Google account name<input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" /></label>
      <label>Gmail address<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@gmail.com" /></label>
      {err && <p className="form-error">{err}</p>}
      <button className="btn btn--google btn--block"><GoogleIcon /> Continue</button>
      <button type="button" className="linklike center" onClick={onCancel}>Back</button>
    </form>
  );
}

const GoogleIcon = () => (
  <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2A12 12 0 0 1 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3a12 12 0 0 1-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>
);

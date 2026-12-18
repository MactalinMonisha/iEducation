import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth, DEMO_ADMIN } from '../../context/AuthContext';
import { FullLogo } from '../../components/Brand';
import useSEO from '../../hooks/useSEO';

export default function AdminLogin() {
  useSEO('Staff Login');
  const { admin, loginAdmin } = useAuth();
  const nav = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');
  if (admin) return <Navigate to="/admin" replace />;

  const submit = (e) => {
    e.preventDefault();
    if (loginAdmin(email, password)) nav('/admin');
    else setErr('Invalid credentials.');
  };

  return (
    <div className="admin-login">
      <form className="auth__card" onSubmit={submit}>
        <FullLogo className="auth__logo" />
        <h1 className="h3 center">Staff & counsellor login</h1>
        <label>Email<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" /></label>
        <label>Password<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" /></label>
        {err && <p className="form-error">{err}</p>}
        <button className="btn btn--navy btn--block">Log in</button>
        {DEMO_ADMIN && <p className="notice small">Local demo only: <b>{DEMO_ADMIN.email}</b> / <b>{DEMO_ADMIN.password}</b>. Not available on the public site.</p>}
        <p className="center small"><Link to="/">← Back to website</Link></p>
      </form>
    </div>
  );
}

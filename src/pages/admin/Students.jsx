import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import useDB from '../../hooks/useDB';
import { countryName, downloadCSV, countBy } from './shared';
import { fmtDate, waLink } from '../../utils';

export default function Students() {
  const db = useDB();
  const [q, setQ] = useState('');
  const [interest, setInterest] = useState('');

  const rows = useMemo(() => db.students.map((s) => {
    const leads = db.leads.filter((l) => l.studentId === s.id || l.email?.toLowerCase() === s.email.toLowerCase());
    const views = db.interests.filter((i) => i.studentId === s.id);
    const regions = new Set(leads.map((l) => l.region).concat(views.map((v) => v.region)));
    const topCountry = countBy([...leads.map((l) => (l.region === 'domestic' ? 'India' : countryName(l.country))), ...views.map((v) => v.country)], (x) => x)[0]?.[0];
    const topUni = countBy([...leads.map((l) => l.university), ...views.map((v) => v.university)], (x) => x)[0]?.[0];
    const topCourse = countBy([...leads.map((l) => l.course), ...views.map((v) => v.course)], (x) => x)[0]?.[0];
    return { s, leads, regions: [...regions], topCountry, topUni, topCourse, views: views.length };
  }), [db]);

  const list = rows
    .filter((r) => !interest || r.regions.includes(interest))
    .filter((r) => !q || `${r.s.name} ${r.s.email} ${r.s.phone}`.toLowerCase().includes(q.toLowerCase()));

  const exportCsv = () => downloadCSV('ieducation-students.csv', list.map((r) => ({
    Name: r.s.name, Email: r.s.email, Mobile: r.s.phone, SignUp: r.s.provider, Source: r.s.source, Registered: r.s.createdAt, LastLogin: r.s.lastLogin,
    Interests: r.regions.join('/'), TopCountry: r.topCountry || '', TopUniversity: r.topUni || '', TopCourse: r.topCourse || '', Enquiries: r.leads.length, PageViews: r.views,
  })));

  return (
    <>
      <div className="admin__title-row">
        <h1 className="admin__title">Registered students <span className="muted">({db.students.length})</span></h1>
        <button className="btn btn--ghost btn--sm" onClick={exportCsv}>Export CSV</button>
      </div>
      <div className="filters card">
        <input type="search" placeholder="Search name, email or mobile…" value={q} onChange={(e) => setQ(e.target.value)} />
        <select value={interest} onChange={(e) => setInterest(e.target.value)}><option value="">All interests</option><option value="domestic">Domestic</option><option value="international">International</option></select>
      </div>
      <div className="card table-wrap">
        <table className="table table--compact">
          <thead><tr><th>Student</th><th>Mobile</th><th>Sign-up</th><th>Interest</th><th>Top country</th><th>Top university / course</th><th>Enquiries</th><th>Registered</th><th /></tr></thead>
          <tbody>
            {list.map(({ s, leads, regions, topCountry, topUni, topCourse }) => (
              <tr key={s.id}>
                <td><b>{s.name}</b><span className="block muted small">{s.email}</span></td>
                <td>+91 {s.phone} {s.phoneVerified && <span title="OTP verified">✓</span>}</td>
                <td>{s.provider === 'google' ? 'Google' : 'OTP'}<span className="block muted small">{s.source}</span></td>
                <td>{regions.map((r) => <span key={r} className={`tag tag--${r}`}>{r === 'domestic' ? 'Domestic' : 'Intl'}</span>)}</td>
                <td>{topCountry || '—'}</td>
                <td>{topUni || '—'}<span className="block muted small">{topCourse}</span></td>
                <td>{leads.length ? <Link to={`/admin/leads?open=${leads[0].id}`}>{leads.length}</Link> : 0}</td>
                <td>{fmtDate(s.createdAt)}</td>
                <td><a className="small" href={waLink(s.phone, `Hi ${s.name.split(' ')[0]}, this is iEducation.`)} target="_blank" rel="noreferrer">WhatsApp</a></td>
              </tr>
            ))}
            {!list.length && <tr><td colSpan={9} className="empty">No students found.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}

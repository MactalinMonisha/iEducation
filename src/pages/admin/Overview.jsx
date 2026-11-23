import { Link } from 'react-router-dom';
import useDB from '../../hooks/useDB';
import { Kpi, counsellorName, countryName, todayISO, BarList, countBy } from './shared';
import { fmtDate } from '../../utils';
import { toggleFollowUp } from '../../services/api';

export default function Overview() {
  const db = useDB();
  const leads = db.leads.filter((l) => l.type !== 'newsletter');
  const today = todayISO();
  const weekAgo = Date.now() - 7 * 86400000;
  const due = leads.flatMap((l) => l.followUps.filter((f) => !f.done && f.date <= today).map((f) => ({ ...f, lead: l }))).sort((a, b) => a.date.localeCompare(b.date));
  const upcoming = db.appointments.filter((a) => a.date >= today && a.status === 'Scheduled').sort((a, b) => (a.date + a.slot).localeCompare(b.date + b.slot));
  const enrolled = leads.filter((l) => l.status === 'Enrolled').length;

  return (
    <>
      <h1 className="admin__title">Overview</h1>
      <div className="kpis">
        <Kpi label="Registered students" value={db.students.length} hint={`${db.students.filter((s) => new Date(s.createdAt) > weekAgo).length} this week`} />
        <Kpi label="Total leads" value={leads.length} hint={`${leads.filter((l) => new Date(l.createdAt) > weekAgo).length} this week`} />
        <Kpi label="Domestic / International" value={`${leads.filter((l) => l.region === 'domestic').length} / ${leads.filter((l) => l.region === 'international').length}`} />
        <Kpi label="New (uncontacted)" value={leads.filter((l) => l.status === 'New').length} />
        <Kpi label="Follow-ups due" value={due.length} />
        <Kpi label="Conversion to enrolment" value={leads.length ? `${Math.round((enrolled / leads.length) * 100)}%` : '—'} />
      </div>

      <div className="admin-grid">
        <div className="card">
          <div className="card-head"><h3>Follow-ups due today / overdue</h3><Link to="/admin/leads?view=due" className="small">View all</Link></div>
          {due.length === 0 ? <p className="muted small">You’re all caught up.</p> : (
            <ul className="mini-list">
              {due.slice(0, 8).map((f) => (
                <li key={f.id}>
                  <input type="checkbox" onChange={() => toggleFollowUp(f.lead.id, f.id)} aria-label="Mark done" />
                  <div><Link to={`/admin/leads?open=${f.lead.id}`}><b>{f.lead.name}</b></Link><span className="muted small">{f.note}</span></div>
                  <span className={`small ${f.date < today ? 'text-danger' : ''}`}>{fmtDate(f.date)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="card">
          <div className="card-head"><h3>Upcoming counselling</h3><Link to="/admin/appointments" className="small">View all</Link></div>
          {upcoming.length === 0 ? <p className="muted small">No upcoming sessions.</p> : (
            <ul className="mini-list">
              {upcoming.slice(0, 6).map((a) => <li key={a.id}><div><b>{a.name}</b><span className="muted small">{a.topic || 'General'}</span></div><span className="small">{fmtDate(a.date)} · {a.slot}<br />{a.mode}</span></li>)}
            </ul>
          )}
        </div>
        <div className="card span-2">
          <div className="card-head"><h3>Latest leads</h3><Link to="/admin/leads" className="small">Manage leads</Link></div>
          <div className="table-wrap">
            <table className="table table--compact">
              <thead><tr><th>Name</th><th>Type</th><th>Interest</th><th>Source</th><th>Counsellor</th><th>Status</th><th>Date</th></tr></thead>
              <tbody>
                {leads.slice(0, 8).map((l) => (
                  <tr key={l.id}>
                    <td><Link to={`/admin/leads?open=${l.id}`}><b>{l.name}</b></Link></td>
                    <td><span className={`tag tag--${l.region}`}>{l.region === 'domestic' ? 'Domestic' : 'Intl'}</span> {l.type}</td>
                    <td>{l.course || l.university || countryName(l.country) || '—'}</td>
                    <td>{l.source}</td>
                    <td>{counsellorName(l.counsellorId)}</td>
                    <td><span className="badge badge--status">{l.status}</span></td>
                    <td>{fmtDate(l.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <BarList title="Leads by status" data={countBy(leads, (l) => l.status)} />
        <BarList title="Top destinations" data={countBy(leads, (l) => (l.region === 'domestic' ? 'India' : countryName(l.country) || 'Undecided'))} />
      </div>
    </>
  );
}

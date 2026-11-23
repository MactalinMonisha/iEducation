import useDB from '../../hooks/useDB';
import { updateAppointment } from '../../services/api';
import { fmtDate, waLink } from '../../utils';
import { todayISO } from './shared';

export default function Appointments() {
  const db = useDB();
  const today = todayISO();
  const list = [...db.appointments].sort((a, b) => (a.date + a.slot).localeCompare(b.date + b.slot));
  const upcoming = list.filter((a) => a.date >= today);
  const past = list.filter((a) => a.date < today).reverse();

  const Table = ({ rows }) => (
    <div className="card table-wrap">
      <table className="table table--compact">
        <thead><tr><th>Date & time</th><th>Student</th><th>Mode</th><th>Topic</th><th>Status</th><th /></tr></thead>
        <tbody>
          {rows.map((a) => (
            <tr key={a.id}>
              <td><b>{fmtDate(a.date)}</b><span className="block muted small">{a.slot}</span></td>
              <td>{a.name}<span className="block muted small">{a.phone} · {a.email}</span></td>
              <td>{a.mode}</td>
              <td>{a.topic || '—'}</td>
              <td>
                <select value={a.status} onChange={(e) => updateAppointment(a.id, { status: e.target.value })} aria-label="Status">
                  {['Scheduled', 'Completed', 'No-show', 'Cancelled'].map((s) => <option key={s}>{s}</option>)}
                </select>
              </td>
              <td><a className="small" href={waLink(a.phone, `Hi ${a.name.split(' ')[0]}, reminder of your iEducation counselling session on ${fmtDate(a.date)} at ${a.slot} (${a.mode}).`)} target="_blank" rel="noreferrer">Send reminder</a></td>
            </tr>
          ))}
          {!rows.length && <tr><td colSpan={6} className="empty">None.</td></tr>}
        </tbody>
      </table>
    </div>
  );

  return (
    <>
      <h1 className="admin__title">Counselling appointments</h1>
      <h2 className="h3">Upcoming ({upcoming.length})</h2>
      <Table rows={upcoming} />
      <h2 className="h3 mt">Past ({past.length})</h2>
      <Table rows={past} />
    </>
  );
}

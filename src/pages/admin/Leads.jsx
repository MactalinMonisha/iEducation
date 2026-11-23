import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import useDB from '../../hooks/useDB';
import { LEAD_STATUSES, APP_STAGES, updateLead, addFollowUp, toggleFollowUp, addNote } from '../../services/api';
import { counsellors } from '../../data/content';
import { countries } from '../../data/international';
import { counsellorName, countryName, todayISO, downloadCSV } from './shared';
import { fmtDate, fmtDateTime, waLink, mailLink } from '../../utils';

const TEMPLATES = {
  welcome: {
    label: 'Welcome / introduction',
    subject: 'Welcome to iEducation – your admission journey starts here',
    body: (l, c) => `Hi ${l.name.split(' ')[0]},\n\nThank you for your interest${l.university ? ` in ${l.university}` : ''}${l.course ? ` (${l.course})` : ''}. I'm ${c?.name || 'your counsellor'} from iEducation and I'll be guiding you through the admission process.\n\nCould you share a convenient time for a quick call?\n\nRegards,\n${c?.name || 'iEducation Admissions'}`,
  },
  documents: {
    label: 'Request documents',
    subject: 'Documents required for your application',
    body: (l, c) => `Hi ${l.name.split(' ')[0]},\n\nTo proceed with your application${l.university ? ` to ${l.university}` : ''}, please share:\n• Class 10 & 12 mark sheets\n• Degree transcripts (if applicable)\n• Passport copy\n• Test score reports (IELTS/TOEFL/GRE etc.)\n\nRegards,\n${c?.name || 'iEducation Admissions'}`,
  },
  followup: {
    label: 'Follow-up reminder',
    subject: 'Following up on your admission enquiry',
    body: (l, c) => `Hi ${l.name.split(' ')[0]},\n\nJust following up on your enquiry (ref ${l.id.toUpperCase()}). Deadlines are approaching – let's connect to finalise your shortlist.\n\nRegards,\n${c?.name || 'iEducation Admissions'}`,
  },
};

export default function Leads() {
  const db = useDB();
  const [params, setParams] = useSearchParams();
  const [region, setRegion] = useState('');
  const [status, setStatus] = useState('');
  const [owner, setOwner] = useState('');
  const [country, setCountry] = useState('');
  const [q, setQ] = useState('');
  const view = params.get('view') || '';
  const openId = params.get('open');
  const today = todayISO();

  const leads = useMemo(() => db.leads
    .filter((l) => l.type !== 'newsletter')
    .filter((l) => !region || l.region === region)
    .filter((l) => !status || l.status === status)
    .filter((l) => !owner || (owner === 'none' ? !l.counsellorId : l.counsellorId === owner))
    .filter((l) => !country || l.country === country)
    .filter((l) => view !== 'due' || l.followUps.some((f) => !f.done && f.date <= today))
    .filter((l) => !q || `${l.name} ${l.email} ${l.phone} ${l.university} ${l.course}`.toLowerCase().includes(q.toLowerCase())),
  [db, region, status, owner, country, q, view, today]);

  const open = db.leads.find((l) => l.id === openId);
  const setOpen = (id) => { const p = new URLSearchParams(params); id ? p.set('open', id) : p.delete('open'); setParams(p); };

  const exportCsv = () => downloadCSV(`ieducation-leads-${today}.csv`, leads.map((l) => ({
    Ref: l.id.toUpperCase(), Name: l.name, Email: l.email, Phone: l.phone, Region: l.region, Type: l.type, Country: countryName(l.country), University: l.university, Course: l.course,
    Status: l.status, ApplicationStage: l.appStage, Counsellor: counsellorName(l.counsellorId), Source: l.source, Campaign: l.attribution?.utm_campaign || '', Created: l.createdAt,
  })));

  return (
    <>
      <div className="admin__title-row">
        <h1 className="admin__title">Leads & enquiries</h1>
        <button className="btn btn--ghost btn--sm" onClick={exportCsv}>Export CSV</button>
      </div>

      <div className="seg">
        {[['', 'All'], ['domestic', 'Domestic'], ['international', 'International']].map(([v, l]) => (
          <button key={v} className={region === v ? 'is-active' : ''} onClick={() => setRegion(v)}>{l} <span className="muted">({db.leads.filter((x) => x.type !== 'newsletter' && (!v || x.region === v)).length})</span></button>
        ))}
        <button className={view === 'due' ? 'is-active' : ''} onClick={() => { const p = new URLSearchParams(params); view === 'due' ? p.delete('view') : p.set('view', 'due'); setParams(p); }}>Follow-ups due</button>
      </div>

      <div className="filters card">
        <input type="search" placeholder="Search name, email, phone, university…" value={q} onChange={(e) => setQ(e.target.value)} />
        <select value={status} onChange={(e) => setStatus(e.target.value)}><option value="">All statuses</option>{LEAD_STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
        <select value={owner} onChange={(e) => setOwner(e.target.value)}><option value="">All counsellors</option><option value="none">Unassigned</option>{counsellors.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
        <select value={country} onChange={(e) => setCountry(e.target.value)}><option value="">All countries</option>{countries.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
      </div>

      <div className="card table-wrap">
        <table className="table table--compact table--hover">
          <thead><tr><th>Student</th><th>Region</th><th>Interest (country / university / course)</th><th>Source</th><th>Counsellor</th><th>Status</th><th>Next follow-up</th><th>Created</th></tr></thead>
          <tbody>
            {leads.map((l) => {
              const next = l.followUps.filter((f) => !f.done).sort((a, b) => a.date.localeCompare(b.date))[0];
              return (
                <tr key={l.id} onClick={() => setOpen(l.id)} className={openId === l.id ? 'is-selected' : ''}>
                  <td><b>{l.name}</b><span className="block muted small">{l.phone || l.email}</span></td>
                  <td><span className={`tag tag--${l.region}`}>{l.region === 'domestic' ? 'Domestic' : 'International'}</span></td>
                  <td>{[countryName(l.country), l.university, l.course].filter(Boolean).join(' · ') || '—'}<span className="block muted small">{l.type}</span></td>
                  <td>{l.source}</td>
                  <td>{counsellorName(l.counsellorId)}</td>
                  <td><span className="badge badge--status">{l.status}</span></td>
                  <td className={next && next.date < today ? 'text-danger' : ''}>{next ? fmtDate(next.date) : '—'}</td>
                  <td>{fmtDate(l.createdAt)}</td>
                </tr>
              );
            })}
            {!leads.length && <tr><td colSpan={8} className="empty">No leads match these filters.</td></tr>}
          </tbody>
        </table>
      </div>

      {open && <LeadDrawer lead={open} db={db} onClose={() => setOpen(null)} />}
    </>
  );
}

function LeadDrawer({ lead: l, db, onClose }) {
  const [fu, setFu] = useState({ date: todayISO(), note: '' });
  const [note, setNote] = useState('');
  const [tpl, setTpl] = useState('welcome');
  const c = counsellors.find((x) => x.id === l.counsellorId);
  const t = TEMPLATES[tpl];
  const msg = t.body(l, c);
  const interests = db.interests.filter((i) => i.studentId && i.studentId === l.studentId).slice(0, 8);
  const otherLeads = db.leads.filter((x) => x.id !== l.id && x.email && x.email === l.email);

  const logContact = (channel) => {
    addNote(l.id, `${channel} sent: “${t.label}”`);
    if (l.status === 'New') updateLead(l.id, { status: 'Contacted' });
  };

  return (
    <div className="drawer" role="dialog" aria-label={`Lead ${l.name}`}>
      <div className="drawer__backdrop" onClick={onClose} />
      <div className="drawer__panel">
        <header className="drawer__head">
          <div>
            <span className="muted small">Ref {l.id.toUpperCase()} · {l.type} · {fmtDateTime(l.createdAt)}</span>
            <h2>{l.name}</h2>
            <p className="small">{l.email} · {l.phone && `+91 ${l.phone}`}</p>
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Close">✕</button>
        </header>

        <section>
          <dl className="dl-grid">
            <div><dt>Region</dt><dd>{l.region === 'domestic' ? 'Domestic' : 'International'}</dd></div>
            <div><dt>Country</dt><dd>{countryName(l.country) || (l.region === 'domestic' ? 'India' : '—')}</dd></div>
            <div><dt>University</dt><dd>{l.university || '—'}</dd></div>
            <div><dt>Course</dt><dd>{l.course || '—'}</dd></div>
            <div><dt>Source</dt><dd>{l.source}{l.attribution?.utm_campaign && ` · ${l.attribution.utm_campaign}`}</dd></div>
            <div><dt>Last update</dt><dd>{fmtDateTime(l.updatedAt)}</dd></div>
          </dl>
          {l.message && <p className="quote-box">{l.message}</p>}
        </section>

        <section className="grid-3">
          <label>Counsellor<select value={l.counsellorId || ''} onChange={(e) => updateLead(l.id, { counsellorId: e.target.value || null })}><option value="">Unassigned</option>{counsellors.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></label>
          <label>Lead status<select value={l.status} onChange={(e) => updateLead(l.id, { status: e.target.value })}>{LEAD_STATUSES.map((s) => <option key={s}>{s}</option>)}</select></label>
          <label>Application stage<select value={l.appStage} onChange={(e) => updateLead(l.id, { appStage: e.target.value })}>{APP_STAGES.map((s) => <option key={s}>{s}</option>)}</select></label>
        </section>

        <section>
          <h3>Communicate</h3>
          <label>Template<select value={tpl} onChange={(e) => setTpl(e.target.value)}>{Object.entries(TEMPLATES).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</select></label>
          <pre className="msg-preview">{msg}</pre>
          <div className="btn-row">
            {l.phone && <a className="btn btn--wa btn--sm" href={waLink(l.phone, msg)} target="_blank" rel="noreferrer" onClick={() => logContact('WhatsApp')}>WhatsApp</a>}
            {l.email && <a className="btn btn--navy btn--sm" href={mailLink(l.email, t.subject, msg)} onClick={() => logContact('Email')}>Email</a>}
            {l.phone && <a className="btn btn--ghost btn--sm" href={`tel:+91${l.phone}`} onClick={() => addNote(l.id, 'Call placed')}>Call</a>}
          </div>
          <p className="fine">Opens WhatsApp / your mail client with the message pre-filled. Connect the WhatsApp Business API & a transactional email service via the backend for automated sending.</p>
        </section>

        <section>
          <h3>Follow-ups</h3>
          <form className="inline-form" onSubmit={(e) => { e.preventDefault(); if (!fu.note.trim()) return; addFollowUp(l.id, fu); setFu({ date: todayISO(), note: '' }); }}>
            <input type="date" value={fu.date} onChange={(e) => setFu({ ...fu, date: e.target.value })} aria-label="Follow-up date" />
            <input value={fu.note} onChange={(e) => setFu({ ...fu, note: e.target.value })} placeholder="e.g. Call to confirm IELTS date" aria-label="Follow-up note" />
            <button className="btn btn--navy btn--sm">Add</button>
          </form>
          <ul className="fu-list">
            {l.followUps.map((f) => (
              <li key={f.id} className={f.done ? 'is-done' : ''}>
                <input type="checkbox" checked={f.done} onChange={() => toggleFollowUp(l.id, f.id)} aria-label="Done" />
                <span className={!f.done && f.date < todayISO() ? 'text-danger' : ''}>{fmtDate(f.date)}</span>
                <span>{f.note}</span>
              </li>
            ))}
            {!l.followUps.length && <li className="muted small">No follow-ups scheduled.</li>}
          </ul>
        </section>

        <section>
          <h3>Notes & activity</h3>
          <form className="inline-form" onSubmit={(e) => { e.preventDefault(); if (!note.trim()) return; addNote(l.id, note.trim()); setNote(''); }}>
            <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Add an internal note" aria-label="Note" />
            <button className="btn btn--ghost btn--sm">Save</button>
          </form>
          <ul className="activity">
            {l.notes.map((n) => <li key={n.id}><span className="muted small">{fmtDateTime(n.at)} · {n.author}</span>{n.text}</li>)}
          </ul>
        </section>

        {(interests.length > 0 || otherLeads.length > 0) && (
          <section>
            <h3>Student interest history</h3>
            <ul className="activity">
              {otherLeads.map((o) => <li key={o.id}><span className="muted small">{fmtDate(o.createdAt)} · {o.type}</span>{[countryName(o.country), o.university, o.course].filter(Boolean).join(' · ') || o.region}</li>)}
              {interests.map((i, k) => <li key={k}><span className="muted small">{fmtDateTime(i.at)} · {i.kind}</span>{[i.country, i.university, i.course].filter(Boolean).join(' · ')}</li>)}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}

import { Link } from 'react-router-dom';
import useSEO from '../hooks/useSEO';
import useDB from '../hooks/useDB';
import { useAuth } from '../context/AuthContext';
import { useState } from 'react';
import { PageHero } from '../components/Common';
import { EnquiryForm } from '../components/EnquiryForm';
import { APP_STAGES } from '../services/api';
import { counsellors, CONTACT } from '../data/content';
import { countryById } from '../data/international';
import { fmtDate, waLink } from '../utils';

export default function MyApplications() {
  useSEO('My Enquiries', 'Your iEducation enquiries, academic details and counselling appointments.');
  const { student } = useAuth();
  const db = useDB();
  const mine = db.leads.filter((l) => l.studentId === student.id || l.email?.toLowerCase() === student.email.toLowerCase()).filter((l) => l.type !== 'newsletter');
  const appts = db.appointments.filter((a) => a.email?.toLowerCase() === student.email.toLowerCase());

  return (
    <>
      <PageHero eyebrow="Student dashboard" title={`Welcome, ${student.name.split(' ')[0]}`} intro="Track every enquiry and application, see upcoming counselling sessions and reach your counsellor directly." />
      <section className="section">
        <div className="container profile-grid">
          <div className="profile-main">
            <h2>Applications & enquiries</h2>
            {mine.length === 0 && <p className="empty">You haven’t submitted any enquiries yet. Explore <Link to="/domestic">Indian</Link> or <Link to="/international">international</Link> universities and click “Apply”.</p>}
            {mine.map((l) => {
              const c = counsellors.find((x) => x.id === l.counsellorId);
              const stageIdx = APP_STAGES.indexOf(l.appStage);
              return (
                <article key={l.id} className="track-card card">
                  <div className="track-card__head">
                    <div>
                      <span className="muted small">Ref {l.id.toUpperCase()} · {fmtDate(l.createdAt)} · {l.type}</span>
                      <h3>{l.course || l.university || (l.region === 'international' ? `Study in ${countryById[l.country]?.name || 'abroad'}` : 'Admission in India')}</h3>
                      {l.university && <p className="muted">{l.university}</p>}
                    </div>
                    <span className="badge badge--status">{l.status}</span>
                  </div>
                  <ol className="progress">
                    {APP_STAGES.slice(1).map((s, i) => <li key={s} className={i + 1 <= stageIdx ? 'done' : ''}>{s}</li>)}
                  </ol>
                  {c && (
                    <p className="small">Your counsellor: <b>{c.name}</b> ({c.focus}) · <a href={waLink(c.phone, `Hi ${c.name}, regarding my enquiry ${l.id.toUpperCase()}`)} target="_blank" rel="noreferrer">WhatsApp</a> · <a href={`mailto:${c.email}`}>Email</a></p>
                  )}
                </article>
              );
            })}

            <AcademicDetails />

            <h2>Counselling appointments</h2>
            {appts.length === 0 ? <p className="empty">No sessions booked. <Link to="/counselling">Book a free session →</Link></p> : (
              <ul className="appt-list">
                {appts.map((a) => <li key={a.id} className="card"><b>{fmtDate(a.date)} · {a.slot}</b><span>{a.mode} — {a.topic || 'General counselling'}</span><span className="badge badge--status">{a.status}</span></li>)}
              </ul>
            )}
          </div>
          <aside className="profile-side">
            <div className="card key-facts">
              <h3>Your profile</h3>
              <dl>
                <div><dt>Name</dt><dd>{student.name}</dd></div>
                <div><dt>Email</dt><dd>{student.email}</dd></div>
                <div><dt>Mobile</dt><dd>+91 {student.phone} {student.phoneVerified && '✓'}</dd></div>
              </dl>
              <a className="btn btn--ghost btn--sm" href={waLink(CONTACT.whatsapp, `Hi iEducation, I'm ${student.name}. I need help with my application.`)} target="_blank" rel="noreferrer">Support on WhatsApp</a>
            </div>
            <EnquiryForm title="New enquiry" compact />
          </aside>
        </div>
      </section>
    </>
  );
}

// Optional academic details students add after registering (Phase 2 profile foundation).
function AcademicDetails() {
  const { student, updateProfile } = useAuth();
  const a = student.academic || {};
  const [f, setF] = useState({ board: a.board || '', marks10: a.marks10 || '', marks12: a.marks12 || '', stream: a.stream || '', ugDegree: a.ugDegree || '', ugScore: a.ugScore || '', entrance: a.entrance || '', english: a.english || '', budget: a.budget || '' });
  const [saved, setSaved] = useState(false);
  const set = (k) => (e) => { setF({ ...f, [k]: e.target.value }); setSaved(false); };
  return (
    <form className="card academic" onSubmit={(e) => { e.preventDefault(); updateProfile({ academic: f }); setSaved(true); }}>
      <h3>Academic details</h3>
      <p className="muted small">Optional. These help your counsellor give precise advice.</p>
      <div className="grid-3">
        <label>School board<input value={f.board} onChange={set('board')} placeholder="CBSE, State Board…" /></label>
        <label>Class 10 marks (%)<input type="number" min="0" max="100" value={f.marks10} onChange={set('marks10')} /></label>
        <label>Class 12 marks (%)<input type="number" min="0" max="100" value={f.marks12} onChange={set('marks12')} /></label>
      </div>
      <div className="grid-3">
        <label>Class 12 stream<input value={f.stream} onChange={set('stream')} placeholder="PCM, PCB, Commerce…" /></label>
        <label>Degree (if any)<input value={f.ugDegree} onChange={set('ugDegree')} placeholder="B.E. CSE…" /></label>
        <label>Degree score<input value={f.ugScore} onChange={set('ugScore')} placeholder="% or CGPA" /></label>
      </div>
      <div className="grid-3">
        <label>Entrance exam scores<input value={f.entrance} onChange={set('entrance')} placeholder="JEE, NEET, CAT, GRE…" /></label>
        <label>English test<input value={f.english} onChange={set('english')} placeholder="IELTS 7.0…" /></label>
        <label>Budget per year (₹)<input value={f.budget} onChange={set('budget')} /></label>
      </div>
      <div className="btn-row"><button className="btn btn--navy btn--sm">Save details</button>{saved && <span className="small text-success">Saved</span>}</div>
    </form>
  );
}

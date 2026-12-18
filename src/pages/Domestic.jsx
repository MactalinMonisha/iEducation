import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import useSEO from '../hooks/useSEO';
import { PageHero, SectionHead } from '../components/Common';
import { EnquiryForm } from '../components/EnquiryForm';
import UniCard, { CompareBar } from '../components/UniCard';
import { allUniversities, allPrograms, streams, streamById } from '../data';
import { domesticStates } from '../data/domestic';
import { inr } from '../utils';

const admissionSteps = [
  'Choose a stream and shortlist courses with a counsellor',
  'Register for the right entrance exams before their deadlines',
  'Prepare and appear for the exams; track results and cut-offs',
  'Take part in counselling or apply directly to colleges',
  'Confirm your seat, pay fees and complete document verification',
];

export default function Domestic() {
  const [params, setParams] = useSearchParams();
  const stream = streamById[params.get('stream')] || null;
  useSEO(stream ? `${stream.name} Admissions in India` : 'Domestic Admissions in India', stream ? `${stream.name} admissions in India: colleges, courses, eligibility, entrance exams and admission procedures. Free guidance from iEducation.` : 'Admission guidance for colleges in India: engineering, medical and allied health sciences, arts and science, commerce and management, law and more.');
  const [q, setQ] = useState('');
  const [state, setState] = useState('');
  const [level, setLevel] = useState('');

  const setStream = (id) => { const p = new URLSearchParams(params); id ? p.set('stream', id) : p.delete('stream'); setParams(p); };

  const programs = useMemo(() => allPrograms.filter((p) => p.uni.region === 'domestic' && (!stream || p.stream === stream.id)), [stream]);
  const list = useMemo(() => {
    const term = q.trim().toLowerCase();
    return allUniversities
      .filter((u) => u.region === 'domestic')
      .filter((u) => !stream || programs.some((p) => p.uni.id === u.id))
      .filter((u) => !state || u.state === state)
      .filter((u) => !level || u.programs.some((p) => p.level === level))
      .filter((u) => !term || [u.name, u.short, u.city, ...u.programs.map((p) => p.name)].join(' ').toLowerCase().includes(term))
      .sort((a, b) => b.rankScore - a.rankScore);
  }, [q, state, level, stream, programs]);

  return (
    <>
      <PageHero eyebrow="Domestic admissions" title={stream ? stream.name : 'Study at the right college in India'} intro={stream ? stream.text : 'Explore courses by stream, check eligibility and entrance exams, and get free counselling for every admission process.'} />

      <section className="section section--tight">
        <div className="container">
          <div className="stream-grid" role="list">
            {streams.map((s) => (
              <button key={s.id} role="listitem" className={`stream ${stream?.id === s.id ? 'is-active' : ''}`} onClick={() => setStream(stream?.id === s.id ? '' : s.id)} aria-pressed={stream?.id === s.id}>
                <span className="stream__icon" aria-hidden>{s.icon}</span>
                <b>{s.name}</b>
                <small>{s.text}</small>
              </button>
            ))}
          </div>
          {stream && <p className="center mt-sm"><button className="linklike" onClick={() => setStream('')}>Show all streams</button></p>}
        </div>
      </section>

      {stream && (
        <section className="section section--cream section--tight">
          <div className="container two-col">
            <div>
              <SectionHead eyebrow="Courses" title={`${stream.name} courses`} />
              {programs.length ? (
                <ul className="course-mini">
                  {programs.map((p) => (
                    <li key={p.key}>
                      <Link to={p.path}><b>{p.name}</b></Link>
                      <span className="muted small">{p.uni.short || p.uni.name} · {p.level} · {p.duration} · {inr(p.fee)}/yr*</span>
                    </li>
                  ))}
                </ul>
              ) : <p className="empty">We are adding colleges for this stream. Ask a counsellor for current options.</p>}
              <p className="fine">*Indicative annual tuition; confirm with the institution.</p>
            </div>
            <div>
              <SectionHead eyebrow="Entrance exams" title="Exams for this stream" />
              <ul className="checklist">{stream.exams.map((e) => <li key={e}>{e}</li>)}</ul>
              <EnquiryForm compact title={`Get ${stream.name.toLowerCase()} guidance`} defaults={{ region: 'domestic' }} />
            </div>
          </div>
        </section>
      )}

      <section className="section" id="colleges">
        <div className="container">
          <SectionHead eyebrow="Colleges & universities" title={stream ? `Colleges offering ${stream.name.toLowerCase()}` : 'Colleges and universities in India'} />
          <div className="filters card filters--4">
            <input type="search" placeholder="Search college, city or course…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search" />
            <select value={state} onChange={(e) => setState(e.target.value)} aria-label="State"><option value="">All states</option>{domesticStates.map((s) => <option key={s}>{s}</option>)}</select>
            <select value={level} onChange={(e) => setLevel(e.target.value)} aria-label="Level"><option value="">UG & PG</option><option value="UG">Undergraduate</option><option value="PG">Postgraduate</option></select>
          </div>
          <p className="muted result-count">{list.length} colleges · information is indicative and being verified</p>
          <div className="uni-list">
            {list.map((u) => <UniCard key={u.id} u={u} />)}
            {!list.length && <p className="empty">No colleges match these filters.</p>}
          </div>
        </div>
      </section>

      <section className="section section--cream" id="exams">
        <div className="container">
          <SectionHead eyebrow="Entrance exams" title="Entrance exams by stream" intro="Most programmes admit through a national, state or university entrance exam. Dates change every year — we track them for you." />
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Stream</th><th>Main entrance exams</th></tr></thead>
              <tbody>{streams.map((s) => <tr key={s.id}><td><button className="linklike" onClick={() => setStream(s.id)}>{s.name}</button></td><td>{s.exams.join(' · ')}</td></tr>)}</tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container two-col">
          <div>
            <SectionHead eyebrow="Admission procedure" title="How admission in India works" />
            <ol className="timeline">{admissionSteps.map((s) => <li key={s}>{s}</li>)}</ol>
            <p>Need help with counselling or choice filling? <Link to="/career-guidance">Request free career guidance</Link>.</p>
          </div>
          <EnquiryForm title="Ask about admissions in India" defaults={{ region: 'domestic' }} />
        </div>
      </section>
      <CompareBar />
    </>
  );
}

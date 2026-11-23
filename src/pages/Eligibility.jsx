import { useState } from 'react';
import { Link } from 'react-router-dom';
import useSEO from '../hooks/useSEO';
import { PageHero } from '../components/Common';
import { allPrograms, allDisciplines } from '../data';
import { useAuth } from '../context/AuthContext';
import { createLead, trackInterest } from '../services/api';
import { trackEvent } from '../services/analytics';
import { inr } from '../utils';

// Minimum English test score expected per university (IELTS band), parsed from the tests text.
const ieltsNeeded = (u) => {
  const m = /IELTS\s*([\d.]+)/.exec(u.tests || '');
  return m ? parseFloat(m[1]) : 6.5;
};

export default function Eligibility() {
  useSEO('Admission Eligibility Checker', 'Check your admission eligibility for universities in India and abroad based on your marks, stream and test scores.');
  const { student } = useAuth();
  const [f, setF] = useState({ level: 'UG', region: 'domestic', percent: '', stream: 'PCM', discipline: '', ielts: '', budget: '' });
  const [result, setResult] = useState(null);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const check = (e) => {
    e.preventDefault();
    const pct = Number(f.percent);
    if (!pct || pct < 30 || pct > 100) return setResult({ error: 'Please enter your percentage between 30 and 100.' });
    const ielts = Number(f.ielts) || 0;
    const budget = Number(f.budget) || Infinity;
    const streamOk = (p) => {
      if (f.level !== 'UG') return true;
      if (['Engineering', 'Architecture'].includes(p.discipline)) return f.stream === 'PCM' || f.stream === 'PCMB';
      if (['Medicine', 'Health Sciences', 'Life Sciences'].includes(p.discipline)) return f.stream === 'PCB' || f.stream === 'PCMB';
      return true;
    };
    const pool = allPrograms.filter((p) => p.level === f.level && p.uni.region === f.region && (!f.discipline || p.discipline === f.discipline));
    const graded = pool.map((p) => {
      const reasons = [];
      let status = 'eligible';
      const need = p.uni.minPercent;
      if (!streamOk(p)) { status = 'no'; reasons.push(`Requires ${p.discipline === 'Medicine' || p.discipline === 'Health Sciences' || p.discipline === 'Life Sciences' ? 'Biology (PCB)' : 'Mathematics (PCM)'} in 10+2`); }
      if (pct < need - 5) { status = 'no'; reasons.push(`Minimum ${need}% required`); } else if (pct < need) { if (status !== 'no') status = 'borderline'; reasons.push(`Close to the ${need}% minimum`); }
      if (f.region === 'international') {
        const req = ieltsNeeded(p.uni);
        if (!ielts) { if (status === 'eligible') status = 'borderline'; reasons.push(`IELTS ${req}+ needed`); } else if (ielts < req) { if (status !== 'no') status = 'borderline'; reasons.push(`IELTS ${req} required (you: ${ielts})`); }
      }
      if (p.fee > budget) { if (status === 'eligible') status = 'borderline'; reasons.push('Above your tuition budget'); }
      if ((p.uni.entrance || []).length && f.region === 'domestic') reasons.push(`Entrance: ${p.uni.entrance.join(' / ')}`);
      return { p, status, reasons };
    });
    const order = { eligible: 0, borderline: 1, no: 2 };
    graded.sort((a, b) => order[a.status] - order[b.status] || b.p.uni.rankScore - a.p.uni.rankScore);
    setResult({ graded, counts: { eligible: graded.filter((g) => g.status === 'eligible').length, borderline: graded.filter((g) => g.status === 'borderline').length } });

    trackEvent('eligibility_check', { level: f.level, region: f.region, percent: pct });
    trackInterest(student?.id, { kind: 'eligibility', region: f.region, course: f.discipline || 'Any' });
    if (student) createLead({ studentId: student.id, name: student.name, email: student.email, phone: student.phone, region: f.region, type: 'eligibility', course: f.discipline || `${f.level} – any`, message: `Eligibility check: ${f.level}, ${pct}% (${f.stream})${ielts ? `, IELTS ${ielts}` : ''}` });
  };

  const label = { eligible: 'Likely eligible', borderline: 'Borderline', no: 'Not eligible' };

  return (
    <>
      <PageHero eyebrow="Eligibility checker" title="Am I eligible?" intro="Enter your academic details to instantly see which programmes you are likely to qualify for. Final eligibility is confirmed by the institution." />
      <section className="section">
        <div className="container elig">
          <form className="card elig__form" onSubmit={check}>
            <div className="grid-2">
              <label>I want to study<select value={f.region} onChange={set('region')}><option value="domestic">In India</option><option value="international">Abroad</option></select></label>
              <label>Level<select value={f.level} onChange={set('level')}><option value="UG">Undergraduate</option><option value="PG">Postgraduate</option></select></label>
            </div>
            <div className="grid-2">
              <label>{f.level === 'UG' ? 'Class 12 percentage' : 'Bachelor’s percentage'}<input type="number" min="30" max="100" step="0.1" value={f.percent} onChange={set('percent')} placeholder="e.g. 82" /></label>
              {f.level === 'UG' ? (
                <label>12th stream<select value={f.stream} onChange={set('stream')}><option value="PCM">Science – PCM</option><option value="PCB">Science – PCB</option><option value="PCMB">Science – PCMB</option><option value="Commerce">Commerce</option><option value="Arts">Arts / Humanities</option></select></label>
              ) : <label>Discipline of interest<select value={f.discipline} onChange={set('discipline')}><option value="">Any</option>{allDisciplines.map((d) => <option key={d}>{d}</option>)}</select></label>}
            </div>
            {f.level === 'UG' && <label>Discipline of interest<select value={f.discipline} onChange={set('discipline')}><option value="">Any</option>{allDisciplines.map((d) => <option key={d}>{d}</option>)}</select></label>}
            <div className="grid-2">
              {f.region === 'international' && <label>IELTS overall (or equivalent)<input type="number" min="0" max="9" step="0.5" value={f.ielts} onChange={set('ielts')} placeholder="e.g. 6.5 – leave blank if not taken" /></label>}
              <label>Max tuition budget / year (₹)<input type="number" min="0" step="10000" value={f.budget} onChange={set('budget')} placeholder="Optional" /></label>
            </div>
            <button className="btn btn--gold btn--block">Check eligibility</button>
            {result?.error && <p className="form-error">{result.error}</p>}
          </form>

          <div className="elig__results">
            {!result || result.error ? (
              <div className="card info"><h3>How it works</h3><p>We compare your marks, subject stream, English test score and budget against each institution’s published minimum requirements. Entrance exam ranks and holistic reviews can change outcomes — a counsellor will help you interpret your results.</p></div>
            ) : (
              <>
                <div className="elig__summary">
                  <div><b>{result.counts.eligible}</b><span>Likely eligible</span></div>
                  <div><b>{result.counts.borderline}</b><span>Borderline</span></div>
                  <Link to="/counselling" className="btn btn--navy btn--sm">Discuss with a counsellor</Link>
                </div>
                <ul className="elig__list">
                  {result.graded.map(({ p, status, reasons }) => (
                    <li key={p.key} className={`elig__item is-${status}`}>
                      <div>
                        <span className={`badge badge--${status}`}>{label[status]}</span>
                        <h3>{p.name}</h3>
                        <p><Link to={p.uni.path}>{p.uni.name}</Link> · {inr(p.fee)}/yr</p>
                        {reasons.length > 0 && <p className="small muted">{reasons.join(' · ')}</p>}
                      </div>
                    </li>
                  ))}
                  {!result.graded.length && <p className="empty">No programmes found for this combination.</p>}
                </ul>
              </>
            )}
          </div>
        </div>
      </section>
    </>
  );
}

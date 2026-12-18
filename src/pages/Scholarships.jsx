import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import useSEO from '../hooks/useSEO';
import { PageHero, SectionHead } from '../components/Common';
import { EnquiryForm } from '../components/EnquiryForm';
import { scholarships } from '../data/content';
import { countryById } from '../data/international';
import { allPrograms } from '../data';
import { inr } from '../utils';

const num = (v) => Math.max(0, Number(v) || 0);
const rupees = (n) => `₹${Math.round(n).toLocaleString('en-IN')}`;

function CostCalculator() {
  const [course, setCourse] = useState('');
  const [f, setF] = useState({ tuition: 200000, living: 120000, years: 4, oneTime: 0, increase: 5 });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const pick = (key) => {
    setCourse(key);
    const p = allPrograms.find((x) => x.key === key);
    if (!p) return;
    const intl = p.uni.region === 'international';
    setF({ ...f, tuition: p.fee, living: p.uni.living || 120000, years: Math.max(1, Math.round(parseFloat(p.duration) || 1)), oneTime: intl ? 300000 : 25000 });
  };

  const rows = useMemo(() => {
    const out = [];
    for (let y = 0; y < Math.min(num(f.years), 10); y++) {
      const g = (1 + num(f.increase) / 100) ** y;
      out.push({ year: y + 1, tuition: num(f.tuition) * g, living: num(f.living) * g });
    }
    return out;
  }, [f]);
  const tuition = rows.reduce((s, r) => s + r.tuition, 0);
  const living = rows.reduce((s, r) => s + r.living, 0);
  const total = tuition + living + num(f.oneTime);

  return (
    <div className="calc card" id="cost-calculator">
      <h3>Education cost calculator</h3>
      <p className="muted small">Start from a course in our finder, or type your own figures. All amounts in rupees.</p>
      <label>Start from a course (optional)
        <select value={course} onChange={(e) => pick(e.target.value)}>
          <option value="">Enter my own figures</option>
          {allPrograms.map((p) => <option key={p.key} value={p.key}>{p.name} – {p.uni.short || p.uni.name}</option>)}
        </select>
      </label>
      <div className="grid-2">
        <label>Tuition per year (₹)<input type="number" min="0" step="10000" value={f.tuition} onChange={set('tuition')} /></label>
        <label>Living costs per year (₹)<input type="number" min="0" step="10000" value={f.living} onChange={set('living')} /></label>
      </div>
      <div className="grid-3">
        <label>Years<input type="number" min="1" max="10" value={f.years} onChange={set('years')} /></label>
        <label>Yearly increase (%)<input type="number" min="0" max="20" value={f.increase} onChange={set('increase')} /></label>
        <label>One-time costs (₹)<input type="number" min="0" step="5000" value={f.oneTime} onChange={set('oneTime')} title="Travel, visa, deposits, admission fees" /></label>
      </div>
      <div className="calc__result">
        <div><span>Tuition</span><b>{inr(tuition)}</b></div>
        <div><span>Living</span><b>{inr(living)}</b></div>
        <div><span>One-time</span><b>{inr(num(f.oneTime))}</b></div>
        <div className="calc__total"><span>Estimated total</span><b>{inr(total)}</b></div>
      </div>
      <details className="calc__more">
        <summary>Year-by-year breakdown</summary>
        <table className="table table--compact">
          <thead><tr><th>Year</th><th>Tuition</th><th>Living</th><th>Total</th></tr></thead>
          <tbody>{rows.map((r) => <tr key={r.year}><td>{r.year}</td><td>{rupees(r.tuition)}</td><td>{rupees(r.living)}</td><td>{rupees(r.tuition + r.living)}</td></tr>)}</tbody>
        </table>
      </details>
      <p className="fine">Indicative estimate only. Actual fees, living costs and exchange rates vary; confirm with the institution.</p>
    </div>
  );
}

function EmiCalculator() {
  const [f, setF] = useState({ amount: 1000000, rate: 10, years: 7, moratorium: 0 });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const P0 = num(f.amount);
  const r = num(f.rate) / 12 / 100;
  const n = Math.max(1, Math.round(num(f.years) * 12));
  // Simple interest during the moratorium is added to the principal when repayment starts.
  const accrued = P0 * (num(f.rate) / 100) * (num(f.moratorium) / 12);
  const P = P0 + accrued;
  const emi = r ? (P * r * (1 + r) ** n) / ((1 + r) ** n - 1) : P / n;
  const totalPaid = emi * n;

  return (
    <div className="calc card" id="emi-calculator">
      <h3>Loan EMI calculator</h3>
      <p className="muted small">See the monthly repayment for an education loan.</p>
      <div className="grid-2">
        <label>Loan amount (₹)<input type="number" min="0" step="50000" value={f.amount} onChange={set('amount')} /></label>
        <label>Interest rate (% a year)<input type="number" min="0" max="25" step="0.1" value={f.rate} onChange={set('rate')} /></label>
      </div>
      <div className="grid-2">
        <label>Repayment period (years)<input type="number" min="1" max="20" value={f.years} onChange={set('years')} /></label>
        <label>Moratorium (months, unpaid)<input type="number" min="0" max="72" value={f.moratorium} onChange={set('moratorium')} title="Course period plus grace period, if interest is not paid during it" /></label>
      </div>
      <div className="calc__result">
        <div className="calc__total"><span>Monthly EMI</span><b>{rupees(emi)}</b></div>
        <div><span>Interest during moratorium</span><b>{inr(accrued)}</b></div>
        <div><span>Total interest</span><b>{inr(totalPaid - P0)}</b></div>
        <div><span>Total repayment</span><b>{inr(totalPaid)}</b></div>
      </div>
      <p className="fine">Indicative calculation using a standard reducing-balance formula. Lenders set their own rates, fees and terms, and approve loans at their discretion.</p>
    </div>
  );
}

export default function Scholarships() {
  useSEO('Scholarships & Financial Guidance', 'Scholarships for Indian students in India and abroad, education-loan guidance, tuition and living cost estimates, an education cost calculator and a loan EMI calculator.');
  const [params, setParams] = useSearchParams();
  const region = params.get('region') || '';
  const list = scholarships.filter((s) => !region || s.region === region);

  return (
    <>
      <PageHero eyebrow="Scholarships & financial guidance" title="Plan how to fund your education" intro="Scholarships, education loans and cost planning for study in India and abroad. All figures are indicative; awards and loans are decided by the provider." />

      <section className="section" id="list">
        <div className="container">
          <SectionHead eyebrow="Scholarships" title="Scholarship opportunities" intro="Amounts and dates change every cycle. We help you check eligibility and apply on time; we cannot guarantee any award." />
          <div className="seg" role="tablist">
            {[['', 'All'], ['domestic', 'India'], ['international', 'Abroad']].map(([v, l]) => (
              <button key={v} role="tab" aria-selected={region === v} className={region === v ? 'is-active' : ''} onClick={() => setParams(v ? { region: v } : {}, { replace: true })}>{l}</button>
            ))}
          </div>
          <div className="sch-grid">
            {list.map((s) => (
              <article key={s.name} className="sch-card">
                <span className={`tag tag--${s.region}`}>{s.region === 'domestic' ? 'India' : `${countryById[s.country]?.flag || ''} ${countryById[s.country]?.name || 'International'}`}</span>
                <h3>{s.name}</h3>
                <p className="muted small">{s.provider}</p>
                <p className="sch-card__amount">{s.amount}</p>
                <p><b>Eligibility:</b> {s.eligibility}</p>
                <p className="small"><b>When / where to apply:</b> {s.apply}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--cream" id="loans">
        <div className="container two-col">
          <div>
            <SectionHead eyebrow="Education loans" title="Education loan guidance" />
            <p>Banks and NBFCs offer secured loans (backed by property or deposits) and collateral-free loans, usually with a moratorium covering the course period and a grace period after it.</p>
            <ul className="checklist">
              <li>What lenders look at: admission offer, course and institution, co-applicant income and credit history, and collateral for larger amounts</li>
              <li>Documents: admission letter, cost of study, academic records, KYC and income proof of the co-applicant</li>
              <li>Interest paid on an education loan may qualify for a deduction under Section 80E of the Income Tax Act</li>
              <li>For study abroad, a loan sanction letter is often used as proof of funds for the visa</li>
            </ul>
            <p className="fine">We guide you through options and paperwork. Loan approval, amount and rate are decided by the lender.</p>
          </div>
          <EmiCalculator />
        </div>
      </section>

      <section className="section">
        <div className="container two-col">
          <div>
            <SectionHead eyebrow="Cost planning" title="Tuition and living cost estimates" intro="Each course and country page shows indicative tuition and living costs. Use the calculator to add them up over your whole course." />
            <ul className="checklist">
              <li>Tuition: see each <Link to="/course-finder">course page</Link></li>
              <li>Living costs abroad: see each <Link to="/international">country page</Link></li>
              <li>Remember one-time costs: application fees, tests, visa, travel, deposits and insurance</li>
            </ul>
            <EnquiryForm compact title="Get help with funding" type="financial-guidance" />
          </div>
          <CostCalculator />
        </div>
      </section>
    </>
  );
}

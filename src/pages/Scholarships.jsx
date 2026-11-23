import { useSearchParams } from 'react-router-dom';
import useSEO from '../hooks/useSEO';
import { PageHero, EnquiryForm } from '../components/Common';
import { scholarships } from '../data/content';
import { countryById } from '../data/international';

export default function Scholarships() {
  useSEO('Scholarships for Indian Students', 'Government, university and international scholarships for Indian students – Central Sector Scheme, Chevening, Fulbright-Nehru, DAAD, Commonwealth and more.');
  const [params, setParams] = useSearchParams();
  const region = params.get('region') || '';
  const list = scholarships.filter((s) => !region || s.region === region);

  return (
    <>
      <PageHero eyebrow="Scholarships" title="Fund your education" intro="We help every student identify and apply for scholarships, fee waivers and education loans — in India and abroad." />
      <section className="section">
        <div className="container">
          <div className="seg" role="tablist">
            {[['', 'All'], ['domestic', 'India'], ['international', 'Abroad']].map(([v, l]) => (
              <button key={v} role="tab" aria-selected={region === v} className={region === v ? 'is-active' : ''} onClick={() => setParams(v ? { region: v } : {})}>{l}</button>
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
          <p className="fine">Amounts and windows are indicative and change each cycle. Your counsellor will confirm current details.</p>
        </div>
      </section>
      <section className="section section--cream">
        <div className="container two-col">
          <div>
            <span className="eyebrow">Education loans</span>
            <h2>Loans & financial planning</h2>
            <p>We partner with public sector banks, private banks and NBFCs to help you compare secured and collateral-free education loans, understand moratorium periods and plan total cost of attendance.</p>
            <ul className="checklist"><li>Loan eligibility assessment</li><li>Sanction letters for visa applications</li><li>Section 80E tax-benefit guidance</li></ul>
          </div>
          <EnquiryForm title="Find scholarships for my profile" type="scholarship" />
        </div>
      </section>
    </>
  );
}

import useSEO from '../hooks/useSEO';
import { EnquiryForm } from '../components/Common';
import { countries } from '../data/international';
import { stats, testimonials } from '../data/content';

// Conversion-focused landing pages for Google Ads / Meta Ads campaigns.
// Append UTM parameters (e.g. ?utm_source=google&utm_campaign=uk-2027) – they are captured on every lead.
const VARIANTS = {
  international: {
    seo: ['Study Abroad Consultants – Free Counselling', 'Study in UK, USA, Canada, Australia, Germany & more. Free profile evaluation, scholarships and visa support from iEducation.'],
    eyebrow: 'Study Abroad · 2027 intakes',
    title: 'Study at a top global university — with an expert by your side.',
    lead: 'Free profile evaluation, university shortlist, scholarship search and end-to-end visa support.',
    bullets: ['Admissions to 300+ universities in 12 countries', 'Scholarships & education-loan assistance', '96% visa success rate', 'Mock visa interviews & pre-departure briefing'],
    region: 'international',
  },
  domestic: {
    seo: ['Admission Consultants in India – Engineering, Medical, MBA', 'Expert guidance for JEE, NEET, TNEA, CUET and MBA admissions at top Indian universities. Book free counselling.'],
    eyebrow: 'Admissions in India · 2027',
    title: 'Secure your seat at India’s leading universities.',
    lead: 'Entrance strategy, counselling & choice-filling support for engineering, medicine, management, law and more.',
    bullets: ['JoSAA, TNEA, NEET (MCC & state) counselling support', 'Shortlists based on cut-off analysis', 'Scholarships & fee-concession guidance', 'Dedicated counsellor till you join'],
    region: 'domestic',
  },
};

export default function Landing({ variant }) {
  const v = VARIANTS[variant];
  useSEO(...v.seo);
  return (
    <>
      <section className="landing">
        <div className="container landing__grid">
          <div>
            <span className="eyebrow eyebrow--gold">{v.eyebrow}</span>
            <h1>{v.title}</h1>
            <p className="hero__lead">{v.lead}</p>
            <ul className="checklist checklist--light">{v.bullets.map((b) => <li key={b}>{b}</li>)}</ul>
            {variant === 'international' && <p className="landing__flags" aria-label="Destinations">{countries.map((c) => <span key={c.id} title={c.name}>{c.flag}</span>)}</p>}
          </div>
          <EnquiryForm key={variant} title="Get a free consultation" defaults={{ region: v.region }} type="landing" submitLabel="Get my free plan" />
        </div>
      </section>
      <section className="section">
        <div className="container stats">{stats.map((s) => <div key={s.label} className="stat"><span className="stat__value">{s.value}</span><span className="stat__label">{s.label}</span></div>)}</div>
      </section>
      <section className="section section--cream">
        <div className="container testimonials">
          {testimonials.map((t) => <figure key={t.name} className="testimonial"><blockquote>“{t.quote}”</blockquote><figcaption><b>{t.name}</b><span>{t.detail}</span></figcaption></figure>)}
        </div>
      </section>
    </>
  );
}

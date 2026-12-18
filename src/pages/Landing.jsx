import useSEO from '../hooks/useSEO';
import { EnquiryForm } from '../components/EnquiryForm';
import { countries } from '../data/international';

// Conversion-focused landing pages for Google Ads / Meta Ads campaigns.
// Append UTM parameters (e.g. ?utm_source=google&utm_campaign=uk-2027) – they are captured on every lead.
// Claims here must stay factual: no statistics, rankings or guarantees that iEducation cannot evidence.
const VARIANTS = {
  international: {
    seo: ['Study Abroad Guidance – Free Counselling', 'Study in the USA, UK, Canada, Australia, Germany, Ireland and more. Free profile evaluation, university shortlisting, scholarship and visa guidance from iEducation.'],
    eyebrow: 'Study abroad',
    title: 'Plan your study abroad journey with expert guidance.',
    lead: 'Free profile evaluation, university shortlisting, scholarship search and step-by-step visa guidance.',
    bullets: ['Shortlist matched to your marks, goals and budget', 'Help with applications, SOPs and documents', 'Scholarship and education-loan guidance', 'Visa and pre-departure support'],
    region: 'international',
  },
  domestic: {
    seo: ['Admission Guidance in India – Engineering, Medical, MBA', 'Free guidance for engineering, medical, management, law and arts & science admissions in India: entrance exams, counselling and choice filling.'],
    eyebrow: 'Admissions in India',
    title: 'Find the right college in India, with expert guidance.',
    lead: 'Entrance exam planning, counselling and choice-filling support for engineering, medicine, management, law and more.',
    bullets: ['JoSAA, TNEA and NEET counselling guidance', 'College shortlists based on previous cut-offs', 'Scholarship and fee-concession guidance', 'One counsellor from enquiry to admission'],
    region: 'domestic',
  },
};

export default function Landing({ variant }) {
  const v = VARIANTS[variant];
  useSEO(...v.seo);
  return (
    <section className="landing">
      <div className="container landing__grid">
        <div>
          <span className="eyebrow eyebrow--gold">{v.eyebrow}</span>
          <h1>{v.title}</h1>
          <p className="hero__lead">{v.lead}</p>
          <ul className="checklist checklist--light">{v.bullets.map((b) => <li key={b}>{b}</li>)}</ul>
          {variant === 'international' && <p className="landing__flags" aria-label="Destinations">{countries.map((c) => <span key={c.id} title={c.name}>{c.flag}</span>)}</p>}
          <p className="small muted-light">Free first session. We never promise guaranteed admissions, scholarships or visas.</p>
        </div>
        <EnquiryForm key={variant} title="Get free guidance" defaults={{ region: v.region }} type="landing" submitLabel="Request a free callback" />
      </div>
    </section>
  );
}

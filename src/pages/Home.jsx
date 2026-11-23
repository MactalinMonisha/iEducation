import { Link } from 'react-router-dom';
import useSEO from '../hooks/useSEO';
import { useAuth } from '../context/AuthContext';
import { countries } from '../data/international';
import { allUniversities } from '../data';
import { stats, testimonials, blogPosts } from '../data/content';
import { EnquiryForm, Monogram, SectionHead } from '../components/Common';
import { fmtDate } from '../utils';

const pillars = [
  { icon: '🎓', title: 'Domestic Admissions', text: 'Engineering, medicine, management, law, arts and sciences at India’s leading universities — with counselling for TNEA, JoSAA, NEET, CUET and more.', to: '/domestic' },
  { icon: '🌐', title: 'International Admissions', text: 'Country-wise shortlisting, applications, scholarships, visa filing and pre-departure support for the UK, USA, Canada, Australia, Europe and Asia.', to: '/international' },
  { icon: '🧭', title: 'Career Guidance', text: 'Psychometric assessment and one-on-one mentoring to map your strengths to the right course, college and career.', to: '/counselling' },
];

const steps = [
  ['Register', 'Create your free student profile with OTP or Google.'],
  ['Explore', 'Search courses, compare universities and check eligibility.'],
  ['Counsel', 'Book a free session with an expert admission counsellor.'],
  ['Apply', 'We prepare and track every application with you.'],
  ['Achieve', 'Offer, scholarship, visa and a confident first day.'],
];

export default function Home() {
  useSEO(null, 'iEducation – expert education consultancy for domestic & international admissions. Explore universities in India and abroad, courses, fees, scholarships and visa guidance.');
  const { student } = useAuth();
  const featured = ['iit-madras', 'oxford', 'vit-vellore', 'toronto', 'christ-university', 'melbourne'].map((id) => allUniversities.find((u) => u.id === id));

  return (
    <>
      <section className="hero">
        <div className="hero__bg" aria-hidden style={{ backgroundImage: `url(${import.meta.env.BASE_URL}images/kamaraj-poster.jpg)` }} />
        <div className="container hero__grid">
          <figure className="hero__visual">
            <img src={`${import.meta.env.BASE_URL}images/kamaraj-poster.jpg`} alt="Education is not a privilege for a few; it is the foundation of an equal society – K. Kamaraj. iEducation – Explore, Learn, Achieve" fetchpriority="high" />
          </figure>
          <div className="hero__copy">
            <span className="eyebrow eyebrow--gold">Explore · Learn · Achieve</span>
            <h1>Your gateway to <em>global</em> education.</h1>
            <p className="hero__lead">Personalised admission guidance for the finest universities in India and around the world — from choosing the right course to the day you walk onto campus.</p>
            <div className="hero__ctas">
              {student ? (
                <>
                  <Link to="/course-finder" className="btn btn--gold">Find your course</Link>
                  <Link to="/counselling" className="btn btn--outline-light">Book free counselling</Link>
                </>
              ) : (
                <>
                  <Link to="/register" className="btn btn--gold">Register free</Link>
                  <Link to="/login" className="btn btn--outline-light">Student login</Link>
                </>
              )}
            </div>
            <ul className="hero__trust">
              <li><b>5,000+</b> students guided</li>
              <li><b>12</b> countries</li>
              <li><b>Free</b> first counselling</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="pillars">
        <div className="container pillars__grid">
          {pillars.map((p) => (
            <Link to={p.to} key={p.title} className="pillar">
              <span className="pillar__icon" aria-hidden>{p.icon}</span>
              <h3>{p.title}</h3>
              <p>{p.text}</p>
              <span className="link-arrow">Learn more →</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="quote-band">
        <div className="container quote-band__inner">
          <span className="quote-mark" aria-hidden>“</span>
          <blockquote>
            Education is not a privilege for a few; it is the foundation of an equal society.
            <cite>— K. Kamaraj</cite>
          </blockquote>
          <p>Inspired by the visionary who opened school doors for millions, iEducation exists to make quality higher education accessible to every deserving student.</p>
        </div>
      </section>

      <section className="section">
        <div className="container stats">
          {stats.map((s) => (
            <div key={s.label} className="stat"><span className="stat__value">{s.value}</span><span className="stat__label">{s.label}</span></div>
          ))}
        </div>
      </section>

      <section className="section section--cream">
        <div className="container">
          <SectionHead eyebrow="Study abroad" title="Popular study destinations" intro="Compare tuition, living costs, work rights and visa pathways across the world’s most sought-after education destinations." action={<Link to="/international" className="link-arrow">All destinations →</Link>} />
          <div className="dest-grid">
            {countries.map((c) => (
              <Link key={c.id} to={`/international/${c.id}`} className="dest">
                <span className="dest__flag" aria-hidden>{c.flag}</span>
                <h3>{c.name}</h3>
                <p>{c.tagline}</p>
                <span className="dest__meta">{c.intakes.join(' · ')}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionHead eyebrow="Universities" title="Featured institutions" intro="A glimpse of the universities our students join every year, in India and abroad." action={<Link to="/course-finder" className="link-arrow">Search all programmes →</Link>} />
          <div className="uni-grid">
            {featured.map((u) => (
              <Link key={u.id} to={u.path} className="uni-card">
                <div className="uni-card__top">
                  <Monogram name={u.name} />
                  <span className={`tag tag--${u.region}`}>{u.region === 'domestic' ? 'India' : `${u.flag} ${u.countryName}`}</span>
                </div>
                <h3>{u.name}</h3>
                <p className="muted">{u.location}</p>
                <p className="uni-card__rank">{u.ranking}</p>
              </Link>
            ))}
          </div>
          {!student && <p className="gate-note">🔒 Register for free to unlock full university profiles, fees, eligibility and deadlines.</p>}
        </div>
      </section>

      <section className="section section--navy">
        <div className="container">
          <SectionHead eyebrow="How it works" title="Five steps from aspiration to admission" align="center" />
          <ol className="steps">
            {steps.map(([t, d], i) => (
              <li key={t}><span className="steps__num">{String(i + 1).padStart(2, '0')}</span><h3>{t}</h3><p>{d}</p></li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionHead eyebrow="Smart tools" title="Plan with clarity" />
          <div className="tools-grid">
            {[
              ['Course finder', 'Filter programmes by level, discipline, country and budget.', '/course-finder'],
              ['Compare colleges', 'Side-by-side fees, rankings, eligibility and scholarships.', '/compare'],
              ['Eligibility checker', 'See which programmes match your marks and test scores.', '/eligibility'],
              ['Scholarships', 'Government, university and global scholarships in one place.', '/scholarships'],
            ].map(([t, d, to]) => (
              <Link key={t} to={to} className="tool"><h3>{t}</h3><p>{d}</p><span className="link-arrow">Open →</span></Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--cream">
        <div className="container">
          <SectionHead eyebrow="Student voices" title="Stories of achievement" align="center" />
          <div className="testimonials">
            {testimonials.map((t) => (
              <figure key={t.name} className="testimonial">
                <blockquote>“{t.quote}”</blockquote>
                <figcaption><b>{t.name}</b><span>{t.detail}</span></figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionHead eyebrow="Insights" title="News, notifications & guides" action={<Link to="/blog" className="link-arrow">View all →</Link>} />
          <div className="blog-grid">
            {blogPosts.slice(0, 3).map((p) => (
              <Link key={p.slug} to={`/blog/${p.slug}`} className="blog-card">
                <span className="eyebrow">{p.category}</span>
                <h3>{p.title}</h3>
                <p>{p.excerpt}</p>
                <span className="muted small">{fmtDate(p.date)} · {p.readTime} read</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section cta-section">
        <div className="container cta-grid">
          <div>
            <span className="eyebrow eyebrow--gold">Start today</span>
            <h2>Talk to an admission expert — free.</h2>
            <p>Share a few details and a counsellor will call you within one working day with a personalised plan for your goals, scores and budget.</p>
            <ul className="checklist">
              <li>Shortlist of best-fit universities</li>
              <li>Scholarship & education-loan options</li>
              <li>Application and visa timeline</li>
            </ul>
          </div>
          <EnquiryForm type="enquiry" />
        </div>
      </section>
    </>
  );
}

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import useSEO from '../hooks/useSEO';
import { countries } from '../data/international';
import { streams } from '../data';
import { successStories, CONTACT } from '../data/content';
import { SectionHead } from '../components/Common';
import { EnquiryForm } from '../components/EnquiryForm';
import { waLink } from '../utils';

const why = [
  ['India and abroad, one team', 'Domestic and international admissions under one roof, so you can compare every option side by side.'],
  ['Free career guidance', 'Your first counselling session is free, with no obligation to use our admission services.'],
  ['Honest, student-first advice', 'We recommend what fits your marks, interests and budget. We never promise guaranteed admissions or scholarships.'],
  ['A dedicated counsellor', 'One person follows your case from shortlist to application, and you can reach them by call or WhatsApp.'],
  ['Clear costs', 'Tuition and living costs are shown as indicative ranges, with calculators to plan your budget.'],
  ['End-to-end support', 'Applications, entrance exams, scholarships, education loans, visas and pre-departure guidance.'],
];

const steps = [
  ['Free career guidance', 'Tell us your interests, marks and goals. We map courses and careers that suit you.'],
  ['Shortlist', 'Together we shortlist colleges and universities in India or abroad that match your profile and budget.'],
  ['Apply', 'We help with entrance exams, documents, essays and applications, and track every deadline.'],
  ['Fund', 'We guide you on scholarships and education loans, and plan your total cost.'],
  ['Join', 'Admission, counselling or visa, and pre-departure support until your first day.'],
];

const financeCards = [
  ['Scholarships', 'Government, university and international scholarships, with eligibility and how to apply.', '/scholarships#list'],
  ['Education loans', 'How secured and collateral-free loans work, and what lenders look for.', '/scholarships#loans'],
  ['Education cost calculator', 'Estimate tuition and living costs for your whole course.', '/scholarships#cost-calculator'],
  ['Loan EMI calculator', 'See your monthly repayment for any loan amount, rate and tenure.', '/scholarships#emi-calculator'],
];

export default function Home() {
  useSEO(null, 'iEducation – Your Future. Our Guidance. Free career guidance and admission support for colleges and universities in India and abroad.');
  const nav = useNavigate();
  const [view, setView] = useState('courses');
  const [q, setQ] = useState('');

  const search = (e) => {
    e.preventDefault();
    const p = new URLSearchParams({ view });
    if (q.trim()) p.set('q', q.trim());
    nav(`/course-finder?${p}`);
  };

  return (
    <>
      <section className="hero">
        <div className="hero__bg" aria-hidden style={{ backgroundImage: `url(${import.meta.env.BASE_URL}images/kamaraj-poster.jpg)` }} />
        <div className="container hero__grid">
          <div className="hero__copy">
            <span className="eyebrow eyebrow--gold">Domestic · International · Career Guidance</span>
            <h1>Your Future. <em>Our Guidance.</em></h1>
            <p className="hero__lead">Discover the right course, college and university with expert career guidance and admission support in India and abroad.</p>
            <div className="pathways">
              <Link to="/domestic" className="pathway">
                <span className="pathway__icon" aria-hidden>🇮🇳</span>
                <span><b>Domestic Admissions</b><small>Engineering, medical, arts & science, commerce, law and more</small></span>
                <span className="pathway__go" aria-hidden>→</span>
              </Link>
              <Link to="/international" className="pathway">
                <span className="pathway__icon" aria-hidden>🌍</span>
                <span><b>International Admissions</b><small>USA, UK, Canada, Australia, Germany, Ireland and more</small></span>
                <span className="pathway__go" aria-hidden>→</span>
              </Link>
            </div>
            <div className="hero__ctas">
              <Link to="/career-guidance" className="btn btn--gold">Get free career guidance</Link>
              <a href={`tel:${CONTACT.phone.replace(/\s/g, '')}`} className="btn btn--outline-light">Call {CONTACT.phone}</a>
            </div>
          </div>
          <figure className="hero__visual">
            <img src={`${import.meta.env.BASE_URL}images/kamaraj-poster.jpg`} alt="Education is not a privilege for a few; it is the foundation of an equal society – K. Kamaraj. iEducation – Explore, Learn, Achieve" fetchpriority="high" />
          </figure>
        </div>
      </section>

      <section className="guidance-band">
        <div className="container guidance-band__inner">
          <div>
            <span className="eyebrow">Free career guidance</span>
            <h2>Not sure what to study? Talk to a counsellor — free.</h2>
            <p>Share your academic details and interests. A counsellor will call you back with options that fit your marks, goals and budget, in India or abroad.</p>
          </div>
          <ul className="checklist">
            <li>One-on-one session by phone, video or in person</li>
            <li>Course and career options matched to your profile</li>
            <li>No charge and no obligation</li>
          </ul>
          <div className="guidance-band__cta">
            <Link to="/career-guidance" className="btn btn--navy">Request free guidance</Link>
            <a className="btn btn--wa" href={waLink(CONTACT.whatsapp, 'Hi iEducation, I would like free career guidance.')} target="_blank" rel="noreferrer">WhatsApp us</a>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionHead eyebrow="Course & University Finder" title="Find the right course and university" intro="Search programmes and institutions in India and abroad. Filter by level, stream, country or state, fees and eligibility." />
          <form className="finder-box card" onSubmit={search}>
            <div className="seg seg--sm" role="tablist">
              <button type="button" role="tab" aria-selected={view === 'courses'} className={view === 'courses' ? 'is-active' : ''} onClick={() => setView('courses')}>Courses</button>
              <button type="button" role="tab" aria-selected={view === 'universities'} className={view === 'universities' ? 'is-active' : ''} onClick={() => setView('universities')}>Universities</button>
            </div>
            <div className="finder-box__row">
              <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={view === 'courses' ? 'Search a course, e.g. B.Tech CSE, MBBS, Data Science' : 'Search a university, college or city'} aria-label="Search" />
              <button className="btn btn--navy">Search</button>
            </div>
            <div className="chips">
              <span className="muted small">Popular streams:</span>
              {streams.map((s) => <Link key={s.id} to={`/domestic?stream=${s.id}`} className="chip">{s.name}</Link>)}
            </div>
            <div className="chips">
              <span className="muted small">Study abroad:</span>
              {countries.map((c) => <Link key={c.id} to={`/international/${c.id}`} className="chip">{c.flag} {c.name}</Link>)}
            </div>
          </form>
        </div>
      </section>

      <section className="section section--cream">
        <div className="container">
          <SectionHead eyebrow="Scholarships & financial guidance" title="Plan how to fund your education" intro="All costs and scholarship amounts are indicative. We help you apply, but approval of loans and scholarships rests with the lender or awarding body." action={<Link to="/scholarships" className="link-arrow">Financial guidance →</Link>} />
          <div className="tools-grid">
            {financeCards.map(([t, d, to]) => <Link key={t} to={to} className="tool"><h3>{t}</h3><p>{d}</p><span className="link-arrow">Open →</span></Link>)}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionHead eyebrow="Why choose iEducation" title="Guidance you can trust" />
          <div className="why-grid">
            {why.map(([t, d]) => <div key={t} className="why"><h3>{t}</h3><p>{d}</p></div>)}
          </div>
        </div>
      </section>

      <section className="section section--navy">
        <div className="container">
          <SectionHead eyebrow="How our admission process works" title="Five clear steps" align="center" />
          <ol className="steps">
            {steps.map(([t, d], i) => (
              <li key={t}><span className="steps__num">{String(i + 1).padStart(2, '0')}</span><h3>{t}</h3><p>{d}</p></li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section section--cream">
        <div className="container">
          <SectionHead eyebrow="Student success stories" title="In our students’ words" align="center" />
          {successStories.length ? (
            <div className="testimonials">
              {successStories.map((t) => (
                <figure key={t.name} className="testimonial">
                  <blockquote>“{t.quote}”</blockquote>
                  <figcaption><b>{t.name}</b><span>{t.detail}</span></figcaption>
                </figure>
              ))}
            </div>
          ) : (
            <p className="center muted stories-empty">We publish real student stories here only with each student’s written consent. Our first stories are on their way.</p>
          )}
        </div>
      </section>

      <section className="section cta-section" id="enquire">
        <div className="container cta-grid">
          <div>
            <span className="eyebrow eyebrow--gold">Contact & enquiry</span>
            <h2>Start your admission journey today.</h2>
            <p>Send your details and a counsellor will call you back, usually within one working day.</p>
            <ul className="contact-quick">
              <li><span>Call</span><a href={`tel:${CONTACT.phone.replace(/\s/g, '')}`}>{CONTACT.phone}</a></li>
              <li><span>WhatsApp</span><a href={waLink(CONTACT.whatsapp, 'Hi iEducation, I need admission guidance.')} target="_blank" rel="noreferrer">{CONTACT.phone}</a></li>
              <li><span>Hours</span>{CONTACT.hours}</li>
            </ul>
          </div>
          <EnquiryForm />
        </div>
      </section>
    </>
  );
}

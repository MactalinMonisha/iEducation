import { Link } from 'react-router-dom';
import useSEO from '../hooks/useSEO';
import { PageHero, SectionHead } from '../components/Common';
import { CONTACT } from '../data/content';
import { waLink } from '../utils';

// Facts about the company (history, founders, team, registrations) should come from iEducation.
// Add them here once supplied; nothing below claims figures or partnerships.
const values = [
  ['Access for every student', 'Inspired by K. Kamaraj’s belief that education is the foundation of an equal society, we start every family’s journey with free guidance.'],
  ['Honesty first', 'We give advice that fits the student, show costs as indicative ranges and never promise guaranteed admissions, scholarships or visas.'],
  ['One team, India and abroad', 'Domestic and international admissions under one roof, so students can weigh every option fairly.'],
  ['With you to the finish', 'From choosing a course to the first day on campus, one counsellor stays with each student.'],
];

export default function About() {
  useSEO('About iEducation', 'iEducation offers free career guidance and admission support for colleges and universities in India and abroad. Learn about our mission and approach.');
  return (
    <>
      <PageHero eyebrow="About us" title="Your Future. Our Guidance." intro="iEducation helps students and parents choose the right course, college and university, in India and abroad, with honest guidance and practical admission support." />

      <section className="section">
        <div className="container about-grid">
          <figure className="about-poster">
            <img src={`${import.meta.env.BASE_URL}images/kamaraj-poster.jpg`} alt="Education is not a privilege for a few; it is the foundation of an equal society – K. Kamaraj" loading="lazy" />
          </figure>
          <div>
            <SectionHead eyebrow="Our mission" title="Quality higher education within reach of every deserving student" />
            <p>Choosing what to study shapes a whole career, yet many families make that choice without clear, unbiased information. iEducation exists to change that.</p>
            <p>We offer free career guidance to understand each student’s interests and options, then support the full admission journey: entrance exams, college and university shortlists, applications, scholarships, education loans, visas and pre-departure preparation.</p>
            <div className="btn-row">
              <Link to="/career-guidance" className="btn btn--gold">Get free career guidance</Link>
              <Link to="/contact" className="btn btn--ghost">Contact us</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section section--cream">
        <div className="container">
          <SectionHead eyebrow="What we stand for" title="Our values" />
          <div className="why-grid">
            {values.map(([t, d]) => <div key={t} className="why"><h3>{t}</h3><p>{d}</p></div>)}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionHead eyebrow="What we do" title="Three services, one goal" />
          <div className="tools-grid tools-grid--3">
            <Link to="/domestic" className="tool"><h3>Domestic Admissions</h3><p>Engineering, medical and allied health sciences, arts and science, commerce and management, law and more.</p><span className="link-arrow">Explore →</span></Link>
            <Link to="/international" className="tool"><h3>International Admissions</h3><p>Universities in the USA, UK, Canada, Australia, Germany, Ireland and other destinations.</p><span className="link-arrow">Explore →</span></Link>
            <Link to="/career-guidance" className="tool"><h3>Free Career Guidance</h3><p>One-on-one counselling to match interests and strengths with the right course and career.</p><span className="link-arrow">Request →</span></Link>
          </div>
          <p className="center mt">Visit us at {CONTACT.address} · <a href={`tel:${CONTACT.phone.replace(/\s/g, '')}`}>{CONTACT.phone}</a> · <a href={waLink(CONTACT.whatsapp, 'Hi iEducation')} target="_blank" rel="noreferrer">WhatsApp</a></p>
        </div>
      </section>
    </>
  );
}

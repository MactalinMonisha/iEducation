import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import useSEO from '../hooks/useSEO';
import { PageHero, Accordion } from '../components/Common';
import { faqs } from '../data/content';

export default function Faq() {
  useSEO('Frequently Asked Questions', 'Answers to common questions about iEducation admission counselling, study abroad, scholarships, loans, visas and application tracking.');

  // FAQPage structured data for rich results
  useEffect(() => {
    const s = document.createElement('script');
    s.type = 'application/ld+json';
    s.text = JSON.stringify({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) });
    document.head.appendChild(s);
    return () => s.remove();
  }, []);

  return (
    <>
      <PageHero eyebrow="Help centre" title="Frequently asked questions" />
      <section className="section">
        <div className="container narrow">
          <Accordion items={faqs} />
          <div className="card info center mt">
            <h3>Still have questions?</h3>
            <p>Our counsellors are happy to help.</p>
            <div className="btn-row center"><Link to="/contact" className="btn btn--navy btn--sm">Contact us</Link><Link to="/counselling" className="btn btn--gold btn--sm">Book free counselling</Link></div>
          </div>
        </div>
      </section>
    </>
  );
}

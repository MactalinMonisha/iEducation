import { Link } from 'react-router-dom';
import { useState } from 'react';
import { BrandLockup } from './Brand';
import { CONTACT } from '../data/content';
import { createLead } from '../services/api';
import { trackLead } from '../services/analytics';
import { waLink } from '../utils';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [done, setDone] = useState(false);

  const subscribe = (e) => {
    e.preventDefault();
    if (!/\S+@\S+\.\S+/.test(email)) return;
    createLead({ name: 'Newsletter subscriber', email, phone: '', region: 'undecided', type: 'newsletter', message: 'Subscribed to admission updates', consent: { contact: true, email: true, whatsapp: false } });
    trackLead({ form: 'newsletter' });
    setDone(true);
  };

  return (
    <>
      <footer className="site-footer">
        <div className="container footer-grid">
          <div className="footer-brand">
            <BrandLockup light />
            <p>Your Future. Our Guidance. Free career guidance and admission support for colleges and universities in India and abroad.</p>
            <form className="subscribe" onSubmit={subscribe}>
              {done ? <p className="subscribe__ok">Thank you! You’ll receive admission alerts by email.</p> : (
                <>
                  <label htmlFor="sub-email" className="sr-only">Email address</label>
                  <input id="sub-email" type="email" placeholder="Email for admission alerts" value={email} onChange={(e) => setEmail(e.target.value)} required />
                  <button className="btn btn--gold btn--sm">Subscribe</button>
                </>
              )}
            </form>
          </div>
          <div>
            <h4>Admissions</h4>
            <Link to="/domestic">Domestic admissions</Link>
            <Link to="/international">International admissions</Link>
            <Link to="/scholarships">Scholarships</Link>
            <Link to="/career-guidance">Free career guidance</Link>
          </div>
          <div>
            <h4>Tools</h4>
            <Link to="/course-finder">Course finder</Link>
            <Link to="/compare">Compare colleges</Link>
            <Link to="/eligibility">Eligibility checker</Link>
            <Link to="/course-finder?view=universities">University finder</Link>
          </div>
          <div>
            <h4>Resources</h4>
            <Link to="/blog">Blog & notifications</Link>
            <Link to="/faq">FAQs</Link>
            <Link to="/about">About us</Link>
            <Link to="/contact">Contact</Link>
          </div>
          <div>
            <h4>Contact</h4>
            <p>{CONTACT.address}</p>
            <a href={`tel:${CONTACT.phone.replace(/\s/g, '')}`}>{CONTACT.phone}</a>
            <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
            <p className="muted-light">{CONTACT.hours}</p>
          </div>
        </div>
        <div className="container footer-bottom">
          <span>© {new Date().getFullYear()} iEducation. All rights reserved.</span>
          <span>Fees, rankings and deadlines shown are indicative. Please verify with institutions.</span>
        </div>
      </footer>
      <a className="wa-float" href={waLink(CONTACT.whatsapp, 'Hi iEducation, I would like admission guidance.')} target="_blank" rel="noreferrer" aria-label="Chat on WhatsApp">
        <svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor" aria-hidden><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2l-.4-.3z"/></svg>
      </a>
    </>
  );
}

import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { BrandLockup } from './Brand';
import { useAuth } from '../context/AuthContext';
import { CONTACT } from '../data/content';
import { countries } from '../data/international';
import { streams } from '../data';

const MENU = [
  {
    label: 'Domestic',
    to: '/domestic',
    mega: {
      intro: 'Admissions to colleges and universities across India.',
      cols: [
        { title: 'Streams', links: streams.map((s) => [s.name, `/domestic?stream=${s.id}`]) },
        { title: 'Plan', links: [['All colleges in India', '/domestic#colleges'], ['Entrance exams', '/domestic#exams'], ['Eligibility checker', '/eligibility'], ['Scholarships in India', '/scholarships?region=domestic#list']] },
      ],
    },
  },
  {
    label: 'International',
    to: '/international',
    mega: {
      intro: 'Study abroad with country-by-country guidance, from shortlist to visa.',
      cols: [
        { title: 'Destinations', links: countries.map((c) => [`${c.flag}  ${c.name}`, `/international/${c.id}`]) },
        { title: 'Plan', links: [['All universities abroad', '/international#universities'], ['Visa guidance', '/international#visa'], ['Pre-departure', '/international#pre-departure'], ['Scholarships abroad', '/scholarships?region=international#list']] },
      ],
    },
  },
  { label: 'Career Guidance', to: '/career-guidance' },
  {
    label: 'Find',
    to: '/course-finder',
    mega: {
      intro: 'Search courses and universities, compare them and check your eligibility.',
      cols: [
        { title: 'Search', links: [['Course finder', '/course-finder?view=courses'], ['University finder', '/course-finder?view=universities']] },
        { title: 'Decide', links: [['Compare colleges', '/compare'], ['Eligibility checker', '/eligibility']] },
      ],
    },
  },
  { label: 'Scholarships', to: '/scholarships' },
  { label: 'About', to: '/about' },
  { label: 'Contact', to: '/contact' },
];

export default function Header() {
  const { student, logoutStudent } = useAuth();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const loc = useLocation();
  const nav = useNavigate();

  useEffect(() => setOpen(false), [loc.pathname, loc.search]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className={`site-header ${scrolled ? 'is-scrolled' : ''}`}>
      <div className="utility-bar">
        <div className="container utility-bar__inner">
          <span>{CONTACT.hours}</span>
          <nav aria-label="Utility">
            <a href={`tel:${CONTACT.phone.replace(/\s/g, '')}`}>{CONTACT.phone}</a>
            <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
            <Link to="/blog">Blog</Link>
            <Link to="/faq">FAQ</Link>
          </nav>
        </div>
      </div>

      <div className="container main-nav">
        <BrandLockup />
        <button className="burger" aria-label="Toggle menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
          <span /><span /><span />
        </button>

        <nav className={`nav ${open ? 'is-open' : ''}`} aria-label="Main">
          <ul className="nav__list">
            {MENU.map((m) => (
              <li key={m.label} className={`nav__item ${m.mega ? 'has-mega' : ''}`}>
                <NavLink to={m.to} className="nav__link">{m.label}{m.mega && <span className="caret" aria-hidden>▾</span>}</NavLink>
                {m.mega && (
                  <div className="mega">
                    <div className="container mega__inner">
                      <div className="mega__intro">
                        <span className="eyebrow">{m.label}</span>
                        <p>{m.mega.intro}</p>
                        <Link to={m.to} className="link-arrow">Explore →</Link>
                      </div>
                      {m.mega.cols.map((c) => (
                        <div key={c.title} className="mega__col">
                          <h4>{c.title}</h4>
                          {c.links.map(([t, to]) => <Link key={to + t} to={to}>{t}</Link>)}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ul>
          <div className="nav__actions">
            {student ? (
              <div className="user-chip">
                <Link to="/my-applications" className="user-chip__name" title="My enquiries">
                  <span className="avatar">{student.name?.[0] || 'S'}</span>
                  <span>{student.name?.split(' ')[0]}</span>
                </Link>
                <button className="btn btn--ghost btn--sm" onClick={() => { logoutStudent(); nav('/'); }}>Log out</button>
              </div>
            ) : (
              <Link to="/register" className="btn btn--ghost btn--sm">Register</Link>
            )}
            <Link to="/career-guidance" className="btn btn--gold btn--sm">Free Career Guidance</Link>
          </div>
        </nav>
      </div>
    </header>
  );
}

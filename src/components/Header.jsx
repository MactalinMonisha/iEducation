import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { BrandLockup } from './Brand';
import { useAuth } from '../context/AuthContext';
import { CONTACT } from '../data/content';
import { countries } from '../data/international';

const MENU = [
  {
    label: 'Domestic',
    to: '/domestic',
    mega: {
      intro: 'Admissions to leading universities and colleges across India.',
      cols: [
        { title: 'Explore', links: [['Universities in India', '/domestic'], ['Undergraduate programmes', '/course-finder?region=domestic&level=UG'], ['Postgraduate programmes', '/course-finder?region=domestic&level=PG']] },
        { title: 'Plan', links: [['Eligibility checker', '/eligibility'], ['Scholarships in India', '/scholarships?region=domestic'], ['Admission notifications', '/blog']] },
      ],
    },
  },
  {
    label: 'International',
    to: '/international',
    mega: {
      intro: 'Study abroad with country-wise guidance, from shortlist to visa.',
      cols: [
        { title: 'Destinations', links: countries.slice(0, 6).map((c) => [`${c.flag}  ${c.name}`, `/international/${c.id}`]) },
        { title: 'Plan', links: [['All universities abroad', '/international#universities'], ['Visa & pre-departure', '/international#visa'], ['Scholarships abroad', '/scholarships?region=international']] },
      ],
    },
  },
  {
    label: 'Tools',
    to: '/course-finder',
    mega: {
      intro: 'Smart tools to find, compare and qualify for the right programme.',
      cols: [
        { title: 'Discover', links: [['Course finder', '/course-finder'], ['Compare colleges', '/compare'], ['Eligibility checker', '/eligibility']] },
        { title: 'Your journey', links: [['My applications', '/my-applications'], ['Book counselling', '/counselling'], ['Scholarships', '/scholarships']] },
      ],
    },
  },
  { label: 'Blog', to: '/blog' },
  { label: 'FAQ', to: '/faq' },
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
            <Link to="/study-abroad">Study Abroad 2027</Link>
            <Link to="/admin">Staff login</Link>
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
                        <Link to={m.to} className="link-arrow">Explore {m.label.toLowerCase()} →</Link>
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
                <Link to="/my-applications" className="user-chip__name" title="My applications">
                  <span className="avatar">{student.name?.[0] || 'S'}</span>
                  <span>{student.name?.split(' ')[0]}</span>
                </Link>
                <button className="btn btn--ghost btn--sm" onClick={() => { logoutStudent(); nav('/'); }}>Log out</button>
              </div>
            ) : (
              <Link to="/login" className="btn btn--ghost btn--sm">Log in</Link>
            )}
            <Link to="/counselling" className="btn btn--gold btn--sm">Free Counselling</Link>
          </div>
        </nav>
      </div>
    </header>
  );
}

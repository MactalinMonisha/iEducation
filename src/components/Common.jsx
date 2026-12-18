import { useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { allUniversities } from '../data';

export function RequireStudent({ children }) {
  const { student } = useAuth();
  const loc = useLocation();
  if (!student) return <Navigate to="/login" replace state={{ from: loc.pathname + loc.search + loc.hash }} />;
  return children;
}

export function RequireAdmin({ children }) {
  const { admin } = useAuth();
  if (!admin) return <Navigate to="/admin/login" replace />;
  return children;
}

export function PageHero({ eyebrow, title, intro, children, tone = 'navy' }) {
  return (
    <section className={`page-hero page-hero--${tone}`}>
      <div className="container">
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h1>{title}</h1>
        {intro && <p className="page-hero__intro">{intro}</p>}
        {children}
      </div>
    </section>
  );
}

export function Monogram({ name, size = 56 }) {
  // Prefer a known acronym (IIT, VIT, BITS, NUS…), otherwise initials of significant words.
  const short = allUniversities.find((u) => u.name === name)?.short || '';
  const acronym = short.split(/\s+/).find((w) => /^[A-Z]{2,5}$/.test(w));
  const letters = acronym || name.replace(/^(The\s+)?(University of\s+)?/i, '').replace(/\b(of|and|the|for)\b/gi, '').split(/\s+/).filter((w) => /^[A-Z]/.test(w)).slice(0, 2).map((w) => w[0]).join('');
  return <span className="monogram" style={{ width: size, height: size, fontSize: size * (letters.length > 3 ? 0.28 : 0.38) }}>{letters}</span>;
}

export function Accordion({ items }) {
  const [open, setOpen] = useState(0);
  return (
    <div className="accordion">
      {items.map((it, i) => (
        <div key={it.q} className={`acc-item ${open === i ? 'is-open' : ''}`}>
          <button className="acc-q" aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}>
            <span>{it.q}</span><span className="acc-icon" aria-hidden>{open === i ? '−' : '+'}</span>
          </button>
          {open === i && <div className="acc-a">{it.a}</div>}
        </div>
      ))}
    </div>
  );
}

// The enquiry form lives in its own module; re-exported here for existing imports.
export { EnquiryForm } from './EnquiryForm';

export function SectionHead({ eyebrow, title, intro, align = 'left', action }) {
  return (
    <div className={`section-head section-head--${align}`}>
      <div>
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h2>{title}</h2>
        {intro && <p>{intro}</p>}
      </div>
      {action}
    </div>
  );
}

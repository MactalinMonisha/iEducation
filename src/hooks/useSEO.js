import { useEffect } from 'react';

// Sets per-page <title>, meta description and canonical URL for SEO.
export default function useSEO(title, description) {
  useEffect(() => {
    document.title = title ? `${title} | iEducation` : 'iEducation | Domestic & International Admissions Consultancy';
    if (description) {
      let m = document.querySelector('meta[name="description"]');
      if (!m) { m = document.createElement('meta'); m.name = 'description'; document.head.appendChild(m); }
      m.content = description;
      document.querySelector('meta[property="og:title"]')?.setAttribute('content', document.title);
      document.querySelector('meta[property="og:description"]')?.setAttribute('content', description);
    }
    const c = document.querySelector('link[rel="canonical"]');
    if (c) c.href = `https://www.ieducation.in${window.location.pathname}`;
  }, [title, description]);
}

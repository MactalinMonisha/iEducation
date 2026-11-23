import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import useSEO from '../hooks/useSEO';
import { PageHero, EnquiryForm } from '../components/Common';
import { blogPosts } from '../data/content';
import { fmtDate } from '../utils';
import NotFound from './NotFound';

const CATS = ['All', ...new Set(blogPosts.map((p) => p.category))];

export function BlogList() {
  useSEO('Blog – Admission News & Study Abroad Guides', 'Education updates, admission notifications, entrance exam news, visa updates and study-abroad guides from iEducation.');
  const [cat, setCat] = useState('All');
  const posts = blogPosts.filter((p) => cat === 'All' || p.category === cat);
  return (
    <>
      <PageHero eyebrow="Insights" title="News, notifications & guides" intro="Admission notifications, entrance exam updates, visa changes and expert study-abroad advice." />
      <section className="section">
        <div className="container">
          <div className="seg">{CATS.map((c) => <button key={c} className={cat === c ? 'is-active' : ''} onClick={() => setCat(c)}>{c}</button>)}</div>
          <div className="blog-grid">
            {posts.map((p) => (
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
    </>
  );
}

export function BlogPost() {
  const { slug } = useParams();
  const p = blogPosts.find((x) => x.slug === slug);
  useSEO(p?.title || 'Article', p?.excerpt);
  if (!p) return <NotFound />;
  const related = blogPosts.filter((x) => x.slug !== slug).slice(0, 3);
  return (
    <>
      <article>
        <header className="page-hero page-hero--navy">
          <div className="container narrow">
            <nav className="crumbs"><Link to="/blog">Blog</Link> / <span>{p.category}</span></nav>
            <h1>{p.title}</h1>
            <p className="page-hero__intro">{fmtDate(p.date)} · {p.readTime} read</p>
          </div>
        </header>
        <section className="section">
          <div className="container article-grid">
            <div className="article">
              <p className="lead">{p.excerpt}</p>
              {p.body.map((para, i) => <p key={i}>{para}</p>)}
            </div>
            <aside><EnquiryForm title="Questions? Ask an expert" compact type="blog-enquiry" /></aside>
          </div>
        </section>
      </article>
      <section className="section section--cream">
        <div className="container">
          <h2>Related reading</h2>
          <div className="blog-grid">
            {related.map((r) => <Link key={r.slug} to={`/blog/${r.slug}`} className="blog-card"><span className="eyebrow">{r.category}</span><h3>{r.title}</h3><p>{r.excerpt}</p></Link>)}
          </div>
        </div>
      </section>
    </>
  );
}

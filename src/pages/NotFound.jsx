import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <section className="section">
      <div className="container narrow center">
        <span className="eyebrow">404</span>
        <h1 className="display">Page not found</h1>
        <p>The page you’re looking for doesn’t exist or has moved.</p>
        <Link to="/" className="btn btn--navy">Back to home</Link>
      </div>
    </section>
  );
}

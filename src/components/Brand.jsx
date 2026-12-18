import { Link } from 'react-router-dom';

const LOGO = `${import.meta.env.BASE_URL}images/ieducation-logo.jpg`;
const SRC_W = 1366;
const SRC_H = 768;

// Shows a rectangular region of the logo image at a given display height.
function Crop({ x, y, w, h, height, className = '', alt }) {
  const s = height / h;
  return (
    <span
      role="img"
      aria-label={alt}
      className={`crop ${className}`}
      style={{
        width: Math.round(w * s),
        height,
        backgroundImage: `url(${LOGO})`,
        backgroundSize: `${SRC_W * s}px ${SRC_H * s}px`,
        backgroundPosition: `${-x * s}px ${-y * s}px`,
      }}
    />
  );
}

export function BrandEmblem({ height = 46 }) {
  return <Crop x={330} y={40} w={705} h={350} height={height} alt="iEducation emblem" />;
}

// The original logo artwork (emblem, wordmark and tagline), shown unaltered — only the
// empty margins and the service row beneath it are trimmed so it fits the header.
export function BrandLockup({ light = false, height = 68 }) {
  return (
    <Link to="/" className={`brand ${light ? 'brand--light' : ''}`} aria-label="iEducation home">
      <Crop x={190} y={36} w={990} h={548} height={height} alt="iEducation – Explore, Learn, Achieve" />
    </Link>
  );
}

export function FullLogo({ className = '' }) {
  return <img src={LOGO} alt="iEducation – Explore, Learn, Achieve. Your Gateway to Global Education" className={`full-logo ${className}`} />;
}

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

export function BrandLockup({ light = false }) {
  return (
    <Link to="/" className={`brand ${light ? 'brand--light' : ''}`} aria-label="iEducation home">
      <BrandEmblem height={42} />
      <span className="brand__text">
        <span className="brand__name"><b>i</b>Education</span>
        <span className="brand__tag">Explore · Learn · Achieve</span>
      </span>
    </Link>
  );
}

export function FullLogo({ className = '' }) {
  return <img src={LOGO} alt="iEducation – Explore, Learn, Achieve. Your Gateway to Global Education" className={`full-logo ${className}`} />;
}

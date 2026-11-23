import { Link } from 'react-router-dom';
import { Monogram } from './Common';
import useCompare from '../hooks/useCompare';
import { feeRange } from '../data';
import { inr } from '../utils';

export default function UniCard({ u }) {
  const { has, toggle } = useCompare();
  const [lo, hi] = feeRange(u);
  return (
    <article className="uni-row">
      <Monogram name={u.name} size={64} />
      <div className="uni-row__body">
        <div className="uni-row__head">
          <h3><Link to={u.path}>{u.name}</Link></h3>
          <span className={`tag tag--${u.region}`}>{u.region === 'domestic' ? u.type : `${u.flag} ${u.countryName}`}</span>
        </div>
        <p className="muted">{u.location} · {u.ranking}</p>
        <p>{u.about}</p>
        <dl className="facts">
          <div><dt>Programmes</dt><dd>{u.programs.length}</dd></div>
          <div><dt>Tuition / year</dt><dd>{inr(lo)}{hi !== lo && ` – ${inr(hi)}`}</dd></div>
          <div><dt>Admission via</dt><dd>{(u.entrance || []).slice(0, 2).join(', ')}</dd></div>
          <div><dt>Deadline</dt><dd>{u.deadline}</dd></div>
        </dl>
      </div>
      <div className="uni-row__actions">
        <Link to={u.path} className="btn btn--navy btn--sm">View profile</Link>
        <button className={`btn btn--sm ${has(u.id) ? 'btn--gold' : 'btn--ghost'}`} onClick={() => toggle(u.id)} aria-pressed={has(u.id)}>
          {has(u.id) ? '✓ Comparing' : '+ Compare'}
        </button>
      </div>
    </article>
  );
}

export function CompareBar() {
  const { ids, clear } = useCompare();
  if (!ids.length) return null;
  return (
    <div className="compare-bar">
      <span><b>{ids.length}</b> of 3 selected for comparison</span>
      <div>
        <button className="linklike light" onClick={clear}>Clear</button>
        <Link to="/compare" className="btn btn--gold btn--sm">Compare now</Link>
      </div>
    </div>
  );
}

import { useMemo, useState } from 'react';
import useDB from '../../hooks/useDB';
import { BarList, countBy, counsellorName, countryName, Kpi, downloadCSV } from './shared';
import { LEAD_STATUSES } from '../../services/api';
import { counsellors } from '../../data/content';

const RANGES = [['7', 'Last 7 days'], ['30', 'Last 30 days'], ['90', 'Last 90 days'], ['all', 'All time']];

export default function Reports() {
  const db = useDB();
  const [range, setRange] = useState('30');
  const [region, setRegion] = useState('');

  const leads = useMemo(() => {
    const from = range === 'all' ? 0 : Date.now() - Number(range) * 86400000;
    return db.leads.filter((l) => l.type !== 'newsletter' && new Date(l.createdAt).getTime() >= from && (!region || l.region === region));
  }, [db, range, region]);

  const days = range === 'all' ? 30 : Math.min(Number(range), 30);
  const daily = Array.from({ length: days }, (_, i) => {
    const d = new Date(Date.now() - (days - 1 - i) * 86400000).toISOString().slice(0, 10);
    return [d, leads.filter((l) => l.createdAt.slice(0, 10) === d).length];
  });
  const maxDaily = Math.max(1, ...daily.map(([, v]) => v));

  const funnel = LEAD_STATUSES.filter((s) => !s.startsWith('Closed')).map((s, i, arr) => [s, leads.filter((l) => arr.indexOf(l.status) >= i).length]);
  const perCounsellor = counsellors.map((c) => {
    const mine = leads.filter((l) => l.counsellorId === c.id);
    return { name: c.name, total: mine.length, contacted: mine.filter((l) => l.status !== 'New').length, enrolled: mine.filter((l) => l.status === 'Enrolled').length, openFollowUps: mine.reduce((n, l) => n + l.followUps.filter((f) => !f.done).length, 0) };
  });

  return (
    <>
      <div className="admin__title-row">
        <h1 className="admin__title">Reports & analytics</h1>
        <div className="btn-row">
          <select value={region} onChange={(e) => setRegion(e.target.value)} aria-label="Region"><option value="">All regions</option><option value="domestic">Domestic</option><option value="international">International</option></select>
          <select value={range} onChange={(e) => setRange(e.target.value)} aria-label="Date range">{RANGES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
          <button className="btn btn--ghost btn--sm" onClick={() => downloadCSV('ieducation-counsellor-report.csv', perCounsellor)}>Export</button>
        </div>
      </div>

      <div className="kpis">
        <Kpi label="Leads in period" value={leads.length} />
        <Kpi label="Contacted" value={leads.filter((l) => l.status !== 'New').length} />
        <Kpi label="Applications" value={leads.filter((l) => ['Application Submitted', 'Offer Received', 'Visa Processing', 'Enrolled'].includes(l.status)).length} />
        <Kpi label="Enrolled" value={leads.filter((l) => l.status === 'Enrolled').length} />
        <Kpi label="From paid ads" value={leads.filter((l) => /Ads/.test(l.source)).length} />
      </div>

      <div className="card chart">
        <h3>Leads per day</h3>
        <div className="spark" role="img" aria-label="Daily leads chart">
          {daily.map(([d, v]) => <span key={d} className="spark__bar" style={{ height: `${(v / maxDaily) * 100}%` }} title={`${d}: ${v}`} />)}
        </div>
        <div className="spark__axis"><span>{daily[0]?.[0]}</span><span>{daily[daily.length - 1]?.[0]}</span></div>
      </div>

      <div className="admin-grid">
        <BarList title="Pipeline funnel" data={funnel} limit={10} />
        <BarList title="Lead source" data={countBy(leads, (l) => l.source)} />
        <BarList title="Interest by country" data={countBy(leads, (l) => (l.region === 'domestic' ? 'India' : countryName(l.country) || 'Undecided'))} />
        <BarList title="Interest by university" data={countBy(leads, (l) => l.university)} />
        <BarList title="Interest by course" data={countBy(leads, (l) => l.course)} />
        <BarList title="Enquiry type" data={countBy(leads, (l) => l.type)} />
        <BarList title="Campaigns (UTM)" data={countBy(leads, (l) => l.attribution?.utm_campaign)} />
        <BarList title="Leads by counsellor" data={countBy(leads, (l) => counsellorName(l.counsellorId))} />
      </div>

      <div className="card table-wrap">
        <h3>Counsellor performance</h3>
        <table className="table table--compact">
          <thead><tr><th>Counsellor</th><th>Leads</th><th>Contacted</th><th>Enrolled</th><th>Conversion</th><th>Open follow-ups</th></tr></thead>
          <tbody>{perCounsellor.map((c) => <tr key={c.name}><td>{c.name}</td><td>{c.total}</td><td>{c.contacted}</td><td>{c.enrolled}</td><td>{c.total ? `${Math.round((c.enrolled / c.total) * 100)}%` : '—'}</td><td>{c.openFollowUps}</td></tr>)}</tbody>
        </table>
      </div>
    </>
  );
}

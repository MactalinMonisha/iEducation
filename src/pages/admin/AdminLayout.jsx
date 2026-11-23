import { useState } from 'react';
import { NavLink, Outlet, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { BrandEmblem } from '../../components/Brand';
import useDB from '../../hooks/useDB';
import { resetDemo, clearAll } from '../../services/api';

export default function AdminLayout() {
  const { admin, logoutAdmin } = useAuth();
  const db = useDB();
  const [menu, setMenu] = useState(false);
  const newLeads = db.leads.filter((l) => l.status === 'New').length;

  return (
    <div className="admin">
      <aside className={`admin__side ${menu ? 'is-open' : ''}`}>
        <Link to="/admin" className="admin__brand"><BrandEmblem height={34} /><span><b>i</b>Education <small>CRM</small></span></Link>
        <nav onClick={() => setMenu(false)}>
          <NavLink end to="/admin">Overview</NavLink>
          <NavLink to="/admin/leads">Leads & enquiries {newLeads > 0 && <span className="count">{newLeads}</span>}</NavLink>
          <NavLink to="/admin/students">Registered students</NavLink>
          <NavLink to="/admin/appointments">Appointments</NavLink>
          <NavLink to="/admin/reports">Reports & analytics</NavLink>
        </nav>
        <div className="admin__side-foot">
          <button className="linklike light small" onClick={() => { if (confirm('Reset to demo data? This replaces all locally stored records.')) resetDemo(); }}>Reset demo data</button>
          <button className="linklike light small" onClick={() => { if (confirm('Delete ALL locally stored records?')) clearAll(); }}>Clear all data</button>
          <Link to="/" className="small">← View website</Link>
        </div>
      </aside>
      <div className="admin__main">
        <header className="admin__top">
          <button className="burger burger--dark" aria-label="Menu" onClick={() => setMenu((m) => !m)}><span /><span /><span /></button>
          <span className="muted small">Signed in as <b>{admin.email}</b></span>
          <button className="btn btn--ghost btn--sm" onClick={logoutAdmin}>Log out</button>
        </header>
        <div className="admin__content"><Outlet /></div>
      </div>
    </div>
  );
}

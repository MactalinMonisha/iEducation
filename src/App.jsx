import { useEffect } from 'react';
import { Routes, Route, useLocation, Outlet } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import { RequireStudent, RequireAdmin } from './components/Common';
import { trackPageView } from './services/analytics';
import { ADMIN_ENABLED } from './context/AuthContext';

import Home from './pages/Home';
import Auth from './pages/Auth';
import Domestic from './pages/Domestic';
import DomesticDetail from './pages/DomesticDetail';
import International from './pages/International';
import CountryPage from './pages/CountryPage';
import IntlUniversity from './pages/IntlUniversity';
import CourseFinder from './pages/CourseFinder';
import CoursePage from './pages/CoursePage';
import Compare from './pages/Compare';
import Eligibility from './pages/Eligibility';
import Scholarships from './pages/Scholarships';
import CareerGuidance from './pages/CareerGuidance';
import About from './pages/About';
import MyApplications from './pages/MyApplications';
import Counselling from './pages/Counselling';
import { BlogList, BlogPost } from './pages/Blog';
import Faq from './pages/Faq';
import Contact from './pages/Contact';
import Landing from './pages/Landing';
import NotFound from './pages/NotFound';
import AdminLogin from './pages/admin/AdminLogin';
import AdminLayout from './pages/admin/AdminLayout';
import Overview from './pages/admin/Overview';
import Leads from './pages/admin/Leads';
import Students from './pages/admin/Students';
import Appointments from './pages/admin/Appointments';
import Reports from './pages/admin/Reports';

function SiteLayout() {
  return (
    <>
      <a href="#main" className="skip-link">Skip to content</a>
      <Header />
      <main id="main"><Outlet /></main>
      <Footer />
    </>
  );
}

export default function App() {
  const { pathname, search, hash } = useLocation();
  useEffect(() => {
    if (!hash) window.scrollTo(0, 0);
    else setTimeout(() => document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth' }), 60);
    trackPageView(pathname + search);
  }, [pathname, search, hash]);

  return (
    <Routes>
      <Route element={<SiteLayout />}>
        {/* All content is public so students can browse freely and Google can index it. */}
        <Route path="/" element={<Home />} />
        <Route path="/domestic" element={<Domestic />} />
        <Route path="/domestic/:id" element={<DomesticDetail />} />
        <Route path="/international" element={<International />} />
        <Route path="/international/university/:id" element={<IntlUniversity />} />
        <Route path="/international/:countryId" element={<CountryPage />} />
        <Route path="/career-guidance" element={<CareerGuidance />} />
        <Route path="/course-finder" element={<CourseFinder />} />
        <Route path="/course/:key" element={<CoursePage />} />
        <Route path="/compare" element={<Compare />} />
        <Route path="/eligibility" element={<Eligibility />} />
        <Route path="/scholarships" element={<Scholarships />} />
        <Route path="/counselling" element={<Counselling />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/blog" element={<BlogList />} />
        <Route path="/blog/:slug" element={<BlogPost />} />
        <Route path="/faq" element={<Faq />} />
        <Route path="/study-abroad" element={<Landing variant="international" />} />
        <Route path="/admissions-india" element={<Landing variant="domestic" />} />
        <Route path="/register" element={<Auth initialMode="register" />} />
        <Route path="/login" element={<Auth initialMode="login" />} />

        {/* Phase 2 foundation: the student dashboard needs a login. */}
        <Route path="/my-applications" element={<RequireStudent><MyApplications /></RequireStudent>} />
        <Route path="*" element={<NotFound />} />
      </Route>

      {/* Demo admin: available only in local development until secure server-side login exists. */}
      {ADMIN_ENABLED && <Route path="/admin/login" element={<AdminLogin />} />}
      {ADMIN_ENABLED && (
        <Route path="/admin" element={<RequireAdmin><AdminLayout /></RequireAdmin>}>
          <Route index element={<Overview />} />
          <Route path="leads" element={<Leads />} />
          <Route path="students" element={<Students />} />
          <Route path="appointments" element={<Appointments />} />
          <Route path="reports" element={<Reports />} />
        </Route>
      )}
    </Routes>
  );
}

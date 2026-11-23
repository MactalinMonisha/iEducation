import { useEffect } from 'react';
import { Routes, Route, useLocation, Outlet } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import { RequireStudent, RequireAdmin } from './components/Common';
import { trackPageView } from './services/analytics';

import Home from './pages/Home';
import Auth from './pages/Auth';
import Domestic from './pages/Domestic';
import DomesticDetail from './pages/DomesticDetail';
import International from './pages/International';
import CountryPage from './pages/CountryPage';
import IntlUniversity from './pages/IntlUniversity';
import CourseFinder from './pages/CourseFinder';
import Compare from './pages/Compare';
import Eligibility from './pages/Eligibility';
import Scholarships from './pages/Scholarships';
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
      <Header />
      <main id="main"><Outlet /></main>
      <Footer />
    </>
  );
}

const gated = (el) => <RequireStudent>{el}</RequireStudent>;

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
        {/* Public pages – indexable for SEO & ad landing */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Auth />} />
        <Route path="/register" element={<Auth initialMode="register" />} />
        <Route path="/blog" element={<BlogList />} />
        <Route path="/blog/:slug" element={<BlogPost />} />
        <Route path="/faq" element={<Faq />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/study-abroad" element={<Landing variant="international" />} />
        <Route path="/admissions-india" element={<Landing variant="domestic" />} />

        {/* Main content – requires student registration / login */}
        <Route path="/domestic" element={gated(<Domestic />)} />
        <Route path="/domestic/:id" element={gated(<DomesticDetail />)} />
        <Route path="/international" element={gated(<International />)} />
        <Route path="/international/university/:id" element={gated(<IntlUniversity />)} />
        <Route path="/international/:countryId" element={gated(<CountryPage />)} />
        <Route path="/course-finder" element={gated(<CourseFinder />)} />
        <Route path="/compare" element={gated(<Compare />)} />
        <Route path="/eligibility" element={gated(<Eligibility />)} />
        <Route path="/scholarships" element={gated(<Scholarships />)} />
        <Route path="/my-applications" element={gated(<MyApplications />)} />
        <Route path="/counselling" element={gated(<Counselling />)} />
        <Route path="*" element={<NotFound />} />
      </Route>

      <Route path="/admin/login" element={<AdminLogin />} />
      <Route path="/admin" element={<RequireAdmin><AdminLayout /></RequireAdmin>}>
        <Route index element={<Overview />} />
        <Route path="leads" element={<Leads />} />
        <Route path="students" element={<Students />} />
        <Route path="appointments" element={<Appointments />} />
        <Route path="reports" element={<Reports />} />
      </Route>
    </Routes>
  );
}

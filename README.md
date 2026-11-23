# iEducation – Education Consultancy Website

React 18 + Vite site for domestic & international admissions, with student registration (OTP + Google), course tools and an admin CRM.

## Run

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build in dist/
```

Copy `.env.example` to `.env` to enable integrations (all optional – the site runs in demo mode without them).

## What's included

| Area | Routes |
|---|---|
| Public (SEO / ad landing) | `/`, `/blog`, `/blog/:slug`, `/faq`, `/contact`, `/study-abroad`, `/admissions-india`, `/login`, `/register` |
| Login required | `/domestic`, `/domestic/:id`, `/international`, `/international/:country`, `/international/university/:id`, `/course-finder`, `/compare`, `/eligibility`, `/scholarships`, `/counselling`, `/my-applications` |
| Admin CRM | `/admin` (overview), `/admin/leads`, `/admin/students`, `/admin/appointments`, `/admin/reports` |

Demo admin login: `admin@ieducation.in` / `admin123`.

## Content

Edit university, course, country, scholarship, blog and FAQ data in `src/data/`. Fees, rankings and deadlines are indicative placeholders – verify before launch.

## Going live – backend required

The front end stores data in the browser's `localStorage` so everything can be demonstrated without a server. For production, build an API and swap the functions in `src/services/api.js` (signatures are the contract):

- **OTP SMS** – `POST /auth/otp/send` and `/auth/otp/verify` (already wired when `VITE_API_BASE` is set). Use MSG91, Twilio, or similar; DLT-registered template required in India.
- **Google Sign-In** – set `VITE_GOOGLE_CLIENT_ID`; verify the ID token on the server.
- **Leads, students, appointments** – persist in a database (e.g. PostgreSQL/Firebase) instead of `localStorage`.
- **Admin auth** – replace the demo credentials in `src/context/AuthContext.jsx` with server-side auth & roles (admin / counsellor).
- **WhatsApp & email** – the CRM currently opens WhatsApp (`wa.me`) and mail links pre-filled with templates. For automated sending, connect WhatsApp Business API (Meta Cloud API / Interakt / Gupshup) and a transactional email service (SES / SendGrid).

## Marketing & SEO

- GA4 (`VITE_GA_ID`), Google Ads conversion (`VITE_GOOGLE_ADS_ID`, `VITE_GOOGLE_ADS_LEAD_LABEL`), Meta Pixel (`VITE_META_PIXEL_ID`).
- Events fired: `page_view`, `sign_up`, `login`, `generate_lead` (+ Ads conversion / Pixel `Lead`), `book_appointment` (Pixel `Schedule`), `eligibility_check`.
- UTM parameters and `gclid` / `fbclid` are captured on landing and attached to every lead (visible in the CRM and Reports → Campaigns).
- Per-page titles/descriptions/canonical, Open Graph, Organization + FAQPage JSON-LD, `robots.txt`, `sitemap.xml`. Replace the Search Console token in `index.html` and the domain `www.ieducation.in` if different.
- For best indexing, deploy with SPA fallback (all routes → `index.html`) or pre-render public pages (e.g. `vite-plugin-ssr` / Next.js migration) later.

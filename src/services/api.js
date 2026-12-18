// Data service layer.
// When VITE_API_BASE is set, OTP requests go to your backend. Everything else is
// stored in localStorage so the full site (including the admin dashboard) works
// as a demo out of the box. Replace the `db` helpers with fetch calls to your
// API when the backend is ready — the function signatures are the contract.

import { counsellors, CONTACT } from '../data/content';
import { countryById } from '../data/international';

const API_BASE = import.meta.env.VITE_API_BASE || '';
const KEY = 'ieducation_db_v1';

export const LEAD_STATUSES = ['New', 'Contacted', 'Counselling Scheduled', 'Application Submitted', 'Offer Received', 'Visa Processing', 'Enrolled', 'Closed – Lost'];
export const APP_STAGES = ['Not started', 'Documents pending', 'Submitted', 'Under review', 'Offer received', 'Accepted', 'Visa filed', 'Visa approved', 'Enrolled'];

const uid = (p = '') => p + Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
const now = () => new Date().toISOString();

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* ignore */ }
  const fresh = seed();
  save(fresh);
  return fresh;
}
function save(db) {
  try { localStorage.setItem(KEY, JSON.stringify(db)); } catch { /* ignore */ }
}
function mutate(fn) {
  const db = load();
  const result = fn(db);
  save(db);
  window.dispatchEvent(new Event('ieducation-db'));
  return result;
}
export const getDB = () => load();

// ---------- Attribution (UTM / ad click IDs) ----------
export function captureAttribution() {
  try {
    const p = new URLSearchParams(window.location.search);
    const keys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid', 'fbclid'];
    const found = Object.fromEntries(keys.filter((k) => p.get(k)).map((k) => [k, p.get(k)]));
    if (Object.keys(found).length) sessionStorage.setItem('ie_attr', JSON.stringify({ ...found, landing: window.location.pathname }));
  } catch { /* ignore */ }
}
export function getAttribution() {
  try { return JSON.parse(sessionStorage.getItem('ie_attr')) || null; } catch { return null; }
}
function sourceLabel(attr) {
  if (!attr) return 'Website';
  if (attr.gclid || attr.utm_source === 'google') return 'Google Ads';
  if (attr.fbclid || ['facebook', 'instagram', 'meta'].includes(attr.utm_source)) return 'Meta Ads';
  return attr.utm_source ? `Campaign: ${attr.utm_source}` : 'Website';
}

// ---------- OTP ----------
export async function sendOtp(phone) {
  if (API_BASE) {
    const r = await fetch(`${API_BASE}/auth/otp/send`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ phone }) });
    if (!r.ok) throw new Error('Could not send OTP. Please try again.');
    return { demoCode: null };
  }
  const code = String(Math.floor(100000 + Math.random() * 900000));
  sessionStorage.setItem('ie_otp', JSON.stringify({ phone, code, exp: Date.now() + 5 * 60 * 1000 }));
  return { demoCode: code };
}
export async function verifyOtp(phone, code) {
  if (API_BASE) {
    const r = await fetch(`${API_BASE}/auth/otp/verify`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ phone, code }) });
    if (!r.ok) throw new Error('Invalid or expired OTP.');
    return true;
  }
  const rec = JSON.parse(sessionStorage.getItem('ie_otp') || 'null');
  if (!rec || rec.phone !== phone) throw new Error('Please request an OTP first.');
  if (Date.now() > rec.exp) throw new Error('OTP expired. Please request a new one.');
  if (rec.code !== code.trim()) throw new Error('Incorrect OTP. Please check and try again.');
  sessionStorage.removeItem('ie_otp');
  return true;
}

// ---------- Students ----------
export function findStudent({ email, phone }) {
  const db = load();
  return db.students.find((s) => (email && s.email.toLowerCase() === email.toLowerCase()) || (phone && s.phone === phone)) || null;
}
export function upsertStudent(data) {
  return mutate((db) => {
    let s = db.students.find((x) => x.email.toLowerCase() === data.email.toLowerCase() || (data.phone && x.phone === data.phone));
    if (s) {
      Object.assign(s, { ...data, lastLogin: now() });
    } else {
      s = { id: uid('stu_'), createdAt: now(), lastLogin: now(), source: sourceLabel(getAttribution()), attribution: getAttribution(), ...data };
      db.students.unshift(s);
    }
    return s;
  });
}

// ---------- Leads / enquiries / applications ----------
export function createLead(input) {
  return mutate((db) => {
    const attr = getAttribution();
    const lead = {
      id: uid('ld_'),
      status: 'New',
      appStage: input.type === 'application' ? 'Submitted' : 'Not started',
      counsellorId: autoAssign(db, input.region),
      followUps: [],
      notes: [],
      source: sourceLabel(attr),
      attribution: attr,
      createdAt: now(),
      updatedAt: now(),
      ...input,
    };
    db.leads.unshift(lead);
    return lead;
  });
}
function autoAssign(db, region) {
  // round-robin within the matching team
  const pool = counsellors.filter((c) => (region === 'domestic' ? c.focus.startsWith('Domestic') : c.focus.startsWith('International')));
  const counts = pool.map((c) => db.leads.filter((l) => l.counsellorId === c.id).length);
  return pool[counts.indexOf(Math.min(...counts))]?.id || null;
}
// ---------- Delivering enquiries to iEducation ----------
// Interim delivery until the secure database is live: the enquiry opens in WhatsApp,
// addressed to iEducation's number, for the student to send.
const PREF_LABEL = { domestic: 'Admission in India', international: 'Study abroad', undecided: 'Not sure yet' };
export function enquiryText(l) {
  const lines = [
    `New iEducation enquiry (ref ${l.id.toUpperCase()})`,
    `Type: ${l.type}`,
    `Name: ${l.name}`,
    `Mobile: ${l.phone}`,
    `Email: ${l.email}`,
    l.educationLevel && `Education level: ${l.educationLevel}`,
    l.course && `Interested course: ${l.course}`,
    `Preference: ${PREF_LABEL[l.region] || l.region}`,
    l.country && `Country: ${countryById[l.country]?.name || l.country}`,
    l.university && `University: ${l.university}`,
    ...(l.details ? Object.entries(l.details).filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`) : []),
    l.message && `Message: ${l.message}`,
    `Updates by WhatsApp: ${l.consent?.whatsapp ? 'yes' : 'no'} · Email: ${l.consent?.email ? 'yes' : 'no'}`,
  ];
  return lines.filter(Boolean).join('\n');
}
export function enquiryWhatsAppLink(l) {
  return `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(enquiryText(l))}`;
}
export function sendToIEducation(l) {
  // Called inside the submit handler (a user action), so the browser allows the new tab.
  try { window.open(enquiryWhatsAppLink(l), '_blank', 'noopener'); } catch { /* ignore */ }
}

export function updateLead(id, patch) {
  return mutate((db) => {
    const l = db.leads.find((x) => x.id === id);
    if (l) Object.assign(l, patch, { updatedAt: now() });
    return l;
  });
}
export function addFollowUp(id, { date, note }) {
  return mutate((db) => {
    const l = db.leads.find((x) => x.id === id);
    if (l) { l.followUps.unshift({ id: uid('fu_'), date, note, done: false, createdAt: now() }); l.updatedAt = now(); }
    return l;
  });
}
export function toggleFollowUp(leadId, fuId) {
  return mutate((db) => {
    const f = db.leads.find((x) => x.id === leadId)?.followUps.find((x) => x.id === fuId);
    if (f) f.done = !f.done;
  });
}
export function addNote(id, text, author = 'Admin') {
  return mutate((db) => {
    const l = db.leads.find((x) => x.id === id);
    if (l) { l.notes.unshift({ id: uid('n_'), text, author, at: now() }); l.updatedAt = now(); }
  });
}
export function leadsForStudent(studentId, email) {
  return load().leads.filter((l) => l.studentId === studentId || (email && l.email?.toLowerCase() === email.toLowerCase()));
}

// ---------- Appointments ----------
export function bookAppointment(input) {
  const appt = mutate((db) => {
    const a = { id: uid('ap_'), status: 'Scheduled', createdAt: now(), ...input };
    db.appointments.unshift(a);
    return a;
  });
  createLead({ ...input.lead, type: 'counselling', message: `Counselling booked: ${input.date} ${input.slot} (${input.mode}). ${input.topic || ''}`, status: 'Counselling Scheduled' });
  return appt;
}
export function bookedSlots(date) {
  return load().appointments.filter((a) => a.date === date && a.status !== 'Cancelled').map((a) => a.slot);
}
export function updateAppointment(id, patch) {
  return mutate((db) => { const a = db.appointments.find((x) => x.id === id); if (a) Object.assign(a, patch); });
}

// ---------- Interest tracking ----------
export function trackInterest(studentId, item) {
  if (!studentId) return;
  mutate((db) => {
    db.interests.unshift({ studentId, at: now(), ...item });
    db.interests = db.interests.slice(0, 2000);
  });
}

// ---------- Demo seed ----------
export function resetDemo() { const d = seed(); save(d); window.dispatchEvent(new Event('ieducation-db')); }
export function clearAll() { const d = { students: [], leads: [], appointments: [], interests: [] }; save(d); window.dispatchEvent(new Event('ieducation-db')); }

function seed() {
  const day = (n) => new Date(Date.now() - n * 86400000).toISOString();
  const futureDay = (n) => new Date(Date.now() + n * 86400000).toISOString().slice(0, 10);
  const people = [
    ['Aarav Kumar', 'aarav.k@gmail.com', '9876500011', 'international', 'uk', 'The University of Manchester', 'MSc Data Science', 'Application Submitted', 'Submitted', 'c1', 'Google Ads'],
    ['Sneha Iyer', 'sneha.iyer@gmail.com', '9876500012', 'international', 'canada', 'University of Toronto', 'MEng Electrical & Computer Engineering', 'Counselling Scheduled', 'Not started', 'c2', 'Meta Ads'],
    ['Mohammed Faiz', 'faiz.m@gmail.com', '9876500013', 'domestic', '', 'Vellore Institute of Technology', 'B.Tech Computer Science (AI & ML)', 'Contacted', 'Documents pending', 'c3', 'Website'],
    ['Lakshmi Narayanan', 'lakshmi.n@gmail.com', '9876500014', 'domestic', '', 'Anna University', 'B.E. Computer Science & Engineering', 'New', 'Not started', 'c3', 'Website'],
    ['Rohan Mehta', 'rohan.mehta@gmail.com', '9876500015', 'international', 'usa', 'Arizona State University', 'MS Computer Science', 'Offer Received', 'Offer received', 'c2', 'Google Ads'],
    ['Fathima Begum', 'fathima.b@gmail.com', '9876500016', 'international', 'germany', 'Technical University of Munich', 'M.Sc. Informatics', 'Visa Processing', 'Visa filed', 'c1', 'Website'],
    ['Vikram Singh', 'vikram.s@gmail.com', '9876500017', 'domestic', '', 'Symbiosis International University', 'MBA', 'Contacted', 'Not started', 'c4', 'Meta Ads'],
    ['Harini Prakash', 'harini.p@gmail.com', '9876500018', 'international', 'australia', 'The University of Melbourne', 'Master of Information Technology', 'Enrolled', 'Enrolled', 'c1', 'Website'],
    ['Joel Thomas', 'joel.t@gmail.com', '9876500019', 'domestic', '', 'Christ University', 'BBA', 'New', 'Not started', 'c4', 'Google Ads'],
    ['Nisha Reddy', 'nisha.r@gmail.com', '9876500020', 'international', 'ireland', 'Trinity College Dublin', 'MSc Finance', 'Closed – Lost', 'Not started', 'c2', 'Website'],
  ];
  const students = people.map((p, i) => ({ id: `stu_demo${i}`, name: p[0], email: p[1], phone: p[2], provider: i % 3 === 0 ? 'google' : 'otp', createdAt: day(i * 2 + 1), lastLogin: day(i), source: p[10], demo: true }));
  const leads = people.map((p, i) => ({
    id: `ld_demo${i}`, studentId: `stu_demo${i}`, name: p[0], email: p[1], phone: p[2], region: p[3], country: p[4], university: p[5], course: p[6],
    type: i % 4 === 0 ? 'application' : 'enquiry', message: 'Interested in admission guidance for the upcoming intake.', status: p[7], appStage: p[8], counsellorId: p[9], source: p[10],
    followUps: i % 2 === 0 ? [{ id: `fu_demo${i}`, date: futureDay((i % 5) - 1), note: 'Call to discuss shortlist and documents', done: false, createdAt: day(i) }] : [],
    notes: [], createdAt: day(i * 2 + 1), updatedAt: day(i), demo: true,
  }));
  const appointments = [
    { id: 'ap_demo1', name: 'Sneha Iyer', email: 'sneha.iyer@gmail.com', phone: '9876500012', date: futureDay(1), slot: '11:00 AM', mode: 'Video call', topic: 'Canada MEng shortlist', status: 'Scheduled', createdAt: day(1), demo: true },
    { id: 'ap_demo2', name: 'Joel Thomas', email: 'joel.t@gmail.com', phone: '9876500019', date: futureDay(2), slot: '4:00 PM', mode: 'In-person', topic: 'BBA options in Bengaluru', status: 'Scheduled', createdAt: day(0), demo: true },
  ];
  return { students, leads, appointments, interests: [] };
}

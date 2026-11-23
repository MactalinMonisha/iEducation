export const inr = (n) =>
  n >= 10000000 ? `₹${(n / 10000000).toFixed(2).replace(/\.00$/, '')} Cr`
  : n >= 100000 ? `₹${(n / 100000).toFixed(2).replace(/\.00$/, '').replace(/(\.\d)0$/, '$1')} L`
  : `₹${n.toLocaleString('en-IN')}`;

export const fmtDate = (iso) => new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
export const fmtDateTime = (iso) => new Date(iso).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
export const initials = (name = '') => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();

export const waLink = (phone, text) => {
  const digits = String(phone || '').replace(/\D/g, '');
  const full = digits.length === 10 ? `91${digits}` : digits;
  return `https://wa.me/${full}?text=${encodeURIComponent(text)}`;
};
export const mailLink = (email, subject, body) => `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

export const isGmail = (email) => /^[a-z0-9._%+-]+@(gmail|googlemail)\.com$/i.test(email.trim());
export const isMobile = (m) => /^[6-9]\d{9}$/.test(m.trim());

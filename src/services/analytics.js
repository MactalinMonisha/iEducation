// Google Analytics 4, Google Ads and Meta Pixel integration.
// Scripts load only when the corresponding VITE_* IDs are set in .env.

const GA_ID = import.meta.env.VITE_GA_ID;
const ADS_ID = import.meta.env.VITE_GOOGLE_ADS_ID;
const ADS_LEAD_LABEL = import.meta.env.VITE_GOOGLE_ADS_LEAD_LABEL;
const PIXEL_ID = import.meta.env.VITE_META_PIXEL_ID;

function loadScript(src) {
  const s = document.createElement('script');
  s.async = true;
  s.src = src;
  document.head.appendChild(s);
}

export function initAnalytics() {
  if (GA_ID || ADS_ID) {
    loadScript(`https://www.googletagmanager.com/gtag/js?id=${GA_ID || ADS_ID}`);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag() { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    if (GA_ID) window.gtag('config', GA_ID, { send_page_view: false });
    if (ADS_ID) window.gtag('config', ADS_ID);
  }
  if (PIXEL_ID) {
    /* eslint-disable */
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
    /* eslint-enable */
    window.fbq('init', PIXEL_ID);
  }
}

export function trackPageView(path) {
  window.gtag?.('event', 'page_view', { page_path: path, page_location: window.location.href });
  window.fbq?.('track', 'PageView');
}

export function trackEvent(name, params = {}) {
  window.gtag?.('event', name, params);
  if (import.meta.env.DEV) console.debug('[analytics]', name, params);
}

// Conversion events used by Google Ads / Meta Ads optimisation
export function trackLead(params = {}) {
  trackEvent('generate_lead', params);
  if (ADS_ID && ADS_LEAD_LABEL) window.gtag?.('event', 'conversion', { send_to: `${ADS_ID}/${ADS_LEAD_LABEL}` });
  window.fbq?.('track', 'Lead', params);
}
export function trackSignUp(method) {
  trackEvent('sign_up', { method });
  window.fbq?.('track', 'CompleteRegistration', { method });
}
export function trackSchedule(params = {}) {
  trackEvent('book_appointment', params);
  window.fbq?.('track', 'Schedule', params);
}

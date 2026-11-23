import { useEffect, useState } from 'react';

const KEY = 'ie_compare';
const MAX = 3;
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };

// Shared compare list (max 3 universities), persisted per browser.
export default function useCompare() {
  const [ids, setIds] = useState(read);
  useEffect(() => {
    const sync = () => setIds(read());
    window.addEventListener('ie-compare', sync);
    return () => window.removeEventListener('ie-compare', sync);
  }, []);
  const write = (next) => {
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* ignore */ }
    window.dispatchEvent(new Event('ie-compare'));
  };
  const toggle = (id) => {
    const cur = read();
    if (cur.includes(id)) return write(cur.filter((x) => x !== id));
    write([...cur, id].slice(-MAX));
  };
  return { ids, toggle, has: (id) => ids.includes(id), clear: () => write([]), max: MAX };
}

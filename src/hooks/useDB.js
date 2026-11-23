import { useEffect, useState } from 'react';
import { getDB } from '../services/api';

// Subscribes to the local data store so admin & student views stay in sync.
export default function useDB() {
  const [db, setDb] = useState(getDB);
  useEffect(() => {
    const refresh = () => setDb(getDB());
    window.addEventListener('ieducation-db', refresh);
    window.addEventListener('storage', refresh);
    return () => { window.removeEventListener('ieducation-db', refresh); window.removeEventListener('storage', refresh); };
  }, []);
  return db;
}

import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { upsertStudent } from '../services/api';
import { trackSignUp, trackEvent } from '../services/analytics';

const AuthContext = createContext(null);
const STUDENT_KEY = 'ie_student';
const ADMIN_KEY = 'ie_admin';

// The demo admin runs only in local development (npm run dev). Production builds leave it
// out entirely, so no credentials ship in the public site. Real staff logins arrive with
// the secure backend in Phase 1.
export const ADMIN_ENABLED = import.meta.env.DEV;
export const DEMO_ADMIN = import.meta.env.DEV ? { email: 'admin@ieducation.in', password: 'admin123' } : null;

function read(key) {
  try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
}

export function AuthProvider({ children }) {
  const [student, setStudent] = useState(() => read(STUDENT_KEY));
  const [admin, setAdmin] = useState(() => read(ADMIN_KEY));

  useEffect(() => {
    if (student) localStorage.setItem(STUDENT_KEY, JSON.stringify(student));
    else localStorage.removeItem(STUDENT_KEY);
  }, [student]);
  useEffect(() => {
    if (admin) localStorage.setItem(ADMIN_KEY, JSON.stringify(admin));
    else localStorage.removeItem(ADMIN_KEY);
  }, [admin]);

  const loginStudent = useCallback((data, { isNew, method }) => {
    const s = upsertStudent(data);
    setStudent(s);
    if (isNew) trackSignUp(method);
    else trackEvent('login', { method });
    return s;
  }, []);

  const logoutStudent = useCallback(() => setStudent(null), []);
  const updateProfile = useCallback((patch) => {
    setStudent((cur) => (cur ? upsertStudent({ ...cur, ...patch }) : cur));
  }, []);

  const loginAdmin = useCallback((email, password) => {
    if (DEMO_ADMIN && email.trim().toLowerCase() === DEMO_ADMIN.email && password === DEMO_ADMIN.password) {
      setAdmin({ email: DEMO_ADMIN.email, name: 'Admissions Admin' });
      return true;
    }
    return false;
  }, []);
  const logoutAdmin = useCallback(() => setAdmin(null), []);

  return (
    <AuthContext.Provider value={{ student, loginStudent, logoutStudent, updateProfile, admin, loginAdmin, logoutAdmin }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);

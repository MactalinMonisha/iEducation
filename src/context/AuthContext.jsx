import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { upsertStudent } from '../services/api';
import { trackSignUp, trackEvent } from '../services/analytics';

const AuthContext = createContext(null);
const STUDENT_KEY = 'ie_student';
const ADMIN_KEY = 'ie_admin';

// Demo admin credentials — replace with real server-side auth before going live.
export const DEMO_ADMIN = { email: 'admin@ieducation.in', password: 'admin123' };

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

  const loginAdmin = useCallback((email, password) => {
    if (email.trim().toLowerCase() === DEMO_ADMIN.email && password === DEMO_ADMIN.password) {
      setAdmin({ email: DEMO_ADMIN.email, name: 'Admissions Admin' });
      return true;
    }
    return false;
  }, []);
  const logoutAdmin = useCallback(() => setAdmin(null), []);

  return (
    <AuthContext.Provider value={{ student, loginStudent, logoutStudent, admin, loginAdmin, logoutAdmin }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);

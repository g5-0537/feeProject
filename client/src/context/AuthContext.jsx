import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { formatBranchName } from '../utils/format.js';

const AuthContext = createContext(null);

const API_BASE = import.meta.env.VITE_API_URL || 'http://127.0.0.1:5001/api';

function parseJwtPayload(token) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;

  try {
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
    const json = atob(padded);
    return JSON.parse(json);
  } catch {
    return null;
  }
}

export function isValidTokenForRole(token, expectedRole, { allowMockToken = false } = {}) {
  if (!token || typeof token !== 'string') return false;
  const trimmed = token.trim();
  if (!trimmed || trimmed === 'null' || trimmed === 'undefined') return false;

  if (allowMockToken) {
    if (expectedRole === 'customer' && trimmed === 'mock-customer-jwt-token') return true;
    if (expectedRole === 'staff' && trimmed === 'mock-staff-jwt-token') return true;
  }

  const payload = parseJwtPayload(trimmed);
  if (!payload || payload.type !== expectedRole) return false;
  if (typeof payload.exp === 'number' && payload.exp * 1000 <= Date.now()) return false;
  return true;
}

function clearCustomerStorage() {
  localStorage.removeItem('queless_customer_token');
  localStorage.removeItem('queless_customer');
}

function clearStaffStorage() {
  localStorage.removeItem('queless_staff_token');
  localStorage.removeItem('queless_staff');
}

function readValidatedCustomer() {
  const token = localStorage.getItem('queless_customer_token');
  const stored = localStorage.getItem('queless_customer');

  if (!stored || !isValidTokenForRole(token, 'customer')) {
    clearCustomerStorage();
    return null;
  }

  try {
    const parsed = JSON.parse(stored);
    if (parsed && typeof parsed === 'object' && parsed.email) {
      return parsed;
    }
  } catch (e) {
    console.warn('Failed to parse stored customer session:', e);
  }

  clearCustomerStorage();
  return null;
}

function readValidatedStaff() {
  const token = localStorage.getItem('queless_staff_token');
  const stored = localStorage.getItem('queless_staff');

  if (!stored || !isValidTokenForRole(token, 'staff')) {
    clearStaffStorage();
    return null;
  }

  try {
    const storedStaff = JSON.parse(stored);
    if (storedStaff && typeof storedStaff === 'object' && storedStaff.email) {
      return storedStaff?.business_name
        ? { ...storedStaff, business_name: formatBranchName(storedStaff.business_name) }
        : storedStaff;
    }
  } catch (e) {
    console.warn('Failed to parse stored staff session:', e);
  }

  clearStaffStorage();
  return null;
}

export function AuthProvider({ children }) {
  const [customer, setCustomer] = useState(() => readValidatedCustomer());
  const [staff, setStaff] = useState(() => readValidatedStaff());

  const logoutCustomer = useCallback(() => {
    clearCustomerStorage();
    setCustomer(null);
  }, []);

  const logoutStaff = useCallback(() => {
    clearStaffStorage();
    setStaff(null);
  }, []);

  const saveCustomer = useCallback((data) => {
    if (!data?.token || !data?.user) {
      clearCustomerStorage();
      setCustomer(null);
      return;
    }
    clearStaffStorage();
    setStaff(null);
    localStorage.setItem('queless_customer_token', data.token);
    localStorage.setItem('queless_customer', JSON.stringify(data.user));
    setCustomer(data.user);
  }, []);

  const saveStaff = useCallback((data) => {
    if (!data?.token || !data?.staff) {
      clearStaffStorage();
      setStaff(null);
      return;
    }
    clearCustomerStorage();
    setCustomer(null);
    const normalizedStaff = {
      ...data.staff,
      business_name: formatBranchName(data.staff?.business_name || ''),
    };
    localStorage.setItem('queless_staff_token', data.token);
    localStorage.setItem('queless_staff', JSON.stringify(normalizedStaff));
    setStaff(normalizedStaff);
  }, []);

  // Verify any restored JWT session against the live backend on mount
  useEffect(() => {
    const customerToken = localStorage.getItem('queless_customer_token');
    if (customer && customerToken && parseJwtPayload(customerToken)) {
      fetch(`${API_BASE}/customer/me`, {
        headers: { Authorization: `Bearer ${customerToken}` }
      })
        .then((res) => {
          if (res.status === 401 || res.status === 403) {
            logoutCustomer();
          }
        })
        .catch(() => {
          // Offline or backend unreachable: keep valid unexpired JWT session
        });
    }

    const staffToken = localStorage.getItem('queless_staff_token');
    if (staff && staffToken && parseJwtPayload(staffToken)) {
      fetch(`${API_BASE}/staff/dashboard`, {
        headers: { Authorization: `Bearer ${staffToken}` }
      })
        .then((res) => {
          if (res.status === 401 || res.status === 403) {
            logoutStaff();
          }
        })
        .catch(() => {
          // Offline or backend unreachable: keep valid unexpired JWT session
        });
    }
  }, [logoutCustomer, logoutStaff]);

  // Listen for 401/403 session invalidations from API calls
  useEffect(() => {
    function handleAuthInvalid(event) {
      const role = event?.detail?.role;
      if (role === 'staff') {
        logoutStaff();
      } else if (role === 'customer') {
        logoutCustomer();
      }
    }
    window.addEventListener('queless:auth-invalid', handleAuthInvalid);
    return () => window.removeEventListener('queless:auth-invalid', handleAuthInvalid);
  }, [logoutCustomer, logoutStaff]);

  const isCustomerAuthenticated = Boolean(
    customer && isValidTokenForRole(localStorage.getItem('queless_customer_token'), 'customer', { allowMockToken: true })
  );
  const isStaffAuthenticated = Boolean(
    staff && isValidTokenForRole(localStorage.getItem('queless_staff_token'), 'staff', { allowMockToken: true })
  );

  const value = useMemo(() => ({
    customer: isCustomerAuthenticated ? customer : null,
    staff: isStaffAuthenticated ? staff : null,
    isCustomerAuthenticated,
    isStaffAuthenticated,
    saveCustomer,
    saveStaff,
    logoutCustomer,
    logoutStaff
  }), [customer, staff, isCustomerAuthenticated, isStaffAuthenticated, saveCustomer, saveStaff, logoutCustomer, logoutStaff]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}

import { createContext, useContext, useMemo, useState } from 'react';

const CustomerContext = createContext(null);
const CUSTOMER_KEY = 'chocohug.customer.v1';
const NAME_KEY = 'chocohug.customer.name';
const CUSTOMER_ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._-]{2,99}$/;

function makeId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function initialCustomerId() {
  try {
    const stored = localStorage.getItem(CUSTOMER_KEY);
    if (stored && CUSTOMER_ID_PATTERN.test(stored)) return stored;
    const generated = `cust_${makeId()}`;
    localStorage.setItem(CUSTOMER_KEY, generated);
    return generated;
  } catch {
    return `cust_${makeId()}`;
  }
}

function initialName() {
  try {
    return localStorage.getItem(NAME_KEY) || '';
  } catch {
    return '';
  }
}

export function CustomerProvider({ children }) {
  const [customerId] = useState(initialCustomerId);
  const [lastCustomerName, setLastCustomerName] = useState(initialName);

  const rememberName = (name) => {
    const trimmed = (name || '').trim();
    setLastCustomerName(trimmed);
    try {
      localStorage.setItem(NAME_KEY, trimmed);
    } catch {
      // The name remains in memory for this visit; no order data is affected.
    }
  };

  const value = useMemo(() => ({ customerId, lastCustomerName, rememberName }), [customerId, lastCustomerName]);

  return <CustomerContext.Provider value={value}>{children}</CustomerContext.Provider>;
}

export function useCustomer() {
  const context = useContext(CustomerContext);
  if (!context) throw new Error('useCustomer must be used inside CustomerProvider');
  return context;
}

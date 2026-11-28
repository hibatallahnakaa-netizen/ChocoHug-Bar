import { createContext, useCallback, useContext, useEffect, useMemo, useReducer } from 'react';
import {
  calculateLine,
  MAX_LINE_QUANTITY,
  MAX_NOTES_LENGTH,
  normalizeToppings,
  SIZE_OPTIONS
} from '../utils/priceCalculator';

const CartContext = createContext(null);
const STORAGE_KEY = 'chocohug.cart.v1';

function makeId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function withQuantity(line, quantity) {
  const nextQuantity = Math.min(MAX_LINE_QUANTITY, Math.max(1, Number(quantity) || 1));
  const pricing = calculateLine(line.product, { ...line, quantity: nextQuantity });
  return { ...line, quantity: nextQuantity, unitPrice: pricing.unitPrice, lineTotal: pricing.lineTotal };
}

function normalizeLine(entry) {
  if (!entry || typeof entry !== 'object') return null;

  const product = entry.product;
  if (
    !product ||
    typeof product.id !== 'string' ||
    typeof product.name !== 'string' ||
    !Number.isFinite(Number(product.basePrice)) ||
    Number(product.basePrice) < 0
  ) {
    return null;
  }

  const size = SIZE_OPTIONS.some((option) => option.id === entry.size) ? entry.size : 'Medium';
  const notes = typeof entry.notes === 'string' ? entry.notes.slice(0, MAX_NOTES_LENGTH) : '';

  const normalized = {
    lineId: typeof entry.lineId === 'string' && entry.lineId ? entry.lineId : makeId(),
    product: {
      id: product.id,
      name: product.name,
      basePrice: Number(product.basePrice),
      image: typeof product.image === 'string' ? product.image : ''
    },
    size,
    toppings: normalizeToppings(entry.toppings),
    extraChocolate: Boolean(entry.extraChocolate),
    quantity: 1,
    notes
  };

  const rawQuantity = Number(entry.quantity);
  const quantity = Number.isInteger(rawQuantity) && rawQuantity >= 1 ? Math.min(rawQuantity, MAX_LINE_QUANTITY) : 1;
  return withQuantity(normalized, quantity);
}

function lineKey(line) {
  return [
    line.product.id,
    line.size,
    [...line.toppings].map((topping) => topping.id).sort().join(','),
    line.extraChocolate,
    line.notes
  ].join('::');
}

function reducer(state, action) {
  switch (action.type) {
    case 'ADD': {
      const key = lineKey(action.line);
      const index = state.findIndex((line) => lineKey(line) === key);
      if (index === -1) return [...state, action.line];
      return state.map((line, position) =>
        position === index ? withQuantity(line, line.quantity + action.line.quantity) : line
      );
    }
    case 'QUANTITY':
      return state.map((line) =>
        line.lineId === action.lineId ? withQuantity(line, action.quantity) : line
      );
    case 'REMOVE':
      return state.filter((line) => line.lineId !== action.lineId);
    case 'CLEAR':
      return [];
    default:
      return state;
  }
}

function loadCart() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];
    const parsed = JSON.parse(stored);
    if (!Array.isArray(parsed)) return [];
    return parsed.map(normalizeLine).filter(Boolean);
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const [cart, dispatch] = useReducer(reducer, null, loadCart);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // The cart still works for this visit if browser storage is unavailable.
    }
  }, [cart]);

  const addItem = useCallback((line) => dispatch({ type: 'ADD', line: withQuantity(line, line.quantity) }), []);
  const setLineQuantity = useCallback((lineId, quantity) => dispatch({ type: 'QUANTITY', lineId, quantity }), []);
  const removeLine = useCallback((lineId) => dispatch({ type: 'REMOVE', lineId }), []);
  const clearCart = useCallback(() => dispatch({ type: 'CLEAR' }), []);

  const value = useMemo(() => {
    const itemCount = cart.reduce((total, line) => total + line.quantity, 0);
    const subtotal = Number(cart.reduce((total, line) => total + line.lineTotal, 0).toFixed(2));
    return { cart, itemCount, subtotal, addItem, setLineQuantity, removeLine, clearCart };
  }, [cart, addItem, setLineQuantity, removeLine, clearCart]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used inside CartProvider');
  return context;
}

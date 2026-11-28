export const SIZE_OPTIONS = Object.freeze([
  { id: 'Small', label: 'Small', price: 0, hint: 'A little treat' },
  { id: 'Medium', label: 'Medium', price: 2, hint: 'Just right' },
  { id: 'Large', label: 'Large', price: 4, hint: 'Extra cozy' }
]);

export const EXTRA_CHOCOLATE_PRICE = 2;
export const MAX_LINE_QUANTITY = 20;
export const MAX_NOTES_LENGTH = 250;

// Only used when reading a cart saved by an older version of the app.
// New selections always come from GET /api/toppings.
const FALLBACK_TOPPINGS = Object.freeze([
  { id: 'marshmallows', name: 'Marshmallows', price: 1 },
  { id: 'whipped-cream', name: 'Whipped Cream', price: 1.5 },
  { id: 'oreo', name: 'Oreo Crumbs', price: 2 },
  { id: 'caramel', name: 'Caramel Drizzle', price: 1.5 },
  { id: 'chocolate-chips', name: 'Chocolate Chips', price: 1 }
]);

const toMillimes = (value) => Math.round(Number(value) * 1000);
const toDinars = (millimes) => Number((millimes / 1000).toFixed(2));

export function normalizeToppings(selection, catalog = FALLBACK_TOPPINGS) {
  if (!Array.isArray(selection)) return [];

  const selected = selection.map((entry) => {
    if (entry && typeof entry === 'object' && typeof entry.id === 'string') {
      return { id: entry.id, name: String(entry.name || entry.id), price: Number(entry.price) || 0 };
    }
    return catalog.find((topping) => topping.id === entry) || null;
  });

  const unique = new Map();
  selected.forEach((topping) => {
    if (topping) unique.set(topping.id, topping);
  });
  return [...unique.values()];
}

export function toppingIds(toppings) {
  return normalizeToppings(toppings).map((topping) => topping.id);
}

export function toppingNames(toppings) {
  return normalizeToppings(toppings).map((topping) => topping.name);
}

// Display pricing only. The backend recalculates every price from its own catalog.
export function calculateLine(product, configuration) {
  const size = SIZE_OPTIONS.find((option) => option.id === configuration.size) || SIZE_OPTIONS[1];
  const toppings = normalizeToppings(configuration.toppings);
  const extraChocolate = Boolean(configuration.extraChocolate);
  const quantity = Math.min(
    MAX_LINE_QUANTITY,
    Math.max(1, Number(configuration.quantity) || 1)
  );

  const unitMillimes =
    toMillimes(product.basePrice) +
    toMillimes(size.price) +
    toppings.reduce((sum, topping) => sum + toMillimes(topping.price), 0) +
    (extraChocolate ? toMillimes(EXTRA_CHOCOLATE_PRICE) : 0);

  return {
    size,
    toppings,
    extraChocolate,
    quantity,
    sizePrice: size.price,
    extraChocolatePrice: extraChocolate ? EXTRA_CHOCOLATE_PRICE : 0,
    unitPrice: toDinars(unitMillimes),
    lineTotal: toDinars(unitMillimes * quantity)
  };
}

export function formatPrice(value) {
  const amount = Number(value) || 0;
  return `${amount.toFixed(2).replace(/\.00$/, '')} DT`;
}

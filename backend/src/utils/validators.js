const AppError = require('./AppError');
const env = require('../config/env');
const menuService = require('../services/menuService');
const { SIZE_SURCHARGES } = require('../services/pricingService');

const CUSTOMER_ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._-]{2,99}$/;
const PHONE_PATTERN = /^[+()\d\s.-]+$/;
const VALID_STATUSES = ['Pending', 'Preparing', 'Completed', 'Cancelled'];

function hasControlCharacters(value) {
  for (const character of value) {
    const code = character.codePointAt(0);
    if (code < 32 || code === 127) return true;
  }
  return false;
}

function fail(message, code) {
  throw new AppError(400, message, code);
}

function customerId(value) {
  if (typeof value !== 'string' || !CUSTOMER_ID_PATTERN.test(value.trim())) {
    fail('A valid customer identifier is required.', 'INVALID_CUSTOMER_ID');
  }
  return value.trim();
}

function plainText(value, label, maxLength, code) {
  if (typeof value !== 'string') {
    fail(`${label} must be text.`, code);
  }
  const trimmed = value.trim();
  if (trimmed.length > maxLength) {
    fail(`${label} must be ${maxLength} characters or fewer.`, code);
  }
  if (hasControlCharacters(trimmed.replace(/\r?\n/g, ''))) {
    fail(`${label} contains invalid characters.`, code);
  }
  return trimmed;
}

function customerInfo(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    fail('Customer information is required.', 'INVALID_CUSTOMER');
  }

  const fullName = plainText(value.fullName, 'Full name', 100, 'INVALID_NAME');
  if (fullName.length < 2) {
    fail('Full name must be at least 2 characters long.', 'INVALID_NAME');
  }

  let phone = '';
  if (value.phone !== undefined && value.phone !== null) {
    if (typeof value.phone !== 'string' || value.phone.length > 30) {
      fail('Phone number is invalid.', 'INVALID_PHONE');
    }
    phone = value.phone.trim();
    if (phone && (!PHONE_PATTERN.test(phone) || (phone.match(/\d/g) || []).length < 6)) {
      fail('Phone number is invalid.', 'INVALID_PHONE');
    }
  }

  return { fullName, phone };
}

function note(value, label, code) {
  if (value === undefined || value === null) return '';
  return plainText(value, label, 250, code);
}

function item(itemValue) {
  if (!itemValue || typeof itemValue !== 'object' || Array.isArray(itemValue)) {
    fail('Each cart line must be an object.', 'INVALID_ITEM');
  }

  if (typeof itemValue.productId !== 'string' || !itemValue.productId.trim()) {
    fail('Each cart line needs a product.', 'INVALID_PRODUCT');
  }

  const product = menuService.findProductById(itemValue.productId.trim());
  if (!product) {
    fail(`Invalid product: ${itemValue.productId}.`, 'INVALID_PRODUCT');
  }
  if (!product.available) {
    fail(`Product "${product.name}" is currently unavailable.`, 'PRODUCT_UNAVAILABLE');
  }

  if (!Object.prototype.hasOwnProperty.call(SIZE_SURCHARGES, itemValue.size)) {
    fail(`Invalid size for ${product.name}.`, 'INVALID_SIZE');
  }

  const rawToppings = itemValue.toppings === undefined ? [] : itemValue.toppings;
  if (!Array.isArray(rawToppings)) {
    fail('Toppings must be a list.', 'INVALID_TOPPINGS');
  }

  const seen = new Set();
  const toppings = rawToppings.map((toppingId) => {
    if (typeof toppingId !== 'string' || !toppingId.trim()) {
      fail('Invalid topping selection.', 'INVALID_TOPPINGS');
    }
    const id = toppingId.trim();
    if (seen.has(id)) {
      fail('Duplicate topping selected.', 'DUPLICATE_TOPPING');
    }
    seen.add(id);
    const topping = menuService.getToppingById(id);
    if (!topping || !topping.available) {
      fail(`Invalid topping: ${id}.`, 'INVALID_TOPPINGS');
    }
    return id;
  });

  if (toppings.length > 5) {
    fail('Too many toppings selected.', 'INVALID_TOPPINGS');
  }

  if (itemValue.extraChocolate !== undefined && typeof itemValue.extraChocolate !== 'boolean') {
    fail('Extra chocolate must be yes or no.', 'INVALID_EXTRA_CHOCOLATE');
  }

  if (!Number.isInteger(itemValue.quantity) || itemValue.quantity < 1 || itemValue.quantity > 20) {
    fail('Quantity must be a whole number between 1 and 20.', 'INVALID_QUANTITY');
  }

  return {
    productId: product.id,
    size: itemValue.size,
    toppings,
    extraChocolate: itemValue.extraChocolate === true,
    quantity: itemValue.quantity,
    notes: note(itemValue.notes, 'Item notes', 'INVALID_NOTES')
  };
}

function orderPayload(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    fail('A valid order payload is required.', 'INVALID_ORDER');
  }

  if (!Array.isArray(body.items) || body.items.length === 0) {
    fail('Your cart is empty. Add a hug before checking out.', 'EMPTY_CART');
  }
  if (body.items.length > 50) {
    fail('An order can contain at most 50 different cart lines.', 'TOO_MANY_ITEMS');
  }

  return {
    customer: customerInfo(body.customer),
    items: body.items.map(item),
    notes: note(body.notes, 'Order notes', 'INVALID_NOTES')
  };
}

function adminToken(token) {
  if (!token || token !== env.adminToken) {
    throw new AppError(403, 'Administrator access is required for this action.', 'FORBIDDEN');
  }
  return token;
}

function status(value) {
  if (!VALID_STATUSES.includes(value)) {
    fail('Invalid order status.', 'INVALID_STATUS');
  }
  return value;
}

module.exports = {
  customerId,
  customerInfo,
  orderPayload,
  adminToken,
  status,
  validStatuses: VALID_STATUSES
};

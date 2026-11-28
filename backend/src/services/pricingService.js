const menuService = require('./menuService');
const AppError = require('../utils/AppError');

const SIZE_SURCHARGES = Object.freeze({ Small: 0, Medium: 2, Large: 4 });
const EXTRA_CHOCOLATE_PRICE = 2;

function toMillimes(dinars) {
  return Math.round(Number(dinars) * 1000);
}

function toDinars(millimes) {
  return Number((millimes / 1000).toFixed(2));
}

function sizePriceFor(size) {
  return SIZE_SURCHARGES[size];
}

function calculateItem(item) {
  const product = menuService.getProductById(item.productId);

  if (!product.available) {
    throw new AppError(400, `Product "${product.name}" is currently unavailable.`, 'PRODUCT_UNAVAILABLE');
  }

  const sizePrice = sizePriceFor(item.size);
  const toppingLines = item.toppings.map((id) => {
    const topping = menuService.getToppingById(id);
    return { id: topping.id, name: topping.name, price: topping.price };
  });
  const extraChocolatePrice = item.extraChocolate ? EXTRA_CHOCOLATE_PRICE : 0;

  const unitMillimes =
    toMillimes(product.basePrice) +
    toMillimes(sizePrice) +
    toppingLines.reduce((sum, topping) => sum + toMillimes(topping.price), 0) +
    toMillimes(extraChocolatePrice);

  const unitPrice = toDinars(unitMillimes);

  return {
    productId: product.id,
    productName: product.name,
    size: item.size,
    sizePrice,
    toppings: toppingLines,
    extraChocolate: item.extraChocolate,
    extraChocolatePrice: toDinars(toMillimes(extraChocolatePrice)),
    quantity: item.quantity,
    notes: item.notes,
    unitPrice,
    lineTotal: toDinars(unitMillimes * item.quantity)
  };
}

function calculateOrder(items) {
  const calculatedItems = items.map(calculateItem);
  const totalMillimes = calculatedItems.reduce(
    (sum, item) => sum + toMillimes(item.lineTotal),
    0
  );

  return {
    items: calculatedItems,
    total: toDinars(totalMillimes),
    itemCount: calculatedItems.reduce((sum, item) => sum + item.quantity, 0)
  };
}

module.exports = {
  SIZE_SURCHARGES,
  EXTRA_CHOCOLATE_PRICE,
  sizePriceFor,
  calculateOrder
};

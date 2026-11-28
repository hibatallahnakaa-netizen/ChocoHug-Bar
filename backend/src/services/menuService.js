const products = require('../data/products.json');
const toppings = require('../data/toppings.json');
const AppError = require('../utils/AppError');

function listProducts() {
  return products.filter((product) => product.available).map((product) => ({ ...product }));
}

function findProductById(id) {
  const product = products.find((item) => item.id === id);
  return product ? { ...product } : null;
}

function getProductById(id) {
  const product = findProductById(id);
  if (!product) {
    throw new AppError(404, 'Product not found.', 'PRODUCT_NOT_FOUND');
  }
  return product;
}

function listToppings() {
  return toppings.filter((topping) => topping.available).map((topping) => ({ ...topping }));
}

function getToppingById(id) {
  return toppings.find((topping) => topping.id === id) || null;
}

module.exports = {
  listProducts,
  findProductById,
  getProductById,
  listToppings,
  getToppingById
};

const repository = require('../repositories/orderRepository');
const pricingService = require('./pricingService');
const AppError = require('../utils/AppError');
const env = require('../config/env');

function notFound() {
  throw new AppError(404, 'Order not found.', 'ORDER_NOT_FOUND');
}

function assertOwnership(order, customerId) {
  if (!order || order.customerId !== customerId) {
    notFound();
  }
}

async function createOrder({ customerId, order }) {
  const pricing = pricingService.calculateOrder(order.items);

  return repository.create({
    customerId,
    customer: order.customer,
    items: pricing.items,
    notes: order.notes,
    itemCount: pricing.itemCount,
    total: pricing.total
  });
}

async function listOrders(customerId) {
  return repository.findAllByCustomer(customerId);
}

async function getOrder(id, customerId) {
  const order = await repository.findById(id);
  assertOwnership(order, customerId);
  return order;
}

async function updateOrder(id, customerId, order) {
  const pricing = pricingService.calculateOrder(order.items);
  const updated = await repository.update(id, (current) => {
    assertOwnership(current, customerId);
    if (current.status !== 'Pending') {
      throw new AppError(409, 'Only pending orders can be modified.', 'ORDER_NOT_MODIFIABLE');
    }
    return {
      ...current,
      customer: order.customer,
      items: pricing.items,
      notes: order.notes,
      itemCount: pricing.itemCount,
      total: pricing.total,
      updatedAt: new Date().toISOString()
    };
  });

  if (!updated) notFound();
  return updated;
}

async function cancelOrder(id, customerId) {
  const updated = await repository.update(id, (current) => {
    assertOwnership(current, customerId);

    if (current.status === 'Preparing') {
      throw new AppError(
        409,
        'This order is already being prepared and cannot be cancelled.',
        'ORDER_PREPARING'
      );
    }
    if (current.status === 'Completed') {
      throw new AppError(409, 'This order has already been completed.', 'ORDER_COMPLETED');
    }
    if (current.status === 'Cancelled') {
      throw new AppError(409, 'This order has already been cancelled.', 'ORDER_ALREADY_CANCELLED');
    }

    return { ...current, status: 'Cancelled', updatedAt: new Date().toISOString() };
  });

  if (!updated) notFound();
  return updated;
}

async function changeStatus(id, status) {
  if (env.isProduction) {
    throw new AppError(403, 'Status changes are disabled in production.', 'FORBIDDEN');
  }

  const updated = await repository.update(id, (current) => {
    assertOwnership(current, current.customerId);
    return { ...current, status, updatedAt: new Date().toISOString() };
  });

  if (!updated) notFound();
  return updated;
}

async function deleteOrder(id) {
  const removed = await repository.remove(id);
  if (!removed) notFound();
  return { id };
}

module.exports = {
  createOrder,
  listOrders,
  getOrder,
  updateOrder,
  cancelOrder,
  changeStatus,
  deleteOrder
};

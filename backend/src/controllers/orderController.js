const orderService = require('../services/orderService');
const asyncHandler = require('../utils/asyncHandler');

const create = asyncHandler(async (req, res) => {
  const order = await orderService.createOrder(req.validated);
  res.status(201).json({
    success: true,
    message: 'Order created successfully',
    data: order
  });
});

const list = asyncHandler(async (req, res) => {
  const orders = await orderService.listOrders(req.validated.customerId);
  res.status(200).json({ success: true, data: orders });
});

const getById = asyncHandler(async (req, res) => {
  const order = await orderService.getOrder(req.params.id, req.validated.customerId);
  res.status(200).json({ success: true, data: order });
});

const update = asyncHandler(async (req, res) => {
  const order = await orderService.updateOrder(req.params.id, req.validated.customerId, req.validated.order);
  res.status(200).json({
    success: true,
    message: 'Order updated successfully',
    data: order
  });
});

const cancel = asyncHandler(async (req, res) => {
  const order = await orderService.cancelOrder(req.params.id, req.validated.customerId);
  res.status(200).json({
    success: true,
    message: 'Your order has been cancelled.',
    data: order
  });
});

const changeStatus = asyncHandler(async (req, res) => {
  const order = await orderService.changeStatus(req.params.id, req.validated.status);
  res.status(200).json({
    success: true,
    message: 'Order status updated.',
    data: order
  });
});

const remove = asyncHandler(async (req, res) => {
  const data = await orderService.deleteOrder(req.params.id);
  res.status(200).json({ success: true, message: 'Order deleted.', data });
});

module.exports = { create, list, getById, update, cancel, changeStatus, remove };

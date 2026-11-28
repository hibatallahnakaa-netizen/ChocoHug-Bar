const menuService = require('../services/menuService');
const asyncHandler = require('../utils/asyncHandler');

const list = asyncHandler(async (_req, res) => {
  res.status(200).json({ success: true, data: menuService.listProducts() });
});

const getById = asyncHandler(async (req, res) => {
  res.status(200).json({ success: true, data: menuService.getProductById(req.params.id) });
});

module.exports = { list, getById };

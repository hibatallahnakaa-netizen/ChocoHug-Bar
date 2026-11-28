const validators = require('../utils/validators');

function createValidator(extractors) {
  return function validate(req, _res, next) {
    try {
      const validated = {};
      for (const [key, extract] of Object.entries(extractors)) {
        validated[key] = extract(req);
      }
      req.validated = validated;
      next();
    } catch (error) {
      next(error);
    }
  };
}

const validateCustomerQuery = createValidator({
  customerId: (req) => validators.customerId(req.query.customerId)
});

const validateOrderIdParam = createValidator({
  id: (req) => {
    const id = req.params.id;
    if (typeof id !== 'string' || !/^[A-Za-z0-9][A-Za-z0-9._-]{2,99}$/.test(id)) {
      const AppError = require('../utils/AppError');
      throw new AppError(400, 'Invalid order identifier.', 'INVALID_ORDER_ID');
    }
    return id;
  }
});

const validateCreateOrder = createValidator({
  customerId: (req) => validators.customerId(req.body && req.body.customerId),
  order: (req) => validators.orderPayload(req.body)
});

const validateUpdateOrder = createValidator({
  customerId: (req) => validators.customerId(req.body && req.body.customerId),
  order: (req) => validators.orderPayload(req.body)
});

const validateCancelOrder = createValidator({
  customerId: (req) =>
    validators.customerId((req.body && req.body.customerId) || req.query.customerId)
});

const validateAdminAccess = createValidator({
  token: (req) => validators.adminToken(req.get('x-admin-token'))
});

const validateStatusChange = createValidator({
  status: (req) => validators.status(req.body && req.body.status)
});

module.exports = {
  validateCustomerQuery,
  validateOrderIdParam,
  validateCreateOrder,
  validateUpdateOrder,
  validateCancelOrder,
  validateAdminAccess,
  validateStatusChange
};

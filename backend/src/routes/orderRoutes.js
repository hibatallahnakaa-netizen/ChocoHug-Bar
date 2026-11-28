const router = require('express').Router();
const orderController = require('../controllers/orderController');
const validate = require('../middleware/validateRequest');

const idGuard = validate.validateOrderIdParam;

router.post('/', validate.validateCreateOrder, orderController.create);
router.get('/', validate.validateCustomerQuery, orderController.list);
router.get('/:id', idGuard, validate.validateCustomerQuery, orderController.getById);
router.put('/:id', idGuard, validate.validateUpdateOrder, orderController.update);
router.patch('/:id/cancel', idGuard, validate.validateCancelOrder, orderController.cancel);

// Controlled development utility and administrative deletion.
// Both require the x-admin-token header; status changes are disabled in production.
router.patch(
  '/:id/status',
  idGuard,
  validate.validateAdminAccess,
  validate.validateStatusChange,
  orderController.changeStatus
);
router.delete('/:id', idGuard, validate.validateAdminAccess, orderController.remove);

module.exports = router;

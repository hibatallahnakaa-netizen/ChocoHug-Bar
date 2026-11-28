const router = require('express').Router();

router.use('/menu', require('./menuRoutes'));
router.use('/toppings', require('./toppingRoutes'));
router.use('/orders', require('./orderRoutes'));

module.exports = router;

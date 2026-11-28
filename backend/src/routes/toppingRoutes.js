const router = require('express').Router();
const toppingController = require('../controllers/toppingController');

router.get('/', toppingController.list);

module.exports = router;

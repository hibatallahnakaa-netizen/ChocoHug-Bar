const router = require('express').Router();
const menuController = require('../controllers/menuController');

router.get('/', menuController.list);
router.get('/:id', menuController.getById);

module.exports = router;

const express = require('express');
const serviceCategoryController = require('../controllers/serviceCategoryController');

const router = express.Router();

router.get('/', serviceCategoryController.list);
router.get('/:id', serviceCategoryController.getById);

module.exports = router;

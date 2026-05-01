const express = require('express');
const { getCategories, assignManager } = require('../controllers/categoryController');
const verifyToken = require('../middleware/verifyToken');
const authorizeRole = require('../middleware/authorizeRole');

const router = express.Router();

router.get('/', verifyToken, authorizeRole('admin', 'manager', 'viewer'), getCategories);
router.patch('/:id/assign-manager', verifyToken, authorizeRole('admin'), assignManager);

module.exports = router;

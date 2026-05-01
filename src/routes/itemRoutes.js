const express = require('express');
const { getItems, createItem, updateItem, deleteItem } = require('../controllers/itemController');
const verifyToken = require('../middleware/verifyToken');
const authorizeRole = require('../middleware/authorizeRole');

const router = express.Router();

router.get('/', verifyToken, authorizeRole('admin', 'manager', 'viewer'), getItems);
router.post('/', verifyToken, authorizeRole('admin', 'manager'), createItem);
router.put('/:id', verifyToken, authorizeRole('admin', 'manager'), updateItem);
router.delete('/:id', verifyToken, authorizeRole('admin', 'manager'), deleteItem);

module.exports = router;

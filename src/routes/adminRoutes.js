const express = require('express');
const { getAllUsers, updateUserRole } = require('../controllers/adminController');
const verifyToken = require('../middleware/verifyToken');
const adminOnly = require('../middleware/adminOnly');

const router = express.Router();

router.get('/users', verifyToken, adminOnly, getAllUsers);
router.patch('/users/:id/role', verifyToken, adminOnly, updateUserRole);

module.exports = router;

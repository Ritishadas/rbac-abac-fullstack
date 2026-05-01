const express = require('express');
const verifyToken = require('../middleware/verifyToken');
const authorizeRole = require('../middleware/authorizeRole');
const router = express.Router();

router.get('/admin', verifyToken, authorizeRole('admin'), (req, res) => {
    res.json({ message: 'Welcome Admin' });
});

router.get('/manager', verifyToken, authorizeRole('admin', 'manager'), (req, res) => {
    res.json({ message: 'Welcome Manager' });
});

router.get('/viewer', verifyToken, authorizeRole('admin', 'manager', 'viewer'), (req, res) => {
    res.json({ message: 'Welcome Viewer' });
});

module.exports = router;

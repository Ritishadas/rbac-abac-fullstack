const express = require('express');
const { register, login, profile, logout } = require('../controllers/authController');
const verifyToken = require('../middleware/verifyToken');

const router = express.Router();

router.post('/register', register); 
router.post('/login', login);
router.post('/logout', logout);
router.get('/profile', verifyToken, profile);

module.exports = router;

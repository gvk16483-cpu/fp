const express = require('express');
const { adminSignup, login } = require('../controllers/authController');

const router = express.Router();

router.post('/admin/signup', adminSignup);
router.post('/login', login);

module.exports = router;

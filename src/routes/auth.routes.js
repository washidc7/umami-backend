const express = require('express');
const { login } = require('../controllers/auth.controller');

const router = express.Router();

// POST /api/auth/login  → get JWT for your frontend
router.post('/login', login);

module.exports = router;

const express = require('express');
const { authMiddleware } = require('../middleware/auth');
const { getDashboard } = require('../controllers/dashboardController');

const router = express.Router();

// Protected by auth
router.use(authMiddleware);

router.get('/stats', getDashboard);

module.exports = router;

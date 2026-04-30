const express = require('express');
const { authMiddleware } = require('../middleware/auth');
const {
  createProject,
  getUserProjects
} = require('../controllers/projectController');

const router = express.Router();

// All routes protected by auth
router.use(authMiddleware);

router.post('/create', createProject);
router.get('/my-projects', getUserProjects);

module.exports = router;

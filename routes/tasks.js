const express = require('express');
const { authMiddleware } = require('../middleware/auth');
const {
  createTask,
  getUserTasks,
  updateTaskStatus,
  assignTask,
  getProjectTasks
} = require('../controllers/taskController');

const router = express.Router();

// All routes protected by auth
router.use(authMiddleware);

router.post('/create', createTask);
router.get('/my-tasks', getUserTasks);
router.patch('/update-status/:taskId', updateTaskStatus);
router.patch('/assign/:taskId', assignTask);
router.get('/project/:projectId', getProjectTasks);

module.exports = router;

const Task = require('../models/Task');

const getDashboard = async (req, res) => {
  try {
    const userId = req.userId;
    
    // Get all tasks for user
    const allTasks = await Task.find({ assignedTo: userId });
    
    // Count statistics
    const totalTasks = allTasks.length;
    const completedTasks = allTasks.filter(t => t.status === 'done').length;
    const pendingTasks = allTasks.filter(t => t.status !== 'done').length;
    
    // Count overdue tasks
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const overdueTasks = allTasks.filter(t => 
      t.dueDate && new Date(t.dueDate) < today && t.status !== 'done'
    ).length;
    
    res.json({
      totalTasks,
      completedTasks,
      pendingTasks,
      overdueTasks
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getDashboard };

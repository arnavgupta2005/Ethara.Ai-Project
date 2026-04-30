const Task = require('../models/Task');
const Project = require('../models/Project');

// Create task
const createTask = async (req, res) => {
  try {
    const { title, description, projectId, assignedTo, dueDate } = req.body;
    
    const task = new Task({
      title,
      description,
      projectId,
      assignedTo,
      dueDate
    });
    
    await task.save();
    res.status(201).json({ message: 'Task created', task });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get all tasks for a user
const getUserTasks = async (req, res) => {
  try {
    const userId = req.userId;
    const tasks = await Task.find({ assignedTo: userId })
      .populate('assignedTo')
      .populate('projectId');
    
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update task status
const updateTaskStatus = async (req, res) => {
  try {
    const { taskId } = req.params;
    const { status } = req.body;
    
    const task = await Task.findByIdAndUpdate(
      taskId,
      { status },
      { new: true }
    );
    
    res.json({ message: 'Task updated', task });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Assign task to user
const assignTask = async (req, res) => {
  try {
    const { taskId } = req.params;
    const { assignedTo } = req.body;
    
    const task = await Task.findByIdAndUpdate(
      taskId,
      { assignedTo },
      { new: true }
    ).populate('assignedTo');

    if (task?.projectId && assignedTo) {
      await Project.findByIdAndUpdate(
        task.projectId,
        { $addToSet: { members: assignedTo } },
        { new: true }
      );
    }
    
    res.json({ message: 'Task assigned', task });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get all tasks for a project
const getProjectTasks = async (req, res) => {
  try {
    const { projectId } = req.params;
    const tasks = await Task.find({ projectId })
      .populate('assignedTo')
      .populate('projectId');
    
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createTask,
  getUserTasks,
  updateTaskStatus,
  assignTask,
  getProjectTasks
};

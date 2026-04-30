const Project = require('../models/Project');
const Task = require('../models/Task');

// Create project
const createProject = async (req, res) => {
  try {
    const { name, description } = req.body;
    const userId = req.userId;

    const project = new Project({
      name,
      description,
      createdBy: userId,
      members: [userId]
    });

    await project.save();
    res.status(201).json({ message: 'Project created', project });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get all projects for user
const getUserProjects = async (req, res) => {
  try {
    const userId = req.userId;
    const assignedProjectIds = await Task.find({ assignedTo: userId }).distinct('projectId');
    const projects = await Project.find({
      $or: [
        { createdBy: userId },
        { members: userId },
        { _id: { $in: assignedProjectIds } }
      ]
    }).populate('createdBy').populate('members');

    res.json(projects);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createProject,
  getUserProjects
};

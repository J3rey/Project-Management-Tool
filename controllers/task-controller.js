// controllers/task-controller.js

// Importing necessary modules
const Task = require("../models/task");
const Sprint = require("../models/sprint");
const User = require("../models/user");

module.exports = {

    /**
     * Add a new task to the database.
     * @param {Object} taskData - The data for the new task.
     * @returns {Object} The created task document.
     */
    addTask: async function (taskData) {
        try {
            // Create a new task document
            const taskDoc = new Task(taskData);

            // Save the task to the database
            await taskDoc.save();

            // Two-way referencing
            // If the task is assigned to a sprint, add the task to the sprint's tasks array
            if (taskData.sprintId) {
                await Sprint.findByIdAndUpdate(taskData.sprintId, { $push: { tasks: taskDoc._id } });
            }
            // If the task is assigned to a user, add the task to the user's assignedTasks array
            if (taskData.assignedUser) {
                await User.findByIdAndUpdate(taskData.assignedUser, { $push: { assignedTasks: taskDoc._id } });
            }

            return taskDoc;
        } catch (error) {
            console.error("Error creating task:", error);
            throw error;
        }
    },

    /**
     * Retrieve all tasks from the database.
     * @returns {Array} List of all tasks.
     */
    getTasks: async function () {
        try {
            // Fetch all tasks
            const tasks = await Task.find({});
            return tasks;
        } catch (error) {
            console.error("Error fetching tasks:", error);
            throw error;
        }
    },

    /**
     * Retrieve a task by its ID.
     * @param {String} taskId - The ID of the task to retrieve.
     * @returns {Object} The task document.
     */
    getTaskById: async function (taskId) {
        try {
            // Find the task by ID and populate references
            const task = await Task.findById(taskId).populate('assignedUser sprintId');
            if (!task) {
                throw new Error('Task not found');
            }
            return task;
        } catch (error) {
            console.error("Error fetching task:", error);
            throw error;
        }
    },

    /**
     * Update an existing task by its ID.
     * Only the provided fields will be updated.
     * @param {String} taskId - The ID of the task to update.
     * @param {Object} updateData - The data to update.
     * @returns {Object} The updated task document.
     */
    updateTask: async function (taskId, updateData) {
        try {
            const task = await Task.findById(taskId);

            if (!task) {
                throw new Error('Task not found');
            }

            // Handle sprint reassignment
            if (updateData.sprintId && updateData.sprintId !== String(task.sprintId)) {
                // Remove task from old sprint
                if (task.sprintId) {
                    await Sprint.findByIdAndUpdate(task.sprintId, { $pull: { tasks: task._id } });
                }
                // Add task to new sprint
                await Sprint.findByIdAndUpdate(updateData.sprintId, { $push: { tasks: task._id } });
                task.sprintId = updateData.sprintId;
            }

            // Handle user reassignment
            if (updateData.assignedUser && updateData.assignedUser !== String(task.assignedUser)) {
                // Remove task from old user's assignedTasks
                if (task.assignedUser) {
                    await User.findByIdAndUpdate(task.assignedUser, { $pull: { assignedTasks: task._id } });
                }
                // Add task to new user's assignedTasks
                await User.findByIdAndUpdate(updateData.assignedUser, { $push: { assignedTasks: task._id } });
                task.assignedUser = updateData.assignedUser;
            }

            // Update only the fields provided
            Object.keys(updateData).forEach(key => {
                if (key !== 'sprintId' && key !== 'assignedUser') {
                    task[key] = updateData[key];
                }
            });

            await task.save();
            return task;
        } catch (error) {
            console.error("Error updating task:", error);
            throw error;
        }
    },

    /**
     * Delete a task by its ID.
     * @param {String} taskId - The ID of the task to delete.
     */
    deleteTask: async function (taskId) {
        try {
            const task = await Task.findById(taskId);

            if (!task) {
                throw new Error('Task not found');
            }

            // Two-way referencing cleanup
            // Remove task from sprint's tasks array
            if (task.sprintId) {
                await Sprint.findByIdAndUpdate(task.sprintId, { $pull: { tasks: task._id } });
            }

            // Remove task from user's assignedTasks array
            if (task.assignedUser) {
                await User.findByIdAndUpdate(task.assignedUser, { $pull: { assignedTasks: task._id } });
            }

            // Delete the task
            await task.deleteOne();
        } catch (error) {
            console.error("Error deleting task:", error);
            throw error;
        }
    }
};

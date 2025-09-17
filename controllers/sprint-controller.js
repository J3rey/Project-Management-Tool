// controllers/sprint-controller.js

// Importing necessary modules
const Sprint = require("../models/sprint");
const User = require("../models/user");
const Task = require("../models/task");

module.exports = {

    /**
     * Add a new sprint to the database.
     * @param {Object} sprintData - The data for the new sprint.
     * @returns {Object} The created sprint document.
     */
    addSprint: async function (sprintData) {
        try {
            // Create the Sprint
            const sprintDoc = new Sprint(sprintData);

            // Save the sprint
            await sprintDoc.save();

            // Two-way referencing
            // Add the sprint ID to each user's assignedSprints array
            if (sprintData.assignedUsers && sprintData.assignedUsers.length > 0) {
                await User.updateMany(
                    { _id: { $in: sprintData.assignedUsers } },
                    { $push: { assignedSprints: sprintDoc._id } }
                );
            }

            return sprintDoc;
        } catch (error) {
            console.error("Error creating sprint:", error);
            throw error;
        }
    },

    /**
     * Retrieve all sprints from the database.
     * @returns {Array} List of all sprints.
     */
    getSprints: async function () {
        try {
            // Fetch all sprints
            const sprints = await Sprint.find({});
            return sprints;
        } catch (error) {
            console.error("Error fetching sprints:", error);
            throw error;
        }
    },

    /**
     * Retrieve a sprint by its ID.
     * @param {String} sprintId - The ID of the sprint to retrieve.
     * @returns {Object} The sprint document.
     */
    getSprintById: async function (sprintId) {
        try {
            // Find the sprint by ID and populate references
            const sprint = await Sprint.findById(sprintId).populate('assignedUsers tasks');
            if (!sprint) {
                throw new Error('Sprint not found');
            }
            return sprint;
        } catch (error) {
            console.error("Error fetching sprint:", error);
            throw error;
        }
    },

    /**
     * Update an existing sprint by its ID.
     * Only the provided fields will be updated.
     * @param {String} sprintId - The ID of the sprint to update.
     * @param {Object} updateData - The data to update.
     * @returns {Object} The updated sprint document.
     */
    updateSprint: async function (sprintId, updateData) {
        try {
            const sprint = await Sprint.findById(sprintId);

            if (!sprint) {
                throw new Error('Sprint not found');
            }

            // Handle assigned users reassignment
            if (updateData.assignedUsers) {
                // Users to be removed
                const removedUsers = sprint.assignedUsers.filter(userId => !updateData.assignedUsers.includes(userId.toString()));
                // Users to be added
                const newUsers = updateData.assignedUsers.filter(userId => !sprint.assignedUsers.map(id => id.toString()).includes(userId));

                // Remove sprint from removed users
                if (removedUsers.length > 0) {
                    await User.updateMany(
                        { _id: { $in: removedUsers } },
                        { $pull: { assignedSprints: sprint._id } }
                    );
                }

                // Add sprint to new users
                if (newUsers.length > 0) {
                    await User.updateMany(
                        { _id: { $in: newUsers } },
                        { $push: { assignedSprints: sprint._id } }
                    );
                }

                sprint.assignedUsers = updateData.assignedUsers;
            }

            // Update only the fields provided
            Object.keys(updateData).forEach(key => {
                if (key !== 'assignedUsers') {
                    sprint[key] = updateData[key];
                }
            });

            await sprint.save();
            return sprint;
        } catch (error) {
            console.error("Error updating sprint:", error);
            throw error;
        }
    },

    /**
     * Delete a sprint by its ID.
     * @param {String} sprintId - The ID of the sprint to delete.
     */
    deleteSprint: async function (sprintId) {
        try {
            const sprint = await Sprint.findById(sprintId);

            if (!sprint) {
                throw new Error('Sprint not found');
            }

            // Two-way referencing cleanup
            // Remove sprint from users' assignedSprints array
            if (sprint.assignedUsers && sprint.assignedUsers.length > 0) {
                await User.updateMany(
                    { _id: { $in: sprint.assignedUsers } },
                    { $pull: { assignedSprints: sprint._id } }
                );
            }

            // Remove sprint reference from tasks
            await Task.updateMany(
                { sprintId: sprint._id },
                { $unset: { sprintId: "" } }
            );

            // Delete the sprint
            await sprint.deleteOne();
        } catch (error) {
            console.error("Error deleting sprint:", error);
            throw error;
        }
    }
};

// controllers/user-controller.js

// Importing necessary modules
const User = require("../models/user");
const Task = require("../models/task");
const Sprint = require("../models/sprint");

module.exports = {

    /**
     * Add a new user to the database.
     * @param {Object} userData - The data for the new user.
     * @returns {Object} The created user document.
     */
    addUser: async function (userData) {
        try {
            const userDoc = new User(userData);

            // Save the user
            await userDoc.save();
            return userDoc;
        } catch (error) {
            console.error("Error creating user:", error);
            throw error;
        }
    },

    /**
     * Retrieve all users from the database.
     * @returns {Array} List of all users.
     */
    getUsers: async function () {
        try {
            // Fetch all users
            const users = await User.find({});
            return users;
        } catch (error) {
            console.error("Error fetching users:", error);
            throw error;
        }
    },

    /**
     * Retrieve a user by their ID.
     * @param {String} userId - The ID of the user to retrieve.
     * @returns {Object} The user document.
     */
    getUserById: async function (userId) {
        try {
            // Find the user by ID
            const user = await User.findById(userId).populate('assignedTasks assignedSprints');
            if (!user) {
                throw new Error('User not found');
            }
            return user;
        } catch (error) {
            console.error("Error fetching user:", error);
            throw error;
        }
    },

    /**
     * Retrieve a user by their email and password.
     * @param {String} email - The email of the user.
     * @param {String} password - The password of the user.
     * @returns {Object} The user document if credentials match.
     */
    getUserCredentials: async function (email, password) {
        try {
            const user = await User.findOne({ email, password });
            return user;
        } catch (error) {
            console.error("Error fetching user by credentials:", error);
            throw error;
        }
    },

    /**
     * Update a user's details by their ID.
     * Only the provided fields will be updated.
     * @param {String} userId - The ID of the user to update.
     * @param {Object} updateData - The data to update.
     * @returns {Object} The updated user document.
     */
    updateUser: async function (userId, updateData) {
        try {
            const user = await User.findById(userId);

            if (!user) {
                throw new Error('User not found');
            }

            // Update only the fields provided
            Object.keys(updateData).forEach(key => {
                user[key] = updateData[key];
            });

            await user.save();
            return user;
        } catch (error) {
            console.error("Error updating user:", error);
            throw error;
        }
    },

    /**
     * Delete a user by their ID.
     * @param {String} userId - The ID of the user to delete.
     */
    deleteUser: async function (userId) {
        try {
            const user = await User.findById(userId);

            if (!user) {
                throw new Error('User not found');
            }

            // Two-way referencing cleanup
            // Remove user from tasks' assignedUser field
            await Task.updateMany(
                { assignedUser: user._id },
                { $unset: { assignedUser: "" } }
            );

            // Remove user from sprints' assignedUsers array
            await Sprint.updateMany(
                { assignedUsers: user._id },
                { $pull: { assignedUsers: user._id } }
            );

            // Delete the user
            await user.deleteOne();
        } catch (error) {
            console.error("Error deleting user:", error);
            throw error;
        }
    }
};

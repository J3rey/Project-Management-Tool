// controllers/log-controller.js

// Importing necessary modules
const Log = require("../models/log");

module.exports = {

    /**
     * Add a new log to the database.
     * @param {Object} logData - The data for the new log.
     * @returns {Object} The created log document.
     */
    addLog: async function (logData) {
        try {
            // Create the Log
            const logDoc = new Log(logData);

            // Save the log to the database
            await logDoc.save();
            return logDoc;
        } catch (error) {
            console.error("Error creating log:", error);
            throw error;
        }
    },

    /**
     * Retrieve all logs from the database.
     * @returns {Array} List of all logs.
     */
    getLogs: async function () {
        try {
            // Find all logs in the database
            const logs = await Log.find({});
            return logs;
        } catch (error) {
            console.error("Error fetching logs:", error);
            throw error;
        }
    }
};

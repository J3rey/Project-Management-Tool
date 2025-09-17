/**
 * Log model file
 */

const mongoose = require("mongoose");


// Class equivalent of logs
let logSchema = mongoose.Schema({
    logText: {
        type: String,
        required: [true, "Log text is required."]
    }
}, {
    timestamps: true // Automatically add createdAt and updatedAt fields
});

module.exports = mongoose.model("log", logSchema);
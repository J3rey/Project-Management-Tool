/**
 * Task model file
 */

const mongoose = require("mongoose");

// Class equivalent of tasks
let taskSchema = mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Task name is required.']
    },

    description: {
        type: String,
        //maxlength: [2000, 'Task description cannot exceed 2000 characters.']
    },

    storyPoints: {
        type: Number,
        required: [true, 'Story points are required.'],
        min: [1, 'Story points must be at least 1.'],
        max: [10, 'Story points cannot exceed 10.']
    },

    priority: {
        type: String,
        enum: ['Low', 'Medium', 'Important', 'Urgent'],
        required: [true, 'Task priority is required.']
    },

    tags: [
        {
            type: String
        }
    ],

    sprintId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Sprint"
    },

    assignedUser: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    },

    status: {
        type: String,
        enum: ['Not Started', 'In Progress', 'Completed'],
        default: 'Not Started'
    }
}, {
    timestamps: true // Automatically add createdAt and updatedAt fields
});

module.exports = mongoose.model("Task", taskSchema);
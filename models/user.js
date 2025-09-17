/**
 * User model file
 */

const mongoose = require("mongoose");

// Class equivalent of user
let userSchema = mongoose.Schema({
    isAdmin: {
        type: Boolean,
        default: false
    },

    name: {
        type: String,
        required: [true, 'User name is required.']
    },

    email: {
        type: String,
        required: [true, 'Email is required.'],
        unique: [true, 'Email already exists.'],
        validate: {
            validator: function(value) {
                return /^\S+@\S+\.\S+$/.test(value); // Basic email regex validation
            },
            message: props => `${props.value} is not a valid email!`
        }
    },

    password: {
        type: String,
        default: "password12345"
    },

    requirePasswordChange: {
        type: Boolean,
        default: true
    },

    assignedTasks: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Task"
        }
    ],
    assignedSprints: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Sprint"
        }
    ]
});

module.exports = mongoose.model("user", userSchema);
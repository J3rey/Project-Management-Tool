/**
 * Sprint model file
 */

const mongoose = require("mongoose");

// Class equivalent of sprints
let sprintSchema = mongoose.Schema({
    name: {
        type: String,
        required: [true, "Sprint name is required."]
    },

    startDate: {
        type: Date,
        required: [true, "Sprint start date is required."]
      },

    endDate: {
        type: Date,
        required: [true, "Sprint end date is required"],
        validate: {
            validator: function(value) {
                // Checks if sprint end date is after the sprint start date
                return this.startDate < value;
          },
          message: 'End date must be after start date.'
        }
    },

    assignedUsers: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            validate: {
                validator: function(users) {
                    // Limit the number of assigned users to 20
                    return users.length <= 20;
                },
                message: 'A sprint can have at most 20 assigned users.'
            }
        }
    ],
}, {
    timestamps: true // Automatically add createdAt and updatedAt fields
});

module.exports = mongoose.model("Sprint", sprintSchema);
// router.js

const express = require('express');
const router = express.Router();

// Importing controllers
const taskController = require('./controllers/task-controller');
const userController = require('./controllers/user-controller');
const sprintController = require('./controllers/sprint-controller');
const logController = require('./controllers/log-controller');

// ==================== TASK ROUTES ====================

// Route to render the main task page (index.html)
router.get('/', async (req, res) => {
    try {
        const tasks = await taskController.getTasks();
        res.render('index', { tasks });
    } catch (error) {
        res.status(500).send('Error fetching tasks');
        console.error(error);
    }
});

// Route to render the add task page (add-task.html)
router.get('/add-task', (req, res) => {
    res.render('add-task');
});

// Route to add a new task
router.post('/add-task', async (req, res) => {
    try {
        const { taskName, taskDescription, taskStoryPoints, taskPriority, taskTags } = req.body;

        // Convert taskTags to an array if it's a single string (checkboxes behavior)
        const tags = Array.isArray(taskTags) ? taskTags : [taskTags];

        // Prepare task data
        const taskData = {
            name: taskName,
            description: taskDescription,
            storyPoints: taskStoryPoints,
            priority: taskPriority,
            tags
            // You can add sprintId and assignedUser if needed
        };

        await taskController.addTask(taskData);

        // Redirect back to the main page after task is added
        res.redirect('/');
    } catch (error) {
        res.status(500).send('Error adding task');
        console.error(error);
    }
});

// Route to update a task
router.post('/update-task', async (req, res) => {
    try {
        const { taskId, ...updateData } = req.body;
        await taskController.updateTask(taskId, updateData);
        res.redirect('/');
    } catch (error) {
        res.status(500).send('Error updating task');
        console.error(error);
    }
});

// Route to delete a task
router.post('/delete-task', async (req, res) => {
    try {
        const taskId = req.body.taskId;
        await taskController.deleteTask(taskId);
        res.redirect('/');
    } catch (error) {
        res.status(500).send('Error deleting task');
        console.error(error);
    }
});

// ==================== USER ROUTES ====================

// Route to get all users
router.get('/users', async (req, res) => {
    try {
        const users = await userController.getUsers();
        res.render('view-users', { users });
    } catch (error) {
        res.status(500).send('Error fetching users');
        console.error(error);
    }
});

// Route to render the add user page
router.get('/add-user', (req, res) => {
    res.render('add-user');
});

// Route to add a new user
router.post('/add-user', async (req, res) => {
    try {
        const { userName, userEmail } = req.body;

        // Prepare user data
        const userData = {
            name: userName,
            email: userEmail
        };

        await userController.addUser(userData);

        // Redirect back to view user page after user is added
        res.redirect('/users');
    } catch (error) {
        res.status(500).send('Error adding user');
        console.error(error);
    }
});

// Route to update a user
router.post('/update-user', async (req, res) => {
    try {
        const { userId, ...updateData } = req.body;
        await userController.updateUser(userId, updateData);
        res.redirect('/users');
    } catch (error) {
        res.status(500).send('Error updating user');
        console.error(error);
    }
});

// Route to delete a user
router.post('/delete-user', async (req, res) => {
    try {
        const userId = req.body.userId;
        await userController.deleteUser(userId);
        res.redirect('/users');
    } catch (error) {
        res.status(500).send('Error deleting user');
        console.error(error);
    }
});

// ==================== SPRINT ROUTES ====================

// Route to get all sprints
router.get('/sprints', async (req, res) => {
    try {
        const sprints = await sprintController.getSprints();
        res.render('view-sprints', { sprints });
    } catch (error) {
        res.status(500).send('Error fetching sprints');
        console.error(error);
    }
});

// Route to render the add sprint page
router.get('/add-sprint', (req, res) => {
    res.render('add-sprint');
});

// Route to add a new sprint
router.post('/add-sprint', async (req, res) => {
    try {
        const { sprintName, startDate, endDate, assignedUsers } = req.body;

        // Prepare sprint data
        const sprintData = {
            name: sprintName,
            startDate,
            endDate,
            assignedUsers: Array.isArray(assignedUsers) ? assignedUsers : [assignedUsers]
        };

        await sprintController.addSprint(sprintData);

        // Redirect back to view sprints page after sprint is added
        res.redirect('/sprints');
    } catch (error) {
        res.status(500).send('Error adding sprint');
        console.error(error);
    }
});

// Route to update a sprint
router.post('/update-sprint', async (req, res) => {
    try {
        const { sprintId, ...updateData } = req.body;
        await sprintController.updateSprint(sprintId, updateData);
        res.redirect('/sprints');
    } catch (error) {
        res.status(500).send('Error updating sprint');
        console.error(error);
    }
});

// Route to delete a sprint
router.post('/delete-sprint', async (req, res) => {
    try {
        const sprintId = req.body.sprintId;
        await sprintController.deleteSprint(sprintId);
        res.redirect('/sprints');
    } catch (error) {
        res.status(500).send('Error deleting sprint');
        console.error(error);
    }
});

// ==================== LOG ROUTES ====================

// Route to get all logs
router.get('/logs', async (req, res) => {
    try {
        const logs = await logController.getLogs();
        res.render('view-logs', { logs });
    } catch (error) {
        res.status(500).send('Error fetching logs');
        console.error(error);
    }
});

// Route to add a new log
router.post('/add-log', async (req, res) => {
    try {
        const { logText } = req.body;

        // Prepare log data
        const logData = {
            logText
        };

        await logController.addLog(logData);

        // Redirect back to view logs page after log is added
        res.redirect('/logs');
    } catch (error) {
        res.status(500).send('Error adding log');
        console.error(error);
    }
});

// ==================== AUTH ROUTES ====================

// Serve the login page
router.get('/login', (req, res) => {
    res.render('login');
});

// Handle the login POST request
router.post('/login', async (req, res) => {
    try {
        const { username, password } = req.body;

        // Authenticate by username (email)
        const user = await userController.getUserCredentials(username, password);

        if (user) {
            // Set up session or authentication as needed
            res.redirect('/');
        } else {
            res.status(400).send('Invalid credentials!');
        }
    } catch (error) {
        res.status(500).send('Error during login');
        console.error(error);
    }
});

module.exports = router;

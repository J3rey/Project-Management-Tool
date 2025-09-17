# Project Management Tool

A comprehensive web-based project management application for tracking tasks, managing sprints, and coordinating team workflows.

## Features

- **Task Management**

  - Create and edit tasks with detailed information
  - Set task priorities (Low, Medium, Important, Urgent)
  - Assign story points (1-10)
  - Add multiple tags (Front End, Back End, API, Databases, Framework, Testing, UI, UX)
  - Track task status (Not Started, In Progress, Completed)
  - Add comments and work logs to tasks
  - Sort tasks by priority, story points, or name

- **Sprint Management**

  - Create and manage sprints with start/end dates
  - Assign team members to sprints
  - View active, inactive, and completed sprints
  - Drag-and-drop tasks between sprint status columns
  - Track working hours and progress within sprints

- **User Management**

  - Support for both team members and admin users
  - User authentication and authorization
  - Track user assignments to tasks and sprints

- **Additional Features**
  - Responsive design with adjustable text sizes
  - Worklog tracking with date, type, and hours
  - Comment system for task discussions
  - Task status change logging
  - Bulk task management capabilities

## Tech Stack

- **Frontend**:

  - HTML5
  - CSS3
  - JavaScript (Vanilla)

- **Backend**:
  - Node.js
  - Express.js
  - MongoDB (with Mongoose)
  - EJS (Templating Engine)

## Project Structure

```
├── app.html           # Main application HTML
├── app.js            # Main application logic
├── server.js         # Express server configuration
├── router.js         # Route definitions
├── styles.css        # Global styles
│
├── controllers/      # Business logic
│   ├── log-controller.js
│   ├── sprint-controller.js
│   ├── task-controller.js
│   └── user-controller.js
│
├── models/          # Database models
│   ├── log.js
│   ├── sprint.js
│   ├── task.js
│   └── user.js
│
├── routes/          # Route handlers
│
└── views/           # HTML templates
    ├── add-task.html
    ├── add-user.html
    ├── index.html
    ├── login.html
    └── view-logs.html
```

## Prerequisites

- Node.js
- MongoDB
- npm (Node Package Manager)

## Installation

1. Clone the repository:

   ```bash
   git clone https://github.com/J3rey/Project-Management-Tool.git
   ```

2. Navigate to the project directory:

   ```bash
   cd Project-Management-Tool
   ```

3. Install dependencies:

   ```bash
   npm install
   ```

4. Configure the MongoDB connection:

   - Ensure MongoDB is running on your system
   - Update the MongoDB URL in `server.js` if needed

5. Start the server:

   ```bash
   node server.js
   ```

6. Access the application:
   Open your browser and navigate to `http://localhost:8080`

## Dependencies

- express: ^4.19.2
- ejs: ^3.1.10
- mongodb: ^6.8.0
- mongoose: ^8.7.0
- bootstrap: ^5.3.3

## Contributing

1. Fork the repository
2. Create your feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

## License

ISC

## Author

J3rey

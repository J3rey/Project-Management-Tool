/**
 * Note that app.js will be deprecated and server.js will replace this file
 */
// DOM elements
const taskForm = document.getElementById('new-task-form');
const taskList = document.getElementById('task-list');
const sprintForm = document.getElementById('new-sprint-form');
const sprintsList = document.getElementById('sprints-list');
const sprintView = document.getElementById('sprint-view');
const draggables = document.querySelectorAll('.draggable');

// Data storage
let tasks = [];
let sprints = [];
let currentSprintId = null;
let comments = {};
let currentTaskId = null;

// Event listeners
taskForm.addEventListener('submit', addTask);
sprintForm.addEventListener('submit', createSprint);

const createTaskModal = document.getElementById('createTaskModal');
const openTaskModalButton = document.getElementById('create-task-button');
const closeTaskModalButton = document.getElementById('closeTaskCreationModal');

// Open modal when the button is clicked
openTaskModalButton.addEventListener('click', () => {
    createTaskModal.style.display = 'block';
});

// Close modal when the 'X' is clicked
closeTaskModalButton.addEventListener('click', () => {
    createTaskModal.style.display = 'none';
});

// Close modal when clicking outside of the modal content
window.addEventListener('click', (event) => {
    if (event.target === createTaskModal) {
        createTaskModal.style.display = 'none';
    }
});

// Close modal when a task is created
taskForm.addEventListener('submit', () => {
    createTaskModal.style.display = 'none';
});

// Function to add a new task
function addTask(e) {
    e.preventDefault();

    const taskName = document.getElementById('task-name').value;
    const taskDescription = document.getElementById('task-description').value;
    const taskStoryPoints = document.getElementById('task-story-points').value;

    // Determine which task priority was selected
    const priorities = document.getElementsByName('task-priority');
    let taskPriority;
    for (const priority of priorities) {
        if (priority.checked) {
            taskPriority = priority.value;
            break;
        }
    }

    // Obtain selected tags
    const tags = document.getElementsByName('task-tag');
    const taskTags = [];
    for (const tag of tags) {
        if (tag.checked) {
            taskTags.push(tag.value);
        }
    }

    const currentTime = new Date().toISOString();

    // Create new task object, including an empty worklog array
    const task = {
        id: Date.now(),
        name: taskName,
        description: taskDescription,
        storyPoints: taskStoryPoints,
        priority: taskPriority,
        tag: taskTags,
        sprintId: null,
        status: 'Not Started',
        createdTime: currentTime,
        updatedTime: currentTime,
        worklog: [], // Each task has its own worklog array,
        stage: null  // New property for stage
    };

    tasks.push(task);
    updateTaskList();
    saveTasks(); // Ensure tasks are saved after creation
    taskForm.reset();
}

function createStageDropdown(task) {
    const stageOptions = ['Planning', 'Developing', 'Testing', 'Integrating'];
    const stageSelect = document.createElement('select');

    stageSelect.innerHTML = stageOptions.map(stage => `
        <option value="${stage}" ${task.stage === stage ? 'selected' : ''}>${stage}</option>
    `).join('');

    stageSelect.addEventListener('change', (e) => {
        task.stage = e.target.value;
        saveTasks();
        updateTaskList();
    });

    return stageSelect;
}

// Function to create a new sprint
function createSprint(e) {
    e.preventDefault();

    const sprintName = document.getElementById('sprint-name').value;
    const sprintStart = document.getElementById('sprint-start').value;
    const sprintEnd = document.getElementById('sprint-end').value;
    const assignedUsers = document.getElementById('assigned-user').value;

    const sprint = {
        id: Date.now(),
        name: sprintName,
        start: sprintStart,
        end: sprintEnd,
        users: assignedUsers,
        status: 'inactive',
        worklog: [] // Add worklog array
    };

    // Add the new sprint to the sprints array
    sprints.push(sprint);

    // Update the UI and save sprints
    updateSprintsList();
    updateTaskList();
    saveSprints();
    updateSprintDropdown();

    // Reset the sprint form
    sprintForm.reset();

    // Go back to the main view
    backToMain();
}

// Save tasks to local storage
function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

// Save sprints to local storage
function saveSprints() {
    localStorage.setItem('sprints', JSON.stringify(sprints));
}

// Update task list with sorting
function updateTaskList() {
    // Get the selected sorting criteria
    const sortCriteria = document.getElementById('sort-tasks').value;
    const sortOrder = document.getElementById('sort-order').value;

    // Sort tasks based on the selected criteria
    tasks.sort((a, b) => {
        let comparison = 0;

        if (sortCriteria === 'priority') {
            comparison = sortByPriority(a, b);
        } else if (sortCriteria === 'storyPoints') {
            comparison = sortByStoryPoints(a, b);
        } else if (sortCriteria === 'name') {
            comparison = a.name.localeCompare(b.name);
        }

        // Changing sorting method
        return sortOrder === 'descending' ? comparison * -1 : comparison;
    });

    // Clear and update the task list
    taskList.innerHTML = '';
    tasks.forEach(task => {
        if (!task.sprintId) {
            const li = createTaskElement(task);
            taskList.appendChild(li);
        }
    });
    saveTasks();
}

document.getElementById('sort-tasks').addEventListener('change', updateTaskList);
document.getElementById('sort-order').addEventListener('change', updateTaskList);

// Sort tasks by priority level
function sortByPriority(a, b) {
    const priorityOrder = ['Urgent', 'Important', 'Medium', 'Low'];
    return priorityOrder.indexOf(b.priority) - priorityOrder.indexOf(a.priority);
}

// Sort tasks by story points
function sortByStoryPoints(a, b) {
    return (a.storyPoints || 0) - (b.storyPoints || 0);
}

// Function to update the sprints list in the DOM
function updateSprintsList() {
    const activeSprintsList = document.getElementById('active-sprints-list');
    const inactiveSprintsList = document.getElementById('inactive-sprints-list');
    const completedSprintsList = document.getElementById('completed-sprints-list');

    // Clear the lists before updating
    activeSprintsList.innerHTML = '';
    inactiveSprintsList.innerHTML = '';
    completedSprintsList.innerHTML = '';

    const activeSprints = sprints.filter(sprint => sprint.status === 'active');
    const inactiveSprints = sprints.filter(sprint => sprint.status === 'inactive');
    const completedSprints = sprints.filter(sprint => sprint.status === 'complete');

    // Append active sprints
    activeSprints.forEach(sprint => {
        const sprintElement = createSprintElement(sprint);
        activeSprintsList.appendChild(sprintElement);
    });

    // Append inactive sprints
    inactiveSprints.forEach(sprint => {
        const sprintElement = createSprintElement(sprint);
        inactiveSprintsList.appendChild(sprintElement);
    });

    // Append completed sprints
    completedSprints.forEach(sprint => {
        const sprintElement = createSprintElement(sprint);
        completedSprintsList.appendChild(sprintElement);
    });
}

// Function to create a task element
function createTaskElement(task) {
    const li = document.createElement('li');
    li.className = 'task-item';
    li.style.position = 'relative'; // Make the task-item the reference for absolute positioning
    const sprint = sprints.find(s => s.id === task.sprintId);

    // Draggable attribute for the task element
    li.setAttribute('draggable', 'true');
    // Task ID attribute for checking task ID when dragging
    li.setAttribute('data-task-id', task.id);
    // Event listeners for drag and drop
    li.addEventListener('dragstart', dragStart);
    li.addEventListener('dragend', dragEnd);

    // Div to contain the drag handle and task name together
    const taskHeaderDiv = document.createElement('div');
    taskHeaderDiv.className = 'task-header';
    taskHeaderDiv.style.display = 'flex';
    taskHeaderDiv.style.alignItems = 'center';

    // Drag handle icon
    if (!sprint || sprint.status !== 'complete') {
        const dragHandle = document.createElement('span');
        dragHandle.className = 'material-icons drag-handle';
        dragHandle.textContent = 'drag_indicator';
        dragHandle.style.marginRight = '8px'; // Add some spacing between the drag icon and the rest
        taskHeaderDiv.appendChild(dragHandle);
    }

    // Task name
    const taskName = document.createElement('h3');
    taskName.style.marginBottom = '10px';
    taskName.style.marginTop = '8px';
    taskName.textContent = task.name;
    taskHeaderDiv.appendChild(taskName);
    li.appendChild(taskHeaderDiv);

    // Checkbox container
    if (!task.sprintId) {
        const checkboxContainer = document.createElement('div');
        checkboxContainer.className = 'checkbox-container';
        checkboxContainer.style.position = 'absolute';
        checkboxContainer.style.top = '10px';
        checkboxContainer.style.right = '10px';
        checkboxContainer.style.transform = 'scale(1.75)'

        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.className = 'select-task';
        checkbox.setAttribute('data-task-id', task.id);
        checkboxContainer.appendChild(checkbox);

        li.appendChild(checkboxContainer);
    }

    // Toggle for description
    const toggleButton = document.createElement('button');
    toggleButton.className = 'toggle-description';
    toggleButton.textContent = 'Show More';
    toggleButton.style.marginTop = '8px';
    li.appendChild(toggleButton);

    // Check if the task's sprint is active, then show "View Worklog" button
    if (!task.sprintId || sprints.find(s => s.id === task.sprintId).status === 'active') {
        // Button to open the worklog modal
        const worklogButton = document.createElement('button');
        worklogButton.className = 'view-worklog';
        worklogButton.textContent = 'View Worklog';
        li.appendChild(worklogButton);

        // Event listener to open worklog modal
        worklogButton.addEventListener('click', () => {
            console.log(`Worklog button clicked for task ID: ${task.id}`);  // Add this line
            openWorklogModal(task.id); // Pass task ID to open the correct worklog
        });
    }

    // View comments button
    const viewCommentsButton = document.createElement('button');
    viewCommentsButton.textContent = 'View Comments';
    viewCommentsButton.onclick = (e) => {
        e.stopPropagation();
        openCommentsModal(task.id);
    };
    li.appendChild(viewCommentsButton);

    // Task description container
    const taskDescription = document.createElement('div');
    taskDescription.className = 'task-description';
    taskDescription.style.display = 'none';
    taskDescription.innerHTML = `
        <p class="description-text"><pre>${task.description}</pre></p>
        <p class="timestamp-text">Created: ${new Date(task.createdTime).toLocaleString()}</p>
        <p class="timestamp-text" style="margin-top: -10px;">Last Updated: ${new Date(task.updatedTime).toLocaleString()}</p>
        `;
    li.appendChild(taskDescription);

    toggleButton.addEventListener('click', () => {
        const isVisible = taskDescription.style.display === 'block';
        taskDescription.style.display = isVisible ? 'none' : 'block';
        toggleButton.textContent = isVisible ? 'Show Description' : 'Hide Description';
    });

    // --- Insert the check for active sprint and append the stage dropdown ---
    if (!task.sprintId || sprints.find(s => s.id === task.sprintId).status === 'active') {
        const stageDropdown = createStageDropdown(task);
        li.appendChild(stageDropdown);
    }

    // Task details
    const taskDetails = document.createElement('div');
    taskDetails.className = 'task-details';
    taskDetails.innerHTML = `
        <p>Story Points: ${task.storyPoints}</p>
        <p>Priority: ${task.priority}</p>
        <p>Tags: ${task.tag.map(tag => {
            let color;
            switch(tag) {
                case 'Front End': color = '#ffcccc'; break;
                case 'Back End': color = '#cceeff'; break;
                case 'API': color = '#ffe699'; break;
                case 'Databases': color = '#ccffcc'; break;
                case 'Framework': color = '#e6ccff'; break;
                case 'Testing': color = '#ff9999'; break;
                case 'UI': color = '#ffcc99'; break;
                case 'UX': color = '#99ccff'; break;
            }
            return `<span style="background-color: ${color}; padding: 2px 5px; border-radius: 3px;">${tag}</span>`;
        }).join(' ')}</p>
    `;
    li.appendChild(taskDetails);

    // Div for task actions
    const actionsDiv = document.createElement('div');
    actionsDiv.className = 'task-actions';

    // Add delete button and edit button if task is not in an active sprint
    if (!task.sprintId || sprints.find(s => s.id === task.sprintId).status === 'inactive') {
        const deleteButton = document.createElement('button');
        deleteButton.textContent = 'Delete Task';
        deleteButton.onclick = (e) => {
            e.stopPropagation();
            deleteTask(task.id);
        };
        actionsDiv.appendChild(deleteButton);

        const editButton = document.createElement('button');
        editButton.textContent = 'Edit Task';
        editButton.onclick = (e) => {
            e.stopPropagation();
            openEditTaskModal(task.id);
        };
        actionsDiv.appendChild(editButton);
    }

    // Add view logs button (only shown if task has logs)
    if (task.statusLog) {
        const viewLogsButton = document.createElement('button');
        viewLogsButton.textContent = 'View Time Logs';
        viewLogsButton.onclick = (e) => {
            e.stopPropagation();
            showTimeLogModal(task.id);
        };
        taskDescription.appendChild(viewLogsButton);
    } else {
        taskDescription.innerHTML += '<p class="timestamp-text">No time logs available for this task.</p>';
    }

    // Add remove from sprint button if task is in an inactive sprint
    if (task.sprintId && sprints.find(s => s.id === task.sprintId).status === 'inactive') {
        const removeFromSprintButton = document.createElement('button');
        removeFromSprintButton.textContent = 'Remove from Sprint';
        removeFromSprintButton.onclick = (e) => {
            e.stopPropagation();
            removeTaskFromSprint(task.id);
        };
        actionsDiv.appendChild(removeFromSprintButton);
    }

    // Append the actions div to the task element
    li.appendChild(actionsDiv);

    return li;
}

let draggedTaskId = null;

// Starts dragging of a task when the task is clicked
function dragStart(e) {
    // Store the task ID in a global variable instead of querying the DOM @Winston
    draggedTaskId = this.getAttribute('data-task-id');

    const taskId = parseInt(draggedTaskId);
    const task = tasks.find(t => t.id === taskId);
    const sprint = sprints.find(s => s.id === currentSprintId);

     // Prevent dragging tasks in completed sprints
     if (task && sprint && sprint.status === 'complete') {
        document.body.style.cursor = 'default';
        e.preventDefault();
    } else {
        e.target.classList.add('dragging');
        document.body.style.cursor = 'grabbing';
    }
}

// Ends dragging of a task when the task is unclicked
function dragEnd(e) {
    e.target.classList.remove('dragging');
    document.body.style.cursor = 'default';
}

// Allow a task to be dropped
function allowDrop(e) {
    e.preventDefault();
}

// Handler for task dropping into a new task status
function dropTask(e, newStatus) {
    e.preventDefault();
    const taskId = parseInt(draggedTaskId);
    const task = tasks.find(t => t.id === taskId);
    const sprint = sprints.find(s => s.id === currentSprintId);
    
    if (task && sprint && sprint.status !== 'complete') {
        const oldStatus = task.status;
        task.status = newStatus;
        logTaskStatusChange(taskId, oldStatus, newStatus);
        saveTasks();
        viewSprint(currentSprintId);
        updateTaskList();
    }
}

// Handler for dropping a task into a sprint
function dropTaskIntoSprint(e, sprintId) {
    e.preventDefault();
    const taskId = parseInt(draggedTaskId);
    const task = tasks.find(t => t.id === taskId);
    const sprint = sprints.find(s => s.id === sprintId);
    // Ensure the task and sprint exist and the sprint is inactive before moving the task
    if (task && sprint && (sprint.status === 'inactive')) {
        task.sprintId = sprintId;
        task.status = 'Not Started';
        saveTasks();
        viewSprint(currentSprintId);
        updateTaskList();
    } else {
        alert('Cannot move task to an active or completed sprint.');
    }
}

// Function to move selected tasks to a selected sprint
function bulkMoveTasks() {
    const selectedTasks = document.querySelectorAll('.select-task:checked');
    const sprintSelector = document.getElementById('sprint-selector');
    const sprintId = sprintSelector.value;

    if (!sprintId) {
        alert("Please select a sprint to move the tasks.");
        return;
    } else if (!selectedTasks.length) {
        alert("Please select tasks to move.");
        return;
    }

    selectedTasks.forEach(taskCheckbox => {
        const taskId = parseInt(taskCheckbox.getAttribute('data-task-id'));
        moveTaskToSprint(taskId, sprintId);
    });

    // Uncheck all selected tasks after moving
    selectedTasks.forEach(taskCheckbox => {
        taskCheckbox.checked = false;
    });
}

// Function to update the sprint dropdown
function updateSprintDropdown() {
    const sprintSelector = document.getElementById('sprint-selector');
    sprintSelector.innerHTML = `<option value="">Select a Sprint</option>`; // Reset dropdown

    // Populate dropdown with available sprints
    const inactiveSprints = sprints.filter(sprint => sprint.status === 'inactive');
    inactiveSprints.forEach(sprint => {
        const option = document.createElement('option');
        option.value = sprint.id;
        option.text = sprint.name;
        if (sprint.status === 'inactive') {
            sprintSelector.appendChild(option);
        }
    });
}

// Function to create a sprint element
function createSprintElement(sprint) {
    const div = document.createElement('div');
    div.className = 'sprint-item';
    div.setAttribute('ondragover', 'allowDrop(event)');
    div.setAttribute('ondrop', `dropTaskIntoSprint(event, ${sprint.id})`);

    div.style.backgroundColor = sprint.status === 'active' ? '#a3ffac' : '#ededed';
    div.style.marginBottom = '0.5rem';

    div.innerHTML = `
        <h3>${sprint.name}: ${sprint.start} to ${sprint.end}</h3>
        <button onclick="viewSprint(${sprint.id})">View Sprint</button>
        ${sprint.status !== 'active' || sprint.status === 'completed' ? `<button onclick="deleteSprint(${sprint.id})">Delete Sprint</button>` : ''}
        ${sprint.status !== 'complete' ? `<button onclick="changeSprintStatus(${sprint.id})">${sprint.status === 'active' ? 'Complete Sprint Early' : 'Activate Sprint'}</button>`: ''}
        ${sprint.status === 'inactive' ? `<button onclick="openEditSprintModal(${sprint.id})">Edit Sprint</button>` : ''}
    `;
    return div;
}

// Function to update a sprint's details
function updateSprint(sprintId) {
    const sprintIndex = sprints.findIndex(s => s.id === sprintId);
    if (sprintIndex === -1) return;

    const sprintName = document.getElementById('edit-sprint-name').value;
    const sprintStart = document.getElementById('edit-sprint-start').value;
    const sprintEnd = document.getElementById('edit-sprint-end').value;
    const sprintAssignedUser = document.getElementById('edit-assigned-user').value;
    

    sprints[sprintIndex] = {
        id: sprintId,
        name: sprintName,
        start: sprintStart,
        end: sprintEnd,
        users: sprintAssignedUser,
        status: sprints[sprintIndex].status
    };

    updateSprintsList();
    saveSprints();
    closeEditSprintModal();
}

// Function to ask user for confirmation before toggling sprint status
function changeSprintStatus(sprintId) {
    const sprint = sprints.find(s => s.id === sprintId);
    if (!sprint) return;

    const result = confirm(`Are you sure you want to ${sprint.status === 'active' ? 'complete' : 'activate'} this sprint?`);
    if (result) {
        switch(sprint.status) {
            case 'inactive':
                sprint.status = 'active';
                break;
            case 'active':
                completeSprint(sprintId);
                break;
        }

        updateSprintsList();
        saveSprints();
        updateSprintDropdown();
    }
}

// Function to check and update sprint statuses
function checkSprintStatuses() {
    const currentDate = new Date();
    sprints.forEach(sprint => {
        const endDate = new Date(sprint.end);
        if (sprint.status === 'active' && currentDate > endDate) {
            completeSprint(sprint.id);
        }
    });
    saveSprints();
    updateSprintsList();
}

// Call checkSprintStatuses every minute
setInterval(checkSprintStatuses, 1000);

// Function to complete a sprint
function completeSprint(sprintId) {
    const sprint = sprints.find(s => s.id === sprintId);
    if (sprint && sprint.status === 'active') {
        sprint.status = 'complete';

        // Move uncompleted tasks back to the product backlog
        tasks.forEach(task => {
            if (task.sprintId === sprintId && task.status !== 'Completed') {
                task.sprintId = null;
                task.status = 'Not Started';
            }
        });

        updateTaskList();
        saveTasks();
    }
}

// Function to ask for confirmation before deleting a task
function deleteTask(id) {
    console.log('Delete button clicked for task ID:', id);  // Add this to debug

    const result = window.confirm("Are you sure you want to delete this task?");
    
    if (!result) {
        return;
    }

    const index = tasks.findIndex(task => task.id === id);
    if (index !== -1) {
        tasks.splice(index, 1);
        delete comments[id];
        saveComments();
        updateTaskList();
        saveTasks();

        if (currentSprintId) {
            viewSprint(currentSprintId);
        }
    }
}


// Function to update a task
function updateTask(e) {
    e.preventDefault();

    const taskId = parseInt(document.getElementById('edit-task-id').value);
    const taskIndex = tasks.findIndex(t => t.id === taskId);
    if (taskIndex === -1) return;

    const taskName = document.getElementById('edit-task-name').value;
    const taskDescription = document.getElementById('edit-task-description').value;
    const taskStoryPoints = document.getElementById('edit-task-story-points').value;

    // Get the selected priority
    const priorities = document.getElementsByName('edit-task-priority');
    let taskPriority;
    for (const priority of priorities) {
        if (priority.checked) {
            taskPriority = priority.value;
            break;
        }
    }

    // Get the selected tags
    const tagCheckboxes = document.getElementsByName('edit-task-tag');
    const taskTags = [];
    for (const tag of tagCheckboxes) {
        if (tag.checked) {
            taskTags.push(tag.value);
        }
    }

    // Update the task
    tasks[taskIndex] = {
        ...tasks[taskIndex],
        name: taskName,
        description: taskDescription,
        storyPoints: taskStoryPoints,
        priority: taskPriority,
        tag: taskTags,
        updatedTime: new Date().toISOString()
    };

    updateTaskList();
    if (currentSprintId) viewSprint(currentSprintId);
    saveTasks();
    closeEditTaskModal();
}

// Function to ask for confirmation before deleting a sprint
function deleteSprint(id) {
    var result = confirm("Are you sure you want to delete this sprint?");
    if (result) {
        const index = sprints.findIndex(sprint => sprint.id === id);
        if (index !== -1) {
            const sprint = sprints[index];
            if (sprint.status === 'inactive' || sprint.status === 'complete') {
                // Move tasks from the deleted sprint back to the product backlog
                tasks.forEach(task => {
                    if (task.sprintId === id) {
                        task.sprintId = null;
                        task.status = 'Not Started';
                    }
                });
                sprints.splice(index, 1);

                updateTaskList();
                updateSprintsList();
                saveSprints();
                saveTasks();
                updateSprintDropdown();

                if (currentSprintId === id) {
                    currentSprintId = null;
                    sprintView.style.display = 'none';
                    document.getElementById('main-view').style.display = 'flex';
                }
            } else {
                alert("Cannot delete an active sprint. Please deactivate the sprint first.");
            }
        }
    }
}

// Function to move a task to a sprint
function moveTaskToSprint(taskId, sprintId) {
    const task = tasks.find(t => t.id === parseInt(taskId));
    if (task) {
        task.sprintId = sprintId ? parseInt(sprintId) : null;
        task.status = 'Not Started';
        updateTaskList();
        if (currentSprintId) viewSprint(currentSprintId);
        saveTasks();
    }
}

// Function to view a sprint
function backToSprints() {
    currentSprintId = null;
    sprintView.style.display = 'none';
    document.getElementById('main-view').style.display = 'flex';
}

// Modify the viewSprint function to hide the main view
function viewSprint(sprintId) {
    currentSprintId = sprintId;
    const sprint = sprints.find(s => s.id === sprintId);
    if (!sprint) return;

    document.getElementById('main-view').style.display = 'none';
    sprintView.innerHTML = `
        <button onclick="backToSprints()" class="back-button">Back to Sprints</button>
        <h2>${sprint.name}</h2>
        <p>Start: ${sprint.start}</p>
        <p>End: ${sprint.end}</p>
        <p>Assigned User: ${sprint.users}<p>
        <div class="task-columns">
            <div class="task-column" id="not-started" ondrop="dropTask(event, 'Not Started')" ondragover="allowDrop(event)">
                <h3>Not Started</h3>
                <ul id="not-started-tasks"></ul>
            </div>
            <div class="task-column" id="in-progress" ondrop="dropTask(event, 'In Progress')" ondragover="allowDrop(event)">
                <h3>In Progress</h3>
                <ul id="in-progress-tasks"></ul>
            </div>
            <div class="task-column" id="completed" ondrop="dropTask(event, 'Completed')" ondragover="allowDrop(event)">
                <h3>Completed</h3>
                <ul id="completed-tasks"></ul>
            </div>
        </div>
    `;

    const notStartedTasks = document.getElementById('not-started-tasks');
    const inProgressTasks = document.getElementById('in-progress-tasks');
    const completedTasks = document.getElementById('completed-tasks');

    tasks.filter(task => task.sprintId === sprintId).forEach(task => {
        const li = createTaskElement(task);
        switch(task.status) {
            case 'Not Started':
                notStartedTasks.appendChild(li);
                break;
            case 'In Progress':
                inProgressTasks.appendChild(li);
                break;
            case 'Completed':
                completedTasks.appendChild(li);
                break;
        }
    });

    sprintView.style.display = 'block';

    // Show worklog and cumulative hours if the sprint is active
    if (!task.sprintId || sprints.find(s => s.id === task.sprintId).status === 'active') {
        document.getElementById('working-hours-section').style.display = 'block';

        const worklogTable = document.getElementById('worklog-table').querySelector('tbody');
        worklogTable.innerHTML = ''; // Clear previous entries

        let cumulativeHours = 0;
        sprint.worklog.forEach(log => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${log.date}</td>
                <td>${log.type}</td>
                <td>${log.hours}</td>
            `;
            worklogTable.appendChild(row);
            cumulativeHours += log.hours;
        });

        document.getElementById('cumulative-hours').textContent = cumulativeHours;
    } else {
        document.getElementById('working-hours-section').style.display = 'none';
    }
}

// Function to update task status
function updateTaskStatus(taskId, newStatus) {
    const task = tasks.find(t => t.id === taskId);
    if (task) {
        const oldStatus = task.status;
        task.status = newStatus;
        logTaskStatusChange(taskId, oldStatus, newStatus);
        viewSprint(currentSprintId);
        saveTasks();
    }
}

// Function to remove a task from a sprint
function removeTaskFromSprint(taskId) {
    const task = tasks.find(t => t.id === taskId);
    if (task) {
        task.sprintId = null;
        task.status = 'Not Started';
        updateTaskList();
        viewSprint(currentSprintId);
        saveTasks();
    }
}

// Save tasks to local storage
function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

// Save sprints to local storage
function saveSprints() {
    localStorage.setItem('sprints', JSON.stringify(sprints));
}

// Disable end date input until start date is selected
document.getElementById('sprint-end').disabled = true;

// Enable end date input after start date is selected
document.getElementById('sprint-start').addEventListener('change', (e) => {
    const startDate = e.target.value;
    const endDateInput = document.getElementById('sprint-end');
    // Enable end date input and set the minimum date to the selected start date
    if (startDate) {
        endDateInput.disabled = false;
        endDateInput.min = startDate;
        // Clear end date if it is before the start date
        if (endDateInput.value && endDateInput.value < startDate) {
            endDateInput.value = '';
        }
    } else {
        // Disable end date input if start date is cleared
        endDateInput.disabled = true;
        endDateInput.value = '';
    }
});

// Load tasks and sprints from local storage
document.addEventListener('DOMContentLoaded', () => {

    // Load tasks from localStorage
    const storedTasks = localStorage.getItem('tasks');
    const storedSprints = localStorage.getItem('sprints');
    const storedComments = localStorage.getItem('comments');

    // Prevent users from selecting past dates for sprint start and end
    const sprintStartInput = document.getElementById('sprint-start');
    const sprintEndInput = document.getElementById('sprint-end');
    const today = new Date().toISOString().split('T')[0];
    sprintStartInput.setAttribute('min', today);
    sprintEndInput.setAttribute('min', today);

    // Update the minimum end date when the start date changes
    sprintStartInput.addEventListener('change', function () {
        sprintEndInput.setAttribute('min', sprintStartInput.value);
    });
    
    if (storedTasks) {
        tasks = JSON.parse(storedTasks);
    }

    // Load sprints from localStorage
    if (storedSprints) {
        sprints = JSON.parse(storedSprints);

        // Ensure every sprint has an initialized worklog array
        sprints.forEach(sprint => {
            if (!sprint.worklog) {
                sprint.worklog = [];  // Initialize missing worklog as an empty array
            }
        });
    }

    if (storedComments) {
        comments = JSON.parse(storedComments);
    }
    
    updateTaskList();
    updateSprintsList();
    updateSprintDropdown();
    checkSprintStatuses();
});


// Function to show the modal
function openEditSprintModal(sprintId) {
    const sprint = sprints.find(s => s.id === sprintId);
    if (!sprint) return;

    // Set the form values with the current sprint data
    document.getElementById('edit-sprint-name').value = sprint.name;
    document.getElementById('edit-sprint-start').value = sprint.start;
    document.getElementById('edit-sprint-end').value = sprint.end;
    document.getElementById('edit-assigned-user').value = sprint.users;

    // Show the modal
    const modal = document.getElementById('editSprintModal');
    modal.style.display = 'block';

    // Update the form submit to edit the sprint
    const form = document.getElementById('edit-sprint-form');
    form.onsubmit = function (e) {
        e.preventDefault();
        updateSprint(sprintId);
    };
}

// Function to close the modal
function closeEditSprintModal() {
    const modal = document.getElementById('editSprintModal');
    modal.style.display = 'none';
}

// Close modal when 'X' button is clicked
document.getElementById('closeSprintModal').addEventListener('click', closeEditSprintModal);

// Close modal when user clicks outside of modal content
window.addEventListener('click', function(event) {
    const modal = document.getElementById('editSprintModal');
    if (event.target === modal) {
        modal.style.display = 'none';
    }
});

// Function to show the edit task modal
function openEditTaskModal(taskId) {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    // Set the form values with the current task data if they exist
    if (task.id) {
        document.getElementById('edit-task-id').value = task.id;
    }
    if (task.name) {
        document.getElementById('edit-task-name').value = task.name;
    }
    if (task.description) {
        document.getElementById('edit-task-description').value = task.description;
    }
    if (task.storyPoints) {
        document.getElementById('edit-task-story-points').value = task.storyPoints;
    }

    // Ensure task priority is defined before setting it
    if (task.priority) {
        const priorityRadio = document.getElementById(`edit-priority-${task.priority.toLowerCase()}`);
        if (priorityRadio) {
            priorityRadio.checked = true;
        }
    } else {
        console.warn(`Task with ID ${task.id} has no priority set.`);
    }

    // Set the tags checkboxes only if task tags exist
    if (task.tag && Array.isArray(task.tag)) {
        const tagCheckboxes = document.getElementsByName('edit-task-tag');
        tagCheckboxes.forEach(checkbox => {
            checkbox.checked = task.tag.includes(checkbox.value);
        });
    }

    // Show the modal
    const modal = document.getElementById('editTaskModal');
    modal.style.display = 'block';
}

// Function to close the edit task modal
function closeEditTaskModal() {
    const modal = document.getElementById('editTaskModal');
    modal.style.display = 'none';
}

// Close modal when 'X' button is clicked
document.getElementById('closeTaskModal').addEventListener('click', closeEditTaskModal);

// Update task when the edit task form is submitted
document.getElementById('edit-task-form').addEventListener('submit', function(e) {
    e.preventDefault();
    updateTask(e);
});

// Close modal when user clicks outside of modal content
window.addEventListener('click', function(event) {
    const modal = document.getElementById('editTaskModal');
    if (event.target === modal) {
        closeEditTaskModal();
    }
});

function showSprintCreationView() {
    document.getElementById('main-view').style.display = 'none';
    document.getElementById('sprint-creation-view').style.display = 'block';
}

function backToMain() {
    document.getElementById('sprint-creation-view').style.display = 'none';
    document.getElementById('main-view').style.display = 'flex';
}

// Get the dropdown element and body element
const textSizeDropdown = document.getElementById('textSize');
const bodyElement = document.querySelector('body');

// Function to adjust the text size
function adjustTextSize(size) {
    let baseFontSize, timestampFontSize;
    switch (size) {
      case 'small':
        baseFontSize = '12px';
        timestampFontSize = '10px';
        break;
      case 'medium':
        baseFontSize = '16px';
        timestampFontSize = '13px';
        break;
      case 'large':
        baseFontSize = '20px';
        timestampFontSize = '16px';
        break;
    }
    document.documentElement.style.setProperty('--base-font-size', baseFontSize);
    document.documentElement.style.setProperty('--timestamp-font-size', timestampFontSize);
  }

// Event listener for the dropdown
textSizeDropdown.addEventListener('change', function() {
    adjustTextSize(this.value);
});

// Set initial text size
adjustTextSize(textSizeDropdown.value);

// Function to toggle the view of past sprints
function openWorklogModal(taskId) {
    console.log(`Opening worklog for task ID: ${taskId}`);

    // Find the task by its ID
    const task = tasks.find(t => t.id === taskId);
    if (!task) {
        console.warn('Task not found!');
        return;
    }

    // Ensure the task has a worklog array
    if (!task.worklog) {
        task.worklog = [];
    }

    // Set the current task ID for form submission purposes
    currentTaskId = task.id;

    // Update the worklog table for the specific task
    updateWorklogTable(task.worklog);

    // Show the modal
    const modal = document.getElementById('worklogModal');
    modal.style.display = 'block';
}


// Event listener for adding worklog entries to a task
document.getElementById('worklog-form').addEventListener('submit', function (e) {
    e.preventDefault(); // Prevent form submission from refreshing the page

    // Get values from the form
    const worklogDate = document.getElementById('worklog-date').value;
    const worklogType = document.getElementById('worklog-type').value;
    const worklogHours = document.getElementById('worklog-hours').value;

    // Find the current task by the stored task ID
    const task = tasks.find(t => t.id === currentTaskId);
    if (!task) {
        alert('Task not found');
        return;
    }

    // Add the new worklog entry to the task's worklog array
    const newWorklogEntry = {
        date: worklogDate,
        type: worklogType,
        hours: Number(worklogHours)
    };
    task.worklog.push(newWorklogEntry);

    // Save the updated tasks to localStorage
    saveTasks();

    // Update the worklog table to show the new entry
    updateWorklogTable(task.worklog);

    // Reset the form after submission
    document.getElementById('worklog-form').reset();
});

function updateWorklogTable(worklog) {
    const worklogTable = document.getElementById('worklog-modal-table').querySelector('tbody');
    worklogTable.innerHTML = ''; // Clear existing entries

    let totalHours = 0; // Variable to store cumulative hours

    worklog.forEach((log, index) => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${log.date}</td>
            <td>${capitalizeFirstLetter(log.type)}</td>
            <td>${log.hours}</td>
            <td><button class="delete-log-btn" data-index="${index}">Delete</button></td>
        `;
        worklogTable.appendChild(row);
        
        totalHours += log.hours; // Add the log hours to the cumulative total
    });

    // Update the cumulative hours in the modal
    document.getElementById('cumulative-hours').textContent = totalHours;

    // Add event listeners to the delete buttons
    document.querySelectorAll('.delete-log-btn').forEach(button => {
        button.addEventListener('click', (e) => {
            const logIndex = e.target.getAttribute('data-index');
            deleteWorklogEntry(logIndex);
        });
    });
}

// Helper function to capitalise the first letter of the work type
function capitalizeFirstLetter(string) {
    return string.charAt(0).toUpperCase() + string.slice(1);
}

// Function to delete a worklog entry from a task
function deleteWorklogEntry(logIndex) {
    // Show a confirmation dialog
    const result = window.confirm("Are you sure you want to delete this worklog entry?");
    
    if (!result) {
        return;
    }

    // Find the current task by its ID
    const task = tasks.find(t => t.id === currentTaskId);
    if (!task) {
        alert('Task not found');
        return;
    }

    // Remove the log entry at the specified index
    task.worklog.splice(logIndex, 1);

    // Save the updated tasks to localStorage
    saveTasks();

    // Refresh the worklog table for the task
    updateWorklogTable(task.worklog);
}

// Function to close the worklog modal
function closeWorklogModal() {
    const modal = document.getElementById('worklogModal');
    modal.style.display = 'none';
}

// Close modal when 'X' button is clicked
document.getElementById('closeWorklogModal').addEventListener('click', closeWorklogModal);

// Close modal when clicking outside of the modal content
window.addEventListener('click', function(event) {
    const modal = document.getElementById('worklogModal');
    if (event.target === modal) {
        modal.style.display = 'none';
    }
});

function togglePastSprints() {
    const past_sprint_toggle_button = document.getElementById("view-past-sprints-button")

    if (document.getElementById('completed-sprints-view').style.display === 'none'){
        document.getElementById('completed-sprints-view').style.display = 'block';
        past_sprint_toggle_button.textContent = 'Hide Past Sprints'
    }else{
        document.getElementById('completed-sprints-view').style.display = 'none';
        past_sprint_toggle_button.textContent = 'Show Past Sprints'
    }
}

// Function to log time when a task status changes
function logTaskStatusChange(taskId, oldStatus, newStatus) {
    const task = tasks.find(t => t.id === taskId);
    if (task) {
        if (!task.statusLog) {
            task.statusLog = [];
        }
        task.statusLog.push({
            from: oldStatus,
            to: newStatus,
            timestamp: new Date().toISOString()
        });
        saveTasks();
    }
}

// Function to show time log modal
function showTimeLogModal(taskId) {
    const task = tasks.find(t => t.id === taskId);
    if (task && task.statusLog) {
        const modal = document.getElementById('timeLogModal');
        const content = document.getElementById('timeLogContent');
        content.innerHTML = '<h3>' + task.name + '</h3>';
        content.innerHTML += '<ul>';
        task.statusLog.forEach(log => {
            content.innerHTML += `<li>${new Date(log.timestamp).toLocaleString()}: ${log.from} -> ${log.to}</li>`;
        });
        content.innerHTML += '</ul>';
        modal.style.display = 'block';
    }
}

// Function to close the time log modal
function closeTimeLogModal() {
    const modal = document.getElementById('timeLogModal');
    modal.style.display = 'none';

}

// Event listener for closing the time log modal
document.getElementById('closeTimeLogModal').addEventListener('click', closeTimeLogModal);

// Close modal when clicking outside of it
window.addEventListener('click', function(event) {
    const modal = document.getElementById('timeLogModal');
    if (event.target === modal) {
        closeTimeLogModal();
    }
});

// Function to open the comments modal
function openCommentsModal(taskId) {
    currentTaskId = taskId;
    const task = tasks.find(t => t.id === taskId);
    const modal = document.getElementById('commentsModal');
    const modalTitle = document.getElementById('commentModalTitle');
    const commentsContainer = document.getElementById('commentsContainer');

    modalTitle.textContent = `Comments for: ${task.name}`;
    commentsContainer.innerHTML = '';

    if (comments[taskId]) {
        comments[taskId].forEach(comment => {
            const commentElement = createCommentElement(comment);
            commentsContainer.appendChild(commentElement);
        });
    }

    modal.style.display = 'block';
}

// Function to close the comments modal
function closeCommentsModal() {
    const modal = document.getElementById('commentsModal');
    modal.style.display = 'none';
}

// Event listener for closing the comments modal
document.getElementById('closeCommentsModal').addEventListener('click', closeCommentsModal);

// Function to create a comment element
function createCommentElement(comment) {
    const div = document.createElement('div');
    div.className = 'comment-item';
    div.innerHTML = `
        <p>${comment.text}</p>
        <small>${new Date(comment.timestamp).toLocaleString()}</small>
        <button class="delete-comment" data-comment-id="${comment.id}">Delete</button>
    `;

    // Delete comment functionality that asks for confirmation
    const deleteButton = div.querySelector('.delete-comment');
    deleteButton.addEventListener('click', () => {
        const commentIndex = comments[currentTaskId].findIndex(c => c.id === comment.id);
        if (commentIndex !== -1) {
            const result = confirm("Are you sure you want to delete this comment?");
            if (result) {
                comments[currentTaskId].splice(commentIndex, 1);
                div.remove();
                saveComments();
            }
        }
    });

    return div;
}

// Function to save comments to local storage
function saveComments() {
    localStorage.setItem('comments', JSON.stringify(comments));
}

// Event listener for adding new comments
document.getElementById('addCommentForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const commentInput = document.getElementById('newCommentInput');
    const commentText = commentInput.value.trim();
    if (commentText && currentTaskId) {
        const newComment = {
            id: Date.now(),
            text: commentText,
            timestamp: new Date().toISOString()
        };
        if (!comments[currentTaskId]) {
            comments[currentTaskId] = [];
        }
        comments[currentTaskId].push(newComment);
        const commentElement = createCommentElement(newComment);
        document.getElementById('commentsContainer').appendChild(commentElement);
        commentInput.value = '';
        saveComments();
    }
});

window.addEventListener('click', (event) => {
    const modal = document.getElementById('commentsModal');
    if (event.target === modal) {
        modal.style.display = 'none';
    }
});
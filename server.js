/**
 * This JS file will be used primarily to do the logic between websites
 */
// Importing necessary modules/libraries
const express = require("express");
const ejs = require("ejs");
const path = require("path");
const bodyParser = require('body-parser');
const mongoose = require("mongoose");

// Defines a file that will handle serving between various endpoints
const router = require('./router.js');


const app = express(); // Create an instance of the Express application
const PORT_NUMBER = 8080; // Set the designated port number

// Configure the app so that we can run some JS scripts on the html
app.engine("html", ejs.renderFile);
app.set("view engine", "html");

// Set the directory for views
app.set('views', path.join(__dirname, 'views'));

// Allows parsing form data from encoded url
app.use(bodyParser.urlencoded({ extended: true }));

// Serve the traffic based from the endpoints defined in router
app.use('/', router);

/**
 * Start the server and make it listen for incoming requests on the specified port
 * If there's an error, log the error message
 * Otherwise, log a success message indicating that the server is running
 */
app.listen(PORT_NUMBER, (err) => {
    if (err) {
        console.log(err); // Log the error if any occurs
        return;
    }
    console.log(`Server is listening on port ${PORT_NUMBER}`); // Log success message
});

/**
 * MongoDB url
 * @const
 */
const MONGODB_URL = "mongodb://127.0.0.1:27017/pixelprojmanagement";

/**
 * Function to connect to the specified mongodb url
 * @returns String indicating that connection is successful
 */
async function connect() {
	await mongoose.connect(MONGODB_URL);
	return "Connected successfully to server.";
}

// Runs the connect function, then prints connection status
connect().then(console.log).catch((err) => console.log(err));
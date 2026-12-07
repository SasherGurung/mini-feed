const express = require("express");

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
const authRoute = require("./routes/auth/authRoute");
const postRoute = require("./routes/auth/authRoute.js");

// Auth Route
app.use("", authRoute);
// Post Route
app.use("", postRoute);

module.exports = app;

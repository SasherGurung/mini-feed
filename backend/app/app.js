const express = require("express");

const {
  getPosts,
  getPostById,
  createPost,
  updatePost,
  deletePost,
} = require("./controller/posts/postsController");
const { registerUser, loginUser } = require("./controller/auth/authController");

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

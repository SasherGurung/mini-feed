const {
  registerUser,
  loginUser,
  forgotPassword,
} = require("../../controller/auth/authController");

const router = require("express").Router();

// Register User
router.route("/register").post(registerUser);
// Login User
router.route("/login").post(loginUser);
// Forgot Password
router.route("/forgot-password").post(forgotPassword);

module.exports = router;

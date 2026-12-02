const {
  registerUser,
  loginUser,
  forgotPassword,
  verifyOtp,
} = require("../../controller/auth/authController");

const router = require("express").Router();

// Register User
router.route("/register").post(registerUser);
// Login User
router.route("/login").post(loginUser);
// Forgot Password
router.route("/forgot-password").post(forgotPassword);
// Verify OTP 
router.route("/verify-otp").post(verifyOtp)
// Reset Password

module.exports = router;

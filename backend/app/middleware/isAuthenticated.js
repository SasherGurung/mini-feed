const jwt = require("jsonwebtoken");
const userModel = require("../models/user.model");

// Authentication Middleware
const isAuthenticated = async (req, res, next) => {
  try {
    const token = req.headers.authorization;

    // Check if token exists
    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Authentication token missing",
      });
    }

    // Verify token
    const decoded = jwt.verify(
      token,
      process.env.SECRET_KEY
    );

    const user = await userModel
      .findById(decoded.userId);

    // Check if user still exists
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    req.user = user;

    // Move to next 
    next();

  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token",
    });
  }
};

module.exports = isAuthenticated;

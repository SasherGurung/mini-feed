const userModel = require("../../models/user.model");
const bcrypt = require("bcryptjs");

// Register User
const registerUser = async (req, res) => {
  try {
    const { userName, email, password, phoneNumber } = req.body;

    // Validation
    if (!userName || !email || !password || !phoneNumber) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    const existingUser = await userModel.findOne([
      { email },
      { userName },
      { phoneNumber },
    ]);

    if (existingUser) {
      if (existingUser.email === email) {
        return res.status(400).json({
          success: false,
          message: "Email already exists",
        });
      }

      if (existingUser.userName === userName) {
        return res.status(400).json({
          success: false,
          message: "Username already exists",
        });
      }

      if (existingUser.phoneNumber === phoneNumber) {
        return res.status(400).json({
          success: false,
          message: "Phone number already exists",
        });
      }
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await userModel.create({
      userName,
      email,
      password: hashedPassword,
      phoneNumber,
    });

    return res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: {
        id: user._id,
        userName: user.userName,
        email: user.email,
        phoneNumber: user.phoneNumber,
      },
      // data: user, {Its bad way cuz its gonna show the password as well even tho its hashed}
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Login User
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validation
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    // Find User
    const user = await userModel.findOne({ email });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // Compare Password
    const isMatched = await bcrypt.compare(password, user.password);

    if (!isMatched) {
      return res.status(401).json({
        success: false,
        message: "Invalid password",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Logged in successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = { registerUser, loginUser };

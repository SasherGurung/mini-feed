const bcrypt = require("bcryptjs");
const crypto = require("crypto");

const userModel = require("../../models/user.model");
const sendEmail = require("../../services/sendEmail");
const generateToken = require("../../utility/generateToken");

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

    const existingUser = await userModel.findOne({
      $or: [{ email }, { userName }, { phoneNumber }],
    });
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

    // Generate Token
    const token = generateToken(user._id);

    // data: user, {Its bad way cuz its gonna show the password as well even tho its hashed}
    return res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: {
        id: user._id,
        userName: user.userName,
        email: user.email,
        phoneNumber: user.phoneNumber,
        token,
      },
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

    // Generate Token
    const token = generateToken(user._id);

    return res.status(200).json({
      success: true,
      message: "Logged in successfully",
      token,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Forgot Password
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    // Validation
    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Please provide an email",
      });
    }

    // Find Existing User Email
    const userExist = await userModel.findOne({ email });

    if (!userExist) {
      return res.status(400).json({
        success: false,
        message: "Email not found",
      });
    }

    // Send OTP
    const sendOtp = crypto.randomInt(100000, 999999).toString();

    // Hash OTP
    const hashedOtp = await bcrypt.hash(sendOtp, 12);

    userExist.otp = hashedOtp;
    userExist.isOtpVerified = true;

    await userExist.save();

    await sendEmail({
      email,
      subject: "Password Reset OTP for Mini-Feed",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; color: #333;">
    
          <h2 style="color: #1a73e8;">OTP Verification</h2>
    
          <p>Dear Sir/Madam,</p>
    
          <p>
            We received a request to reset the password associated with your account.
            Please use the One-Time Password (OTP) below to proceed:
          </p>
    
          <div
            style="
              background-color: #f4f4f4;
              border: 1px solid #ddd;
              border-radius: 8px;
              padding: 20px;
              text-align: center;
              margin: 20px 0;
            "
          >
            <h1 style="margin: 0; letter-spacing: 8px; color: #1a73e8;">
              ${sendOtp}
            </h1>
          </div>
    
          <p>
            This OTP is valid for <strong>10 minutes</strong>.
            Please do not share this code with anyone.
          </p>
    
          <p>
            If you did not request a password reset, you may safely ignore this email.
          </p>
    
          <br>
    
          <p>Regards,</p>
          <p><strong>Mini-Feed</strong></p>
    
          <hr>
    
          <p style="font-size: 12px; color: #777;">
            This is an automated message. Please do not reply to this email.
          </p>
    
        </div>
      `,
    });

    return res.status(200).json({
      success: true,
      message: "OTP sent successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Verify OTP
const verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;

    // Validation
    if (!email || !otp) {
      return res.status(400).json({
        success: false,
        message: "Please provide email and otp",
      });
    }

    // Find user with provided email
    const userExist = await userModel.findOne({ email });

    if (!userExist) {
      return res.status(400).json({
        success: false,
        message: "Email not registered",
      });
    }

    // Verify OTP
    if (userExist.otp !== otp) {
      return res.status(400).json({
        success: false,
        message: "OTP invalid",
      });
    }

    userExist.otp = null;
    userExist.isOtpVerified = true;
    await userExist.save();

    return res.status(200).json({
      success: true,
      message: "OTP match successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Reset Password
const resetPassword = async (req, res) => {
  try {
    const { email, newPassword, confirmPassword } = req.body;

    // Validation
    if (!email || !newPassword || !confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "Please provide email, newPassword and confirmPassword",
      });
    }

    // Check if passwords match
    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "NewPassword doesn't match ConfirmPassword",
      });
    }

    // Find user by email
    const user = await userModel.findOne({ email });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: "User email not registered",
      });
    }

    if (user.isOtpVerified === false) {
      return res.status(404).json({
        success: false,
        message: "You cannot perform this action",
      });
    }

    // Hash the new password
    const hashPassword = await bcrypt.hash(newPassword, 12);

    // Update password
    user.password = hashPassword;
    user.isOtpVerified = false;

    await user.save();

    return res.status(201).json({
      success: true,
      message: "Password reset successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = { registerUser, loginUser, forgotPassword, verifyOtp };

const userModel = require("../../models/user.model");

const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const sendEmail = require("../../services/sendEmail");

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
    const existingEmail = await userModel.findOne({ email });

    if (!existingEmail) {
      return res.status(400).json({
        success: false,
        message: "Email not found",
      });
    }

    // Send OTP
    const sendOtp = crypto.randomInt(100000, 999999).toString();

    // Hash OTP
    const hashedOtp = await bcrypt.hash(sendOtp, 12);

    existingEmail.otp = hashedOtp;

    await existingEmail.save();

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

    if (!email || !otp) {
      return res.status(400).json({
        success: false,
        message: "Please provide email and otp",
      });
    }

    const user = await userModel.findOne({ email });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: "Email not registered",
      });
    }

    if (user.otp !== otp) {
      return res.status(400).json({
        success: false,
        message: "OTP invalid",
      });
    }

    user.otp = null;
    await user.save();

    return res.status(200).json({
      success: true,
      message: "OTP match successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Something went wrong",
    });
  }
};



module.exports = { registerUser, loginUser, forgotPassword, verifyOtp };

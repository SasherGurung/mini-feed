const jwt = require("jsonwebtoken");

const generateToken = (id) => {
  return jwt.sign(
    {
      userId: id,
    },
    process.env.SECRET_KEY,
    {
      expiresIn: "1d",
    },
  );
};

module.exports = generateToken;

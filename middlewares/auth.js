const User = require("../models/usersModel");
const jwt = require("jsonwebtoken");

exports.authMiddleware = async (req, res, next) => {
  try {
    // Request header থেকে token নেওয়া
    const token = req.headers.authorization?.split(" ")[1];

    if (!token) {
      return res.status(401).json({
        message: "No token provided",
      });
    }

    // Token verify করা
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Login-এর সময় token-এ userId রাখা হয়েছে
    const user = await User.findById(decoded.userId).select("-password");

    if (!user) {
      return res.status(401).json({
        message: "User not found",
      });
    }

    // User information request-এর সঙ্গে রাখা
    req.user = user;

    next();
  } catch (error) {
    console.log("AUTH ERROR:", error.message);

    return res.status(401).json({
      message: "Unauthorized",
    });
  }
};

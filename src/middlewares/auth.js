const jwt = require("jsonwebtoken");
const User = require("../models/user");

const userAuth = async (req, res, next) => {
  try {
    const token = req.cookies?.token;
    if (!token) {
      return res.status(401).send("Token not found");
    }

    const jwtSecret = process.env.JWT_SECRET || "DevTinder@2026";
    const payload = jwt.verify(token, jwtSecret);

    if (!payload?._id) {
      return res.status(401).send("Invalid token");
    }

    const user = await User.findById(payload._id);
    if (!user) {
      return res.status(401).send("User not found");
    }
    req.user = user;
    return next();
  } catch (error) {
    console.log(error);
    return res.status(401).send(error);
  }
};

module.exports = userAuth;

const express = require("express");
const { connectDB } = require("./config/database");
const User = require("./models/user");
const bcrypt = require("bcrypt");
const cookieParser = require("cookie-parser");
const jwt = require("jsonwebtoken");
const userAuth = require("./middlewares/auth");

const app = express();
app.use(express.json());
app.use(cookieParser());
// Signup API
app.post("/signup", async (req, res) => {
  try {
    const { firstName, lastName, emailId, password, age, gender } = req.body;
    const existingUser = await User.findOne({ emailId });
    if (existingUser) {
      return res.status(400).send("User already exists");
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    // Creating a new instance of the user model
    const user = new User({
      firstName,
      lastName,
      emailId,
      password: hashedPassword,
      age,
      gender,
    });

    await user.save();
    res.send("User saved successfully");
  } catch (error) {
    console.log(error);
    res.status(400).send("Error saving the user: ", error.message);
  }
});

// Login API
app.post("/login", async (req, res) => {
  try {
    const { emailId, password } = req.body;
    const user = await User.findOne({ emailId });
    if (!user) {
      return res.status(400).send("Invalid credentials");
    }
    const isPasswordCorrect = await bcrypt.compare(password, user.password);
    if (!isPasswordCorrect) {
      return res.status(400).send("Invalid credentials");
    }

    const token = await jwt.sign({ _id: user._id }, "DevTinder@2026", {
      expiresIn: "0h",
    });
    console.log(token);
    res.cookie("token", token);
    res.send("Login successful");
  } catch (error) {
    res.status(400).send("Error logging in: ", error);
  }
});

//profile api
app.get("/profile", userAuth, async (req, res) => {
  try {
    if (!req.user) {
      return res.status(400).send("User not found");
    }
    res.send(req.user);
  } catch (error) {
    res.status(400).send("Error getting the profile: ", error);
  }
});

// Find User By Email
app.get("/user", async (req, res) => {
  try {
    const email = req.body.emailId;
    const user = await User.findOne({ emailId: email });
    res.send(user);
  } catch (err) {
    res.status(400).send("Error finding the user: ", error);
  }
});

// Get All Users
app.get("/feed", async (req, res) => {
  try {
    const users = await User.find({});
    res.send(users);
  } catch (error) {
    res.status(400).send("Error finding the users: ", error);
  }
});

// Delete User By ID
app.delete("/user", async (req, res) => {
  try {
    const userId = req.body.userId;
    const user = await User.findByIdAndDelete(userId);
    res.send("User deleted successfully");
  } catch (error) {
    res.status(400).send("Error deleting the user: ", error);
  }
});

// Update data of a user
app.patch("/user", async (req, res) => {
  try {
    const userId = req.body.userId;
    const body = req.body;
    const user = await User.findByIdAndUpdate(userId, body, { new: true });
    res.send("User updated successfully");
  } catch (error) {
    res.status(400).send("Error updating the user: ", error);
  }
});

app.post("/send-connection-request", userAuth, (req, res) => {
  try {
    const user = req.user;
    res.send(`${user.firstName} sent the connection request`);
  } catch (error) {
    res.status(400).send("Error sending the connection request: ", error);
  }
});

connectDB()
  .then(() => {
    console.log("Database Connection established!!");
    app.listen(3000, () => {
      console.log("Server is listening on port 3000...");
    });
  })
  .catch((err) => {
    console.log("Database cannot be connected..");
  });

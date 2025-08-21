const User = require("../models/userModel");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const zxcvbn = require("zxcvbn");


// REGISTER USER
const registerUser = async (req, res) => {
  try {
    const { name, email, password, confirm, profilePic } = req.body;

    if (!name || !email || !password || !confirm) {
      console.log("⚠️ Incomplete registration data");
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    if (password !== confirm) {
      console.log("⚠️ Passwords do not match");
      return res.status(400).json({
        success: false,
        message: "Passwords do not match",
      });
    }

    const strength = zxcvbn(password);
    if (strength.score < 2) {
      console.log("⚠️ Weak password");
      return res.status(400).json({
        success: false,
        message: "Password is too weak",
      });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      console.log("⚠️ User already exists");
      return res.status(400).json({
        success: false,
        message: "User already exists",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
       email: email.toLowerCase(),
      password: hashedPassword,
      profilePic: profilePic || "https://i.stack.imgur.com/l60Hf.png",
    });

    console.log("✅ User registered");

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    return res.status(201).json({
      success: true,
      message: "User registered successfully",
      user,
      token,
    });

  } catch (err) {
    console.error("❌ Registration Error:", err);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};


// LOGIN USER
const loginUser = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password)
  {
  console.log("data incomplete");
    return res.status(400).json({ message: "Email and password required" });
  }
  if (typeof password !== "string") {
    console.log("password must be string");
    return res.status(400).json({ message: "Password must be a string" });
  }

  const user = await User.findOne({ email });
  if (!user)

    {
    console.log("user not found")
    return res.status(400).json({ message: "Invalid email" });
}
console.log(user);
  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch)
  {
      console.log("wrong password")
    return res.status(400).json({ message: "Invalid password" });
}

  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET);

  return res.json({ user, token });
};


// SEARCH USERS
const searchUsers = async (req, res) => {
  const keyword = req.query.search;

  if (!keyword) {
    return res.status(400).json({
      success: false,
      message: "Search query missing",
    });
  }

  const users = await User.find({
    $or: [
      { name: { $regex: keyword, $options: "i" } },
      { email: { $regex: keyword, $options: "i" } },
    ],
  }).find({ _id: { $ne: req.user._id } }); // exclude self

  res.json(users);
};


module.exports = {
  registerUser,
  loginUser,
  searchUsers,
};

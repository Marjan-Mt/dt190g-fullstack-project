import express from "express";
import bcrypt from "bcrypt";
import User from "../models/User.js";

const router = express.Router();

/* ---------- LOGIN ---------- */
router.post("/login", async (req, res) => {
  try {
    const { userId, password } = req.body;

    // Validate input
    if (!userId || !password) {
      return res.status(400).json({ message: "userId and password are required" });
    }

    // Find user by userId
    const user = await User.findOne({ userId });
    if (!user) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    // Compare hashed password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    // Store session user (safe fields only)
    req.session.user = {
      id: user._id,
      userId: user.userId,
      firstName: user.firstName,
      lastName: user.lastName,
    };

    return res.status(200).json({ message: "Login successful" });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

/* ---------- ME (check login status) ---------- */
router.get("/me", (req, res) => {
  // Return 401 if there is no active session
  if (!req.session || !req.session.user) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  // Return the logged-in user info
  return res.status(200).json(req.session.user);
});

/* ---------- LOGOUT ---------- */
router.get("/logout", (req, res) => {
  // Destroy server-side session and clear cookie in browser
  req.session.destroy(() => {
    res.clearCookie("connect.sid");
    return res.status(200).json({ message: "Logged out" });
  });
});

export default router;

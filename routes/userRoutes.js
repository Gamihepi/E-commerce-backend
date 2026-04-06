import express from "express";
const router = express.Router();
import User from "../models/User.js";
import { protect } from "../middleware/authMiddleware.js";
import bcrypt from "bcrypt"
import dotenv from "dotenv";
dotenv.config();

//profile
router.get("/profile", protect, async (req, res) => {
  try {
    const user = req.user;

    if (user) {
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      });
    } else {
      res.status(404).json({ message: "User not found" });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET ALL USERS (admin only)
router.get("/users", protect, async (req, res) => {
  try {
    // Admin check
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Access denied. Admin only." });
    }

    const users = await User.find({})
      .select("-password"); // never send passwords

    res.json({
      count: users.length,
      users,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});


//update
router.put("/profile", protect, async (req, res) => {
  try {
    const user = req.user;

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // uniqueness checks
    if (req.body.email && req.body.email !== user.email) {
      const emailExists = await User.findOne({ email: req.body.email });
      if (emailExists) {
        return res.status(400).json({ message: "Email already in use" });
      }
    }

    if (req.body.username && req.body.username !== user.username) {
      const usernameExists = await User.findOne({
        username: req.body.username,
      });
      if (usernameExists) {
        return res.status(400).json({ message: "Username already in use" });
      }
    }

    // update fields
    if (req.body.name !== undefined) user.name = req.body.name;
    if (req.body.username !== undefined) user.username = req.body.username;
    if (req.body.email !== undefined) user.email = req.body.email;
    if (req.body.password) user.password = req.body.password;

    const updatedUser = await user.save();

    res.json({
      _id: updatedUser._id,
      name: updatedUser.name,
      username: updatedUser.username,
      email: updatedUser.email,
      role: updatedUser.role,
      message: "Profile updated successfully",
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

//update specific
router.patch("/profile", protect, async (req, res) => {
  try {
    const userId = req.user._id;

    const allowedFields = ["name", "username", "email", "password"];
    let updateData = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined && req.body[field] !== "") {
        updateData[field] = req.body[field];
      }
    });

        if (updateData.password) {
      const salt = await bcrypt.genSalt(10);
      updateData.password = await bcrypt.hash(updateData.password, salt);
    }


    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({ message: "No valid fields provided" });
    }

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { $set: updateData },
      { new: true, runValidators: true },
    );

    res.json({
      name: updatedUser.name,
      username: updatedUser.username,
      email: updatedUser.email,
      message: "Updated successfully",
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE USER
router.delete("/profile", protect, async (req, res) => {
  try {
    const user = req.user;

    if (!user) return res.status(404).json({ message: "User not found" });

    await User.findByIdAndDelete(user._id);

    res.json({ message: "User deleted successfully." });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// DELETE /api/auth/user/:id - by admin
router.delete("/user/:id", protect, async (req, res) => {
  try {
    // Only admins can delete other users
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Not authorized, admin only" });
    }

    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    await User.findByIdAndDelete(req.params.id);

    res.json({ message: "User deleted successfully by admin." });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

export default router;

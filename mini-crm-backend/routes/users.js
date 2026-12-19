import express from "express";
import bcrypt from "bcrypt";
import User from "../models/User.js";
import protect from "../middleware/auth.js";
import allowRoles from "../middleware/roles.js";

const router = express.Router();
router.use(protect);

router.get("/", async (req, res) => {
  const users = await User.find().select("name email role").sort("name");
  res.json(users);
});

router.post("/", allowRoles("admin"), async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: "Name, email and password are required." });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters." });
    }
    if (role && !["admin", "user"].includes(role)) {
      return res.status(400).json({ message: "Role must be admin or user." });
    }

    const exists = await User.findOne({ email: email.toLowerCase() });
    if (exists) return res.status(400).json({ message: "A user with this email already exists." });

    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, password: hashed, role: role || "user" });

    res.status(201).json({ _id: user._id, name: user.name, email: user.email, role: user.role });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

export default router;

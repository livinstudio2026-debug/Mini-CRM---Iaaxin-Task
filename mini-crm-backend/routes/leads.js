import express from "express";
import Lead from "../models/Lead.js";
import protect from "../middleware/auth.js";
import allowRoles from "../middleware/roles.js";

const router = express.Router();
router.use(protect);

const STATUSES = ["New", "Contacted", "Qualified", "Lost"];

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

router.get("/", async (req, res) => {
  try {
    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(Number(req.query.limit) || 5, 1), 100);
    const { search, status } = req.query;

    const filter = { isDeleted: false };

    if (status) filter.status = status;

    if (search) {
      filter.$or = [
        { name: { $regex: escapeRegex(search), $options: "i" } },
        { email: { $regex: escapeRegex(search), $options: "i" } },
      ];
    }

    const total = await Lead.countDocuments(filter);
    const leads = await Lead.find(filter)
      .populate("assignedTo", "name")
      .populate("company", "name")
      .sort("-createdAt")
      .skip((page - 1) * limit)
      .limit(limit);

    res.json({ leads, total, page, totalPages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ message: "Something went wrong on the server." });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const lead = await Lead.findOne({ _id: req.params.id, isDeleted: false });
    if (!lead) return res.status(404).json({ message: "Lead not found." });
    res.json(lead);
  } catch (err) {
    res.status(400).json({ message: "Invalid lead id." });
  }
});

router.post("/", async (req, res) => {
  try {
    const { name, email, phone, status, assignedTo, company } = req.body;
    if (!name || !email) {
      return res.status(400).json({ message: "Name and email are required." });
    }
    if (status && !STATUSES.includes(status)) {
      return res.status(400).json({ message: "Invalid status." });
    }

    const lead = await Lead.create({
      name,
      email,
      phone,
      status,
      assignedTo: assignedTo || undefined,
      company: company || undefined,
    });
    res.status(201).json(lead);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const { name, email, phone, status, assignedTo, company } = req.body;
    if (!name || !email) {
      return res.status(400).json({ message: "Name and email are required." });
    }

    const lead = await Lead.findOneAndUpdate(
      { _id: req.params.id, isDeleted: false },
      { name, email, phone, status, assignedTo: assignedTo || null, company: company || null },
      { new: true, runValidators: true }
    );
    if (!lead) return res.status(404).json({ message: "Lead not found." });
    res.json(lead);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.patch("/:id/status", async (req, res) => {
  try {
    const { status } = req.body;
    if (!STATUSES.includes(status)) {
      return res.status(400).json({ message: "Invalid status." });
    }
    const lead = await Lead.findOneAndUpdate(
      { _id: req.params.id, isDeleted: false },
      { status },
      { new: true }
    );
    if (!lead) return res.status(404).json({ message: "Lead not found." });
    res.json(lead);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.delete("/:id", allowRoles("admin"), async (req, res) => {
  try {
    const lead = await Lead.findOneAndUpdate(
      { _id: req.params.id, isDeleted: false },
      { isDeleted: true },
      { new: true }
    );
    if (!lead) return res.status(404).json({ message: "Lead not found." });
    res.json({ message: "Lead deleted." });
  } catch (err) {
    res.status(400).json({ message: "Invalid lead id." });
  }
});

export default router;

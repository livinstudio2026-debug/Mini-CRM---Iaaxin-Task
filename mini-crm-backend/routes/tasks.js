import express from "express";
import Task from "../models/Task.js";
import Lead from "../models/Lead.js";
import protect from "../middleware/auth.js";

const router = express.Router();
router.use(protect);

const STATUSES = ["Pending", "In Progress", "Completed"];

router.get("/", async (req, res) => {
  const filter = {};
  if (req.query.mine === "true") filter.assignedTo = req.user._id;

  const tasks = await Task.find(filter)
    .populate("lead", "name")
    .populate("assignedTo", "name")
    .sort("dueDate");
  res.json(tasks);
});

router.post("/", async (req, res) => {
  try {
    const { title, lead, assignedTo, dueDate } = req.body;
    if (!title || !lead || !assignedTo || !dueDate) {
      return res.status(400).json({ message: "Title, lead, assigned user and due date are required." });
    }

    const leadExists = await Lead.findOne({ _id: lead, isDeleted: false });
    if (!leadExists) return res.status(404).json({ message: "Lead not found." });

    const task = await Task.create({
      title,
      lead,
      assignedTo,
      dueDate,
      createdBy: req.user._id,
    });
    res.status(201).json(task);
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

    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: "Task not found." });

    if (task.assignedTo.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Only the assigned user can update this task." });
    }

    task.status = status;
    await task.save();
    res.json(task);
  } catch (err) {
    res.status(400).json({ message: "Invalid task id." });
  }
});

export default router;

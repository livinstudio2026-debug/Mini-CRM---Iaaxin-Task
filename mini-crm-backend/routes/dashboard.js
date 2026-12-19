import express from "express";
import Lead from "../models/Lead.js";
import Task from "../models/Task.js";
import protect from "../middleware/auth.js";

const router = express.Router();
router.use(protect);

router.get("/", async (req, res) => {
  try {

    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    const leadStats = Lead.aggregate([
      { $match: { isDeleted: false } },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          qualified: { $sum: { $cond: [{ $eq: ["$status", "Qualified"] }, 1, 0] } },
        },
      },
    ]);

    const taskStats = Task.aggregate([
      {
        $group: {
          _id: null,
          dueToday: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $gte: ["$dueDate", startOfDay] },
                    { $lte: ["$dueDate", endOfDay] },
                    { $ne: ["$status", "Completed"] },
                  ],
                },
                1,
                0,
              ],
            },
          },
          completed: { $sum: { $cond: [{ $eq: ["$status", "Completed"] }, 1, 0] } },
        },
      },
    ]);

    const [leads, tasks] = await Promise.all([leadStats, taskStats]);

    res.json({
      totalLeads: leads[0]?.total || 0,
      qualifiedLeads: leads[0]?.qualified || 0,
      tasksDueToday: tasks[0]?.dueToday || 0,
      completedTasks: tasks[0]?.completed || 0,
    });
  } catch (err) {
    res.status(500).json({ message: "Something went wrong on the server." });
  }
});

export default router;

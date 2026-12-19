import express from "express";
import Company from "../models/Company.js";
import Lead from "../models/Lead.js";
import protect from "../middleware/auth.js";

const router = express.Router();
router.use(protect);

router.get("/", async (req, res) => {
  const companies = await Company.find().sort("name");
  res.json(companies);
});

router.post("/", async (req, res) => {
  try {
    const { name, industry, location, website } = req.body;
    if (!name) return res.status(400).json({ message: "Company name is required." });

    const company = await Company.create({ name, industry, location, website });
    res.status(201).json(company);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const company = await Company.findById(req.params.id);
    if (!company) return res.status(404).json({ message: "Company not found." });

    const leads = await Lead.find({ company: company._id, isDeleted: false })
      .populate("assignedTo", "name")
      .sort("-createdAt");

    res.json({ company, leads });
  } catch (err) {
    res.status(400).json({ message: "Invalid company id." });
  }
});

export default router;

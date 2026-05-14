import express from "express";
import VitalMeasurement from "../models/VitalMeasurement.js";
import requireAuth from "../middleware/requireAuth.js";

const router = express.Router();

/* ---------- GET all vitals (protected, with patient populated) ---------- */
router.get("/", requireAuth, async (req, res) => {
  try {
    const vitals = await VitalMeasurement.find()
      .sort({ measuredAt: -1 })
      .populate("patient");

    res.status(200).json(vitals);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/* ---------- GET single vital by id (protected) ---------- */
router.get("/:id", requireAuth, async (req, res) => {
  try {
    const vital = await VitalMeasurement.findById(req.params.id).populate("patient");

    if (!vital) {
      return res.status(404).json({ message: "VitalMeasurement not found" });
    }

    res.status(200).json(vital);
  } catch (err) {
    if (err?.name === "CastError") {
      return res.status(400).json({ message: "Invalid id format" });
    }
    res.status(400).json({ message: err.message });
  }
});

/* ---------- CREATE new vital (protected) ---------- */
router.post("/", requireAuth, async (req, res) => {
  try {
    const vital = new VitalMeasurement(req.body);
    const saved = await vital.save();

    // Optional but cleaner API response:
    const populated = await VitalMeasurement.findById(saved._id).populate("patient");

    res.status(201).json(populated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

/* ---------- UPDATE vital (protected) ---------- */
router.put("/:id", requireAuth, async (req, res) => {
  try {
    const updated = await VitalMeasurement.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate("patient");

    if (!updated) {
      return res.status(404).json({ message: "VitalMeasurement not found" });
    }

    res.status(200).json(updated);
  } catch (err) {
    if (err?.name === "CastError") {
      return res.status(400).json({ message: "Invalid id format" });
    }
    res.status(400).json({ message: err.message });
  }
});

/* ---------- DELETE vital (protected) ---------- */
router.delete("/:id", requireAuth, async (req, res) => {
  try {
    const deleted = await VitalMeasurement.findByIdAndDelete(req.params.id);

    if (!deleted) {
      return res.status(404).json({ message: "VitalMeasurement not found" });
    }

    res.status(200).json({ message: "VitalMeasurement deleted" });
  } catch (err) {
    if (err?.name === "CastError") {
      return res.status(400).json({ message: "Invalid id format" });
    }
    res.status(400).json({ message: err.message });
  }
});

export default router;

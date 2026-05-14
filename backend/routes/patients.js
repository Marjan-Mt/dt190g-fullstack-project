import express from "express";
import Patient from "../models/Patient.js";
import requireAuth from "../middleware/requireAuth.js";

const router = express.Router();

router.get("/", requireAuth, async (req, res) => {
  try {
    const patients = await Patient.find().sort({ createdAt: -1 });
    res.status(200).json(patients);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get("/:id", requireAuth, async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.id);

    if (!patient) {
      return res.status(404).json({ message: "Patient not found" });
    }

    res.status(200).json(patient);
  } catch (err) {
    if (err?.name === "CastError") {
      return res.status(400).json({ message: "Invalid id format" });
    }
    res.status(400).json({ message: err.message });
  }
});

router.post("/", requireAuth, async (req, res) => {
  try {
    const patient = new Patient(req.body);
    const saved = await patient.save();
    res.status(201).json(saved);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.put("/:id", requireAuth, async (req, res) => {
  try {
    const updated = await Patient.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!updated) {
      return res.status(404).json({ message: "Patient not found" });
    }

    res.status(200).json(updated);
  } catch (err) {
    if (err?.name === "CastError") {
      return res.status(400).json({ message: "Invalid id format" });
    }
    res.status(400).json({ message: err.message });
  }
});

router.delete("/:id", requireAuth, async (req, res) => {
  try {
    const deleted = await Patient.findByIdAndDelete(req.params.id);

    if (!deleted) {
      return res.status(404).json({ message: "Patient not found" });
    }

    res.status(200).json({ message: "Patient deleted" });
  } catch (err) {
    if (err?.name === "CastError") {
      return res.status(400).json({ message: "Invalid id format" });
    }
    res.status(400).json({ message: err.message });
  }
});

export default router;
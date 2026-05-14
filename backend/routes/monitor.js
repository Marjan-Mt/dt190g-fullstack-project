import express from "express";
import VitalMeasurement from "../models/VitalMeasurement.js";
import Patient from "../models/Patient.js";  

const router = express.Router();


// Public monitor endpoint (no login required)
router.get("/", async (req, res) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = 50;
    const skip = (page - 1) * limit;

    const [rows, total] = await Promise.all([
      VitalMeasurement.find()
        .populate("patient")
        .sort({ measuredAt: -1 })
        .skip(skip)
        .limit(limit),
      VitalMeasurement.countDocuments()
    ]);

    const data = rows
      .filter((v) => v.patient)
      .map((v) => ({
        patientId: v.patient.externalPatientId,
        age: v.patient.age,
        gender: v.patient.gender,
        heartRate: v.heartRate,
        systolicBP: v.systolicBP,
        diastolicBP: v.diastolicBP,
        temperatureC: v.temperatureC,
        oxygenSaturation: v.oxygenSaturation,
        riskCategory: v.riskCategory,
        measuredAt: v.measuredAt
      }));

    res.status(200).json({
      page,
      totalPages: Math.ceil(total / limit),
      data
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
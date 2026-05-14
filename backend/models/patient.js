import mongoose from "mongoose";
import VitalMeasurement from "./VitalMeasurement.js";

const patientSchema = new mongoose.Schema({
  externalPatientId: {
    type: Number,
    required: true,
    unique: true
  },
  age: {
    type: Number,
    min: 0
  },
  gender: {
    type: String,
    enum: ["male", "female"]
  },
  weightKg: {
    type: Number,
    min: 0
  },
  heightM: {
    type: Number,
    min: 0
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

/**
 * Cascade delete:
 * When a patient is deleted, delete all vitals that reference this patient.
 * Prevents orphan vitals (populate("patient") === null).
 */
patientSchema.pre("findOneAndDelete", async function () {
  const filter = this.getFilter();
  const patient = await this.model.findOne(filter);

  if (patient) {
    await VitalMeasurement.deleteMany({ patient: patient._id });
  }
});

const Patient = mongoose.model("Patient", patientSchema);
export default Patient;
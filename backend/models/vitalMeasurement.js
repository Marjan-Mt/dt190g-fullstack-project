import mongoose from "mongoose";

const vitalMeasurementSchema = new mongoose.Schema({
  patient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Patient",
    required: true
  },
  measuredAt: {
    type: Date,
    default: Date.now
  },
  heartRate: {
    type: Number,
    min: 0
  },
  respiratoryRate: {
    type: Number,
    min: 0
  },
  systolicBP: {
    type: Number,
    min: 0
  },
  diastolicBP: {
    type: Number,
    min: 0
  },
  temperatureC: {
    type: Number
  },
  oxygenSaturation: {
    type: Number,
    min: 0,
    max: 100
  },

  
  riskCategory: {
    type: String,
    enum: ["Low Risk", "High Risk"],
    default: "Low Risk"
  }
});

const VitalMeasurement = mongoose.model(
  "VitalMeasurement",
  vitalMeasurementSchema
);

export default VitalMeasurement;